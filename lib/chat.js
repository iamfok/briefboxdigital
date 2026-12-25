// Live chat on the website, and alerts to the team (Telegram and email) for chats, bookings and messages.
// The team answers in Admin → Live chat, or by replying to the alert in Telegram.
import { encryptJSON, decryptJSON, safeEqual } from './auth.js';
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
const ring = (env, c, text) => alertTeam(env, { title: `New live chat message from ${c.name}`, first: `💬 Chat #${c.id}\n${c.name}`, list: [['Email', c.email], ['Page', c.page]], text, hash: 'chats/' + c.id, replyTo: c.email });
const msgs = (env, id, after = 0) => all(env, 'SELECT id, at, who, text FROM chat_msgs WHERE chat_id = ? AND id > ? ORDER BY id LIMIT 300', id, Number(after) || 0);

export async function startChat(env, b) {
  await tables(env);
  const name = cut(b.name, 80), email = cut(b.email, 160), text = cut(b.text, 2000), token = rnd(24), at = Date.now();
  if (!name || !text) throw err('Add your name and a message.');
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) throw err('Please check your email address.');
  const r = await one(env, 'INSERT INTO chats(token, at, last_at, seen_at, name, email, page, unread) VALUES(?,?,?,?,?,?,?,1) RETURNING id', token, at, at, at, name, email, cut(b.page, 200));
  await add(env, r.id, 'v', text);
  await ring(env, { id: r.id, name, email, page: cut(b.page, 200) }, text);
  return { token, messages: await msgs(env, r.id) };
}
export async function visitorSend(env, token, text) {
  await tables(env);
  const c = await byToken(env, token); if (!c) throw err('This chat has ended. Please start a new one.', 404);
  text = cut(text, 2000); if (!text) throw err('Write a message first.');
  const n = (await one(env, "SELECT COUNT(*) AS n FROM chat_msgs WHERE chat_id = ? AND who = 'v' AND at > ?", c.id, Date.now() - 60e3)).n;
  if (n >= 12) throw err('That is a lot of messages. Please wait a minute.', 429);
  await add(env, c.id, 'v', text);
  await run(env, 'UPDATE chats SET last_at = ?, seen_at = ?, unread = unread + 1 WHERE id = ?', Date.now(), Date.now(), c.id);
  // one alert per burst: while an unread message is waiting, alert again only after a minute
  if (!c.unread || Date.now() - c.last_at > 60e3) await ring(env, c, text);
  return { ok: true };
}
export async function visitorPoll(env, token, after) {
  await tables(env);
  const c = await byToken(env, token); if (!c) throw err('This chat has ended.', 404);
  if (Date.now() - c.seen_at > 20e3) await run(env, 'UPDATE chats SET seen_at = ? WHERE id = ?', Date.now(), c.id);
  return { messages: await msgs(env, c.id, after) };
}

// ---------------------------------------------------------------- team side
export async function listChats(env) {
  await tables(env);
  return (await all(env, `SELECT c.id, c.at, c.last_at, c.seen_at, c.name, c.email, c.page, c.unread, (SELECT text FROM chat_msgs m WHERE m.chat_id = c.id ORDER BY m.id DESC LIMIT 1) AS last FROM chats c ORDER BY c.last_at DESC LIMIT 200`))
    .map(c => ({ ...c, last: cut(c.last, 90), online: Date.now() - c.seen_at < 45e3 }));
}
export async function readChat(env, id, after) {
  await tables(env);
  const c = await one(env, 'SELECT id, at, last_at, seen_at, name, email, page, unread FROM chats WHERE id = ?', Number(id)); if (!c) throw err('Chat not found.', 404);
  if (c.unread) await run(env, 'UPDATE chats SET unread = 0 WHERE id = ?', c.id);
  return { chat: { ...c, online: Date.now() - c.seen_at < 45e3 }, messages: await msgs(env, c.id, after) };
}
export async function reply(env, id, text) {
  await tables(env);
  const c = await one(env, 'SELECT * FROM chats WHERE id = ?', Number(id)); if (!c) throw err('Chat not found.', 404);
  text = cut(text, 3000); if (!text) throw err('Write a message first.');
  await add(env, c.id, 'a', text);
  const now = Date.now(); let emailed = false;
  // the visitor has left the website: send the answer by email too
  if (now - c.seen_at > 60e3) {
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
