// Live chat on the website, and alerts to the team (Telegram and email) for chats, bookings and messages.
// An AI assistant (lib/agent.js) answers first. When someone from the team writes, it stays silent for a while.
// The team answers in Admin → Live chat, or by replying to the alert in Telegram.
import { encryptJSON, decryptJSON, safeEqual } from './auth.js';
import { answer, sorry, engine } from './agent.js';
import { sendMail, mailConfig, layout, toText, rows, esc, brand } from './le/mail.js';

const q = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
const all = async (env, sql, ...a) => (await q(env, sql, ...a).all()).results || [];
const one = (env, sql, ...a) => q(env, sql, ...a).first();
const run = (env, sql, ...a) => q(env, sql, ...a).run();
const err = (msg, status = 400) => Object.assign(new Error(msg), { status });
const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
const cut = (v, n) => String(v ?? '').trim().slice(0, n);

let made = null;
async function tables(env) {
  if (made === env.DB) return;
  await run(env, `CREATE TABLE IF NOT EXISTS chats (id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL UNIQUE, at INTEGER NOT NULL, last_at INTEGER NOT NULL, seen_at INTEGER NOT NULL DEFAULT 0,
     name TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', page TEXT NOT NULL DEFAULT '', unread INTEGER NOT NULL DEFAULT 0)`);
  await run(env, `CREATE TABLE IF NOT EXISTS chat_msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, chat_id INTEGER NOT NULL, at INTEGER NOT NULL, who TEXT NOT NULL, text TEXT NOT NULL)`);
  await run(env, 'CREATE INDEX IF NOT EXISTS chat_msgs_chat ON chat_msgs(chat_id, id)');
  const cols = (await all(env, 'PRAGMA table_info(chats)')).map(c => c.name);
  if (!cols.includes('phone')) await run(env, "ALTER TABLE chats ADD COLUMN phone TEXT NOT NULL DEFAULT ''");
  if (!cols.includes('bot')) await run(env, 'ALTER TABLE chats ADD COLUMN bot INTEGER NOT NULL DEFAULT 1');
  made = env.DB;
}

// ---------------------------------------------------------------- Telegram
const setCfg = (env, k, v) => run(env, 'INSERT INTO config(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', k, String(v));
async function tgConfig(env) {
  const c = Object.fromEntries((await all(env, "SELECT key, value FROM config WHERE key IN ('tg_token_enc','tg_chat','tg_secret','tg_code','tg_bot')")).map(r => [r.key, r.value]));
  let token = ''; if (c.tg_token_enc) { try { token = (await decryptJSON(env, c.tg_token_enc)).k || ''; } catch (e) { token = ''; } }
  return { token, chat: c.tg_chat || '', secret: c.tg_secret || '', code: c.tg_code || '', bot: c.tg_bot || '' };
}
async function tg(token, method, body) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 7000);
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) throw err('Telegram: ' + (j.description || r.status));
    return j.result;
  } catch (e) { throw e.status ? e : err('Telegram could not be reached.'); } finally { clearTimeout(t); }
}
export async function alertsView(env) {
  const c = await tgConfig(env), m = await mailConfig(env);
  return { bot: c.bot, connected: !!(c.token && c.chat), waiting: !!(c.token && !c.chat), code: c.token && !c.chat ? c.code : '',
    mail: { provider: m.provider, mode: m.mode, admin: m.admin, on: !!(m.provider && m.mode === 'live' && m.admin) } };
}
export async function setTelegram(env, token) {
  token = cut(token, 200);
  const old = await tgConfig(env);
  if (!token) {
    if (old.token) { try { await tg(old.token, 'deleteWebhook'); } catch (e) { /* the bot may already be gone */ } }
    await run(env, "DELETE FROM config WHERE key IN ('tg_token_enc','tg_chat','tg_secret','tg_code','tg_bot')");
    return alertsView(env);
  }
  if (!/^\d+:[\w-]{20,}$/.test(token)) throw err('That does not look like a bot token. Copy the whole line from @BotFather.');
  const me = await tg(token, 'getMe'), secret = rnd(24), B = await brand(env);
  await tg(token, 'setWebhook', { url: B.D + '/api/tg-hook', secret_token: secret, allowed_updates: ['message'], drop_pending_updates: true });
  await setCfg(env, 'tg_token_enc', await encryptJSON(env, { k: token }));
  await setCfg(env, 'tg_secret', secret); await setCfg(env, 'tg_code', rnd(8)); await setCfg(env, 'tg_bot', me.username || ''); await setCfg(env, 'tg_chat', '');
  return alertsView(env);
}
async function tgSend(env, text) {
  const c = await tgConfig(env); if (!c.token || !c.chat) return false;
  await tg(c.token, 'sendMessage', { chat_id: c.chat, text: text.slice(0, 3900), disable_web_page_preview: true });
  return true;
}
// Telegram calls this when someone writes to the bot. Only calls with our secret, from the connected chat, count.
export async function tgHook(env, header, b) {
  const c = await tgConfig(env);
  if (!c.token || !c.secret || !safeEqual(header || '', c.secret)) return false;
  const m = b && b.message, text = cut(m && m.text, 3000); if (!m || !m.chat || !text) return true;
  const say = t => tg(c.token, 'sendMessage', { chat_id: m.chat.id, text: t }).catch(() => {});
  if (!c.chat) {
    if (c.code && safeEqual(text.replace(/^\/start(@\w+)?\s*/, ''), c.code)) {
      await setCfg(env, 'tg_chat', m.chat.id); await setCfg(env, 'tg_code', '');
      await say('Connected. New bookings, messages and live chats from your website arrive here. To answer a live chat, reply to its message.');
    }
    return true;
  }
  if (String(m.chat.id) !== c.chat) return true;
  // the first line of a chat alert is written by us, never by the visitor
  const r = m.reply_to_message, id = r && r.from && r.from.is_bot && /^💬 Chat #(\d+)\n/.exec(r.text || '');
  if (!id) { await say('To answer a live chat, reply to its message (hold the message → Reply).'); return true; }
  try { await reply(env, Number(id[1]), text); } catch (e) { await say(e.message); }
  return true;
}

// ---------------------------------------------------------------- alerts
// Tells the team about something new. Never throws: the visitor's message is already saved.
export async function alertTeam(env, { title, list = [], first = '', text = '', hash = 'inbox', replyTo = '' }) {
  const out = { telegram: false, email: false };
  const B = await brand(env).catch(() => null); if (!B) return out;
  const clean = list.filter(([, v]) => v).map(([k, v]) => [k, cut(v, 1500)]), link = `${B.D}/admin#${hash}`;
  await Promise.all([
    (async () => { out.telegram = await tgSend(env, `${first || '🔔 ' + title}\n${clean.map(([k, v]) => `${k}: ${v}`).join('\n')}${text ? '\n\n' + cut(text, 2500) : ''}\n\n${link}`); })().catch(e => console.error('telegram:', e.message)),
    (async () => {
      const c = await mailConfig(env); if (!c.admin) return;
      const html = layout(B, { pre: title, title, intro: text ? esc(cut(text, 2500)).replace(/\n/g, '<br>') : 'New from your website.', body: rows(clean.map(([k, v]) => [k, esc(v)])), cta: { label: 'Open in the admin', href: link } });
      const r = await sendMail(env, { to: c.admin, subject: title.slice(0, 150), html, text: toText(html), kind: 'admin-website', reply_to: replyTo });
      out.email = !!(r.ok && !r.held);
    })().catch(e => console.error('email:', e.message)),
  ]);
  return out;
}

// ---------------------------------------------------------------- visitor side
const byToken = async (env, token) => /^[a-f0-9]{48}$/.test(String(token || '')) ? one(env, 'SELECT * FROM chats WHERE token = ?', token) : null;
const add = async (env, id, who, text) => { const at = Date.now(); await run(env, 'INSERT INTO chat_msgs(chat_id, at, who, text) VALUES(?,?,?,?)', id, at, who, text); return at; };
const label = c => c.name || 'Visitor ' + c.id;
const ring = (env, c, text, why = 'New live chat') => alertTeam(env, { title: `${why}: ${label(c)}`, first: `💬 Chat #${c.id}\n${why}`, list: [['Name', c.name], ['Email', c.email], ['Phone', c.phone], ['Page', c.page]], text, hash: 'chats/' + c.id, replyTo: c.email });
const msgs = (env, id, after = 0) => all(env, 'SELECT id, at, who, text FROM chat_msgs WHERE chat_id = ? AND id > ? ORDER BY id LIMIT 300', id, Number(after) || 0);

export async function startChat(env, b) {
  await tables(env);
  const text = cut(b.text, 2000), page = cut(b.page, 200), token = rnd(24), at = Date.now();
  if (!text) throw err('Write a message first.');
  const r = await one(env, 'INSERT INTO chats(token, at, last_at, seen_at, page) VALUES(?,?,?,?,?) RETURNING id', token, at, at, at, page);
  return { token, messages: await talk(env, { id: r.id, name: '', email: '', phone: '', page, bot: 1, unread: 0 }, text, true) };
}
export async function visitorSend(env, token, text, after) {
  await tables(env);
  const c = await byToken(env, token); if (!c) throw err('This chat has ended. Please start a new one.', 404);
  text = cut(text, 2000); if (!text) throw err('Write a message first.');
  const n = (await one(env, "SELECT COUNT(*) AS n FROM chat_msgs WHERE chat_id = ? AND who = 'v' AND at > ?", c.id, Date.now() - 60e3)).n;
  if (n >= 12) throw err('That is a lot of messages. Please wait a minute.', 429);
  return { messages: await talk(env, c, text, false, after) };
}
const HUMAN = /\b(human|real person|someone|call me|talk to (a |the )?(person|team)|manush|kotha bolte)\b|মানুষ|কথা বলতে|কল কর/i;
const QUIET = 30 * 60e3;   // after an answer from the team, the assistant waits this long
// Saves what the visitor wrote, tells the team when it matters, and lets the assistant answer.
async function talk(env, c, text, first, after = 0) {
  await add(env, c.id, 'v', text);
  const email = (/[^\s@<>,;:()]+@[^\s@<>,;:()]+\.[a-z]{2,}/i.exec(text) || [''])[0].slice(0, 160), digits = (/\+?\d[\d\s()-]{8,18}\d/.exec(text.replace(/[০-৯]/g, x => '০১২৩৪৫৬৭৮৯'.indexOf(x))) || [''])[0], phone = digits.replace(/\D/g, '').length >= 10 ? digits.trim() : '';
  const lead = (email && email !== c.email) || (phone && phone !== c.phone);
  if (email) c.email = email; if (phone) c.phone = phone;
  const now = Date.now();
  await run(env, 'UPDATE chats SET last_at = ?, seen_at = ?, unread = unread + 1, email = ?, phone = ? WHERE id = ?', now, now, c.email, c.phone, c.id);
  const human = await one(env, "SELECT at FROM chat_msgs WHERE chat_id = ? AND who = 'a' ORDER BY id DESC LIMIT 1", c.id);
  const S = await botSettings(env), bot = S.on && c.bot && !(human && now - human.at < QUIET);
  const why = lead ? 'Contact details from live chat' : HUMAN.test(text) ? 'Someone wants to talk to you' : first ? 'New live chat' : !bot ? 'New live chat message' : '';
  // with the assistant answering, the team only hears about new chats, contact details and requests for a person
  const told = why && (first || lead || bot || !c.unread || now - c.last_at > 60e3) ? ring(env, c, text, why) : null;
  if (bot) {
    const day = await one(env, "SELECT COUNT(*) AS n, COALESCE(SUM(chat_id = ?), 0) AS mine FROM chat_msgs WHERE who = 'b' AND at > ?", c.id, now - 864e5);
    let out = '';
    if (day.n < 600 && day.mine < 40) out = await answer(env, { history: (await all(env, 'SELECT who, text FROM chat_msgs WHERE chat_id = ? ORDER BY id DESC LIMIT 12', c.id)).reverse(), notes: S.notes, page: c.page, known: !!(c.email || c.phone) }).catch(e => { console.error('chat ai:', e.message); return ''; });
    if (!out) { const B = await brand(env); const last = await one(env, "SELECT text FROM chat_msgs WHERE chat_id = ? AND who = 'b' ORDER BY id DESC LIMIT 1", c.id), t = sorry(text, c.page, B.email, !!(c.email || c.phone)); if (!last || last.text !== t) out = t; }
    // someone from the team may have answered in the meantime
    const late = await one(env, "SELECT 1 AS x FROM chat_msgs WHERE chat_id = ? AND who = 'a' AND at > ?", c.id, now);
    if (out && !late) { await add(env, c.id, 'b', out); await run(env, 'UPDATE chats SET last_at = ? WHERE id = ?', Date.now(), c.id); }
  }
  if (told) await told;
  return msgs(env, c.id, after);
}
export async function visitorPoll(env, token, after) {
  await tables(env);
  const c = await byToken(env, token); if (!c) throw err('This chat has ended.', 404);
  if (Date.now() - c.seen_at > 20e3) await run(env, 'UPDATE chats SET seen_at = ? WHERE id = ?', Date.now(), c.id);
  return { messages: await msgs(env, c.id, after) };
}

// ---------------------------------------------------------------- team side
export async function botSettings(env) {
  const c = Object.fromEntries((await all(env, "SELECT key, value FROM config WHERE key IN ('chat_bot','chat_notes')")).map(x => [x.key, x.value]));
  return { on: c.chat_bot !== 'off', notes: c.chat_notes || '', engine: await engine(env) };
}
export async function setBotSettings(env, b) {
  if ('on' in b) await setCfg(env, 'chat_bot', b.on ? 'on' : 'off');
  if ('notes' in b) await setCfg(env, 'chat_notes', cut(b.notes, 4000));
  return botSettings(env);
}
export async function setChatBot(env, id, on) { await tables(env); await run(env, 'UPDATE chats SET bot = ? WHERE id = ?', on ? 1 : 0, Number(id)); return { ok: true }; }
export async function listChats(env) {
  await tables(env);
  return (await all(env, `SELECT c.id, c.at, c.last_at, c.seen_at, c.name, c.email, c.phone, c.page, c.unread, (SELECT text FROM chat_msgs m WHERE m.chat_id = c.id ORDER BY m.id DESC LIMIT 1) AS last FROM chats c ORDER BY c.last_at DESC LIMIT 200`))
    .map(c => ({ ...c, name: label(c), last: cut(c.last, 90), online: Date.now() - c.seen_at < 45e3 }));
}
export async function readChat(env, id, after) {
  await tables(env);
  const c = await one(env, 'SELECT id, at, last_at, seen_at, name, email, phone, page, unread, bot FROM chats WHERE id = ?', Number(id)); if (!c) throw err('Chat not found.', 404);
  if (c.unread) await run(env, 'UPDATE chats SET unread = 0 WHERE id = ?', c.id);
  return { chat: { ...c, name: label(c), online: Date.now() - c.seen_at < 45e3 }, messages: await msgs(env, c.id, after) };
}
export async function reply(env, id, text) {
  await tables(env);
  const c = await one(env, 'SELECT * FROM chats WHERE id = ?', Number(id)); if (!c) throw err('Chat not found.', 404);
  text = cut(text, 3000); if (!text) throw err('Write a message first.');
  await add(env, c.id, 'a', text);
  const now = Date.now(); let emailed = false;
  // the visitor has left the website: send the answer by email too
  if (c.email && now - c.seen_at > 60e3) {
    try {
      const B = await brand(env), html = layout(B, { pre: text.slice(0, 90), title: 'We replied to your chat', intro: esc(text).replace(/\n/g, '<br>'), body: '', cta: { label: 'Continue on the website', href: B.D } });
      const r = await sendMail(env, { to: c.email, subject: `Reply from ${B.name}`, html, text: toText(html), kind: 'chat-reply', reply_to: B.email }); emailed = !!(r.ok && !r.held);
    } catch (e) { console.error('email:', e.message); }
  }
  await run(env, 'UPDATE chats SET last_at = ?, unread = 0 WHERE id = ?', now, c.id);
  return { ok: true, online: now - c.seen_at <= 60e3, emailed };
}
export async function deleteChat(env, id) { await tables(env); await run(env, 'DELETE FROM chat_msgs WHERE chat_id = ?', Number(id)); await run(env, 'DELETE FROM chats WHERE id = ?', Number(id)); }
export async function unreadChats(env) { await tables(env); return (await one(env, 'SELECT COUNT(*) AS n FROM chats WHERE unread > 0')).n; }
