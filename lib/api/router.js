// Every /api/* request. Routes:
//   /api/health, /api/forms                       public
//   /api/plans, /api/auth/*, /api/me/*, /api/cron/* Lead Engine client portal
//   /api/admin/*                                  admin panel (website + Lead Engine)
import { after } from 'next/server';
import * as A from '../auth.js';
import * as B from '../le/billing.js';
import { statsFor, leadsCsv, testConnection, mergeSettings, monthLeadCount, unlinkedWorkflows, n8n, checkTemplates, genericStats, genericCsv, genericMonthCount } from '../le/n8n.js';
import { LE, saveProduct, tableName } from '../le/products.js';
import { getDb, all, one, run, setConfigValue } from '../db.js';
import { appEnv, encryptSecret } from '../env.js';
import { getContent, contentVersions, saveContent, history, restore, defaults, invalidateContent, FILES } from '../content.js';
const mediaAlts = async d => { try { const r = await one(d, "SELECT value FROM config WHERE key = 'media_alt'"); return r && r.value ? JSON.parse(r.value) : {}; } catch (e) { return {}; } };
import * as U from '../admins.js';
import { clientIp, isLocked, hit, clearHits } from '../ratelimit.js';
import STATIC_UPLOADS from '../static-uploads.js';
import * as M from '../le/mail.js';
import * as HR from '../hr/api.js';
import * as AI from '../hr/ai.js';
import { LEGAL, legalOut } from '../legal.js';
import { botCheck, botKeys, spamReason } from '../bot.js';
import * as Chat from '../chat.js';

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });
const fail = (msg, status = 400, extra = {}) => json({ error: msg, ...extra }, status);
const err = (msg, status = 400) => Object.assign(new Error(msg), { status });
// A broken %-sequence in the address is a bad request, not a server error.
const dec = s => { try { return decodeURIComponent(s); } catch (e) { throw err('Bad address.', 400); } };
const slow = () => new Promise(r => setTimeout(r, 600));
const daysParam = url => Math.min(365, Math.max(1, Number(url.searchParams.get('days')) || 30));
const csv = (text, name) => new Response(text, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' } });
const NO_DB = 'The database is not connected yet. The website shows its built-in content until you connect one (see README: Database).';
const LOCKED = 'Too many wrong attempts. Wait 15 minutes and try again.';

export async function handle(request, parts) {
  try { return await route(request, parts); }
  catch (e) {
    const status = e.status && e.status < 600 ? e.status : 500;
    if (status >= 500) console.error(e);
    // unexpected errors can carry database or network details: only the admin panel sees them
    const open = e.status || String(parts[0]) === 'admin';
    return json({ error: (open && e.message) || 'Something went wrong. Please try again.', errors: open ? e.errors : undefined }, status);
  }
}

async function route(request, parts) {
  const url = new URL(request.url);
  const p = parts.map(String);
  const m = request.method;
  if (m !== 'GET' && m !== 'HEAD') {
    const origin = request.headers.get('Origin');
    if (origin) {
      let oh = ''; try { oh = new URL(origin).host; } catch (e) { /* invalid */ }
      const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || url.host;
      if (oh !== host && oh !== url.host) return fail('Cross-site request blocked.', 403);
    }
  }
  const cookie = request.headers.get('Cookie') || '';
  const body = async () => { try { return await request.json(); } catch (e) { return {}; } };
  const match = (method, pattern) => {
    if (method !== m) return null;
    const ps = pattern.split('/');
    if (ps.length !== p.length) return null;
    const out = {};
    for (let i = 0; i < ps.length; i++) {
      if (ps[i].startsWith(':')) out[ps[i].slice(1)] = dec(p[i]);
      else if (ps[i] !== p[i]) return null;
    }
    return out;
  };

  let d = null, dbError = '';
  try { d = await getDb(); } catch (e) { dbError = e.message; }

  if (match('GET', 'health')) return json({ ok: true, db: !!d });

  // ------------------------------------------------------------ website forms (contact + booking)
  if (match('POST', 'forms')) {
    const b = await body(), f = (b && typeof b.fields === 'object' && b.fields) || {};
    const fields = {};
    for (const [k, v] of Object.entries(f)) if (!k.startsWith('_') && Object.keys(fields).length < 20) fields[String(k).slice(0, 40)] = String(v ?? '').slice(0, 4000);
    const spam = spamReason(b, f), endpoint = async () => (await getContent()).site.forms.endpoint || '';
    if (!fields.email && !fields.name) return fail('Add your name and email.');
    if (fields.email && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(fields.email)) return fail('Please check your email address.');
    // "forward" is the email service for this form. Only messages that pass the checks receive its address.
    if (!d) return json(spam ? { stored: true } : { stored: false, forward: await endpoint() });
    const ip = clientIp(request), key = 'form:' + ip, env = await appEnv(d);
    if (await isLocked(d, key)) return fail('Too many messages. Please try again later.', 429);
    await hit(d, key, { max: 10, windowMs: 3600e3, lockMs: 3600e3 });
    if (!spam) { const bot = await botCheck(env, { ts_token: b.ts_token }, ip); if (bot) return fail(bot, 400, { human: true }); }
    const booking = /book/i.test(String(b.kind || '')), kind = booking ? 'Booking request' : 'Message';
    const data = JSON.stringify({ ...fields, page: String(b.page || '').slice(0, 200), ...(spam ? { spam_reason: spam } : {}) });
    // the same message sent twice (double click, retry) is kept once
    if (await one(d, 'SELECT id FROM messages WHERE email = ? AND data = ? AND at > ?', fields.email || '', data, Date.now() - 600e3)) return json({ stored: true });
    await run(d, 'INSERT INTO messages(at, kind, name, email, data, ip, is_read) VALUES(?,?,?,?,?,?,?)', Date.now(), spam ? 'Spam' : kind, fields.name || '', fields.email || '', data, ip, spam ? 1 : 0);
    if (spam) return json({ stored: true });
    const { name = '', email = '', message = '', ...rest } = fields;
    const sent = await Chat.alertTeam(env, { title: booking ? `New booking: ${name || email}` : `New message: ${name || email}`, first: booking ? '📅 New booking' : '✉️ New message',
      list: [['Name', name], ['Email', email], ...Object.entries(rest).map(([k, v]) => [k[0].toUpperCase() + k.slice(1), v])], text: message, replyTo: email });
    return json({ stored: true, forward: sent.email ? '' : await endpoint() });
  }

  if (p[0] === 'admin' && match('GET', 'admin/status')) {
    if (!d) return json({ db: false, db_error: dbError || undefined });
    const env = await appEnv(d);
    const user = await adminUser(env, d, cookie);
    return json({ db: true, needs_setup: (await U.countAdmins(d)) === 0, setup_code: !!env.ADMIN_SETUP_CODE, user: U.publicUser(user) });
  }
  if (!d) return fail(dbError ? 'The database cannot be reached right now.' : NO_DB, 503, { code: 'no_db' });
  const env = await appEnv(d);

  // ------------------------------------------------------------ live chat (visitor side) and the Telegram bot
  if (match('POST', 'tg-hook')) return (await Chat.tgHook(env, request.headers.get('x-telegram-bot-api-secret-token'), await body())) ? json({ ok: true }) : fail('Not allowed', 403);
  if (match('POST', 'chat/start')) {
    const b = await body(), ip = clientIp(request), key = 'chat:' + ip;
    if (await isLocked(d, key)) return fail('Too many chats from this network. Please email us instead.', 429);
    await hit(d, key, { max: 12, windowMs: 3600e3, lockMs: 3600e3 });
    if (spamReason({ website: b.website, t_ms: 9999 }, { message: b.text })) return fail('This message looks automatic. Please remove any links and try again.');
    const bot = await botCheck(env, { ts_token: b.ts_token }, ip); if (bot) return fail(bot, 400, { human: true });
    return json(await Chat.startChat(env, b), 201);
  }
  if (match('POST', 'chat/send')) { const b = await body(); return json(await Chat.visitorSend(env, request.headers.get('x-chat'), b.text, b.after)); }
  if (match('GET', 'chat/poll')) return json(await Chat.visitorPoll(env, request.headers.get('x-chat'), url.searchParams.get('after')));

  if (p[0] === 'admin') return adminRoutes({ request, url, p, m, match, body, cookie, d, env });
  return clientRoutes({ request, url, p, m, match, body, cookie, d, env });
}

// ================================================================== admin
async function adminUser(env, d, cookie) {
  const tok = await A.readToken(env, cookie, A.COOKIE.admin);
  if (!tok || tok.r !== 'a') return null;
  const u = await U.getAdmin(d, tok.u);
  if (!u || u.disabled || tok.v !== u.pass_salt.slice(0, 10)) return null;
  return u;
}
const adminCookie = async (env, u) => A.setCookie(A.COOKIE.admin, await A.makeToken(env, { r: 'a', u: u.id, v: u.pass_salt.slice(0, 10) }, 12), 12 * 3600);

// Page text is printed as HTML on the same domain as the admin, so a script in it could act as whoever opens the page.
// Only a Super Admin may add code; an Editor's save keeps the tracking settings as they are and may not contain scripts.
const CODE = /<\s*(script|object|embed|base|meta|link)\b|(java|vb)script:|data:text\/html|\bsrcdoc\s*=/i;
const unmask = v => v.replace(/&#x([\da-f]+);?/gi, (m, h) => String.fromCodePoint(Math.min(parseInt(h, 16) || 32, 0x10ffff))).replace(/&#(\d+);?/g, (m, n) => String.fromCodePoint(Math.min(+n || 32, 0x10ffff))).replace(/&colon;/gi, ':').replace(/&(tab|newline);/gi, '');
const hasCode = v => { const s = unmask(v), tight = s.replace(/[\u0000-\u001f]+/g, ''); return CODE.test(s) || CODE.test(tight) || (s.includes('<') && /[\s\/"']on[a-z]{3,}\s*=/i.test(s)); };
async function guardEditor(key, data) {
  if (key === 'site' && data && typeof data === 'object') data.track = (await getContent({ fresh: true })).site.track;
  const scan = v => typeof v === 'string' ? hasCode(v) : v && typeof v === 'object' ? Object.entries(v).some(([k, x]) => !(key === 'site' && k === 'track') && scan(x)) : false;
  if (scan(data)) throw err('This text contains code (a script or event handler). Only a Super Admin can save that.', 403);
}

async function adminRoutes(c) {
  const { request, url, p, match, body, cookie, d, env } = c;
  let r;

  if (match('POST', 'admin/setup')) {
    if ((await U.countAdmins(d)) > 0) return fail('The owner account already exists. Sign in instead.', 403);
    const b = await body(), key = 'setup:' + clientIp(request);
    if (await isLocked(d, key)) return fail(LOCKED, 429);
    if (env.ADMIN_SETUP_CODE && !A.safeEqual(b.setup_code, env.ADMIN_SETUP_CODE)) { await hit(d, key); await slow(); return fail('Wrong setup code.', 403); }
    const { user } = await U.createAdmin(d, { email: b.email, name: b.name, role: 'owner', password: b.password });
    await U.log(d, user.email, 'Created the owner account');
    return json({ user: U.publicUser(user) }, 201, { 'Set-Cookie': await adminCookie(env, user) });
  }
  if (match('POST', 'admin/login')) {
    const b = await body(), email = String(b.email || '').trim().toLowerCase(), ip = clientIp(request);
    const keys = ['admin:' + email, 'adminip:' + ip];
    if (await isLocked(d, keys[0]) || await isLocked(d, keys[1])) { await slow(); return fail(LOCKED, 429); }
    const u = await U.getAdminByEmail(d, email);
    if (!u || u.disabled || !(await A.verifyPassword(b.password, u.pass_hash, u.pass_salt))) {
      await hit(d, keys[0]); await hit(d, keys[1], { max: 20 });
      await U.log(d, email, 'Failed admin sign in', ip);
      await slow(); return fail('Email or password is wrong.', 401);
    }
    await clearHits(d, keys[0]);
    await run(d, 'UPDATE admin_users SET last_login_at = ? WHERE id = ?', Date.now(), u.id);
    await U.log(d, u.email, 'Signed in', ip);
    return json({ user: U.publicUser(u) }, 200, { 'Set-Cookie': await adminCookie(env, u) });
  }
  if (match('POST', 'admin/logout')) return json({ ok: true }, 200, { 'Set-Cookie': A.setCookie(A.COOKIE.admin, '', 0) });

  const me = await adminUser(env, d, cookie);
  if (!me) return fail('Please sign in.', 401);
  const who = me.email;
  const need = (ok) => { if (!ok) throw err('Your role cannot do this. Ask a Super Admin.', 403); };

  if (match('GET', 'admin/me')) return json({ user: U.publicUser(me) });
  if (match('POST', 'admin/password')) {
    const b = await body();
    const u = await U.changeOwnPassword(d, me, b.current, b.next);
    await U.log(d, who, 'Changed own password');
    return json({ ok: true }, 200, { 'Set-Cookie': await adminCookie(env, u) });
  }

  // ---------------- website content
  if (match('GET', 'admin/content')) {
    const files = await getContent({ fresh: true });
    const { versions, source } = await contentVersions();
    const unread = (await one(d, 'SELECT COUNT(*) AS n FROM messages WHERE is_read = 0')).n;
    return json({ files, versions, source, unread });
  }
  if ((r = match('PUT', 'admin/content/:key'))) {
    need(U.can.editContent(me));
    if (!FILES.includes(r.key)) return fail('Unknown content file', 404);
    const b = await body();
    if (!U.can.owner(me)) await guardEditor(r.key, b.data);
    const version = await saveContent(d, r.key, b.data, who, b.version);
    await U.log(d, who, 'Saved ' + r.key);
    return json({ version });
  }
  if (match('GET', 'admin/history')) {
    const key = url.searchParams.get('key');
    return json({ versions: await history(d, key && FILES.includes(key) ? key : null) });
  }
  if ((r = match('POST', 'admin/history/:id/restore'))) {
    need(U.can.editContent(me));
    const x = await restore(d, r.id, who, U.can.owner(me) ? null : guardEditor);
    await U.log(d, who, 'Restored an older version of ' + x.key);
    return json(x);
  }
  if ((r = match('POST', 'admin/content/:key/builtin'))) {
    need(U.can.editContent(me));
    if (!FILES.includes(r.key)) return fail('Unknown content file', 404);
    const data = defaults()[r.key];
    if (!U.can.owner(me)) await guardEditor(r.key, data);
    const version = await saveContent(d, r.key, data, who);
    await U.log(d, who, 'Loaded the built-in version of ' + r.key);
    return json({ version });
  }
  if (match('GET', 'admin/activity')) return json({ activity: await U.activity(d, url.searchParams.get('limit')) });

  // ---------------- media library
  if (match('GET', 'admin/media')) {
    const rows = await all(d, 'SELECT name, type, size, created_at, created_by FROM media ORDER BY created_at DESC');
    const alts = await mediaAlts(d);
    return json({ media: [...rows.map(x => ({ ...x, path: '/media/' + x.name })), ...STATIC_UPLOADS.map(x => ({ ...x, builtin: true, type: 'image' }))].map(x => ({ ...x, alt: alts[x.path] || '' })) });
  }
  if (match('PUT', 'admin/media-alt')) {
    need(U.can.editContent(me));
    const b = await body(), path = String(b.path || '').slice(0, 300), alt = String(b.alt || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!/^\/(media|assets)\//.test(path)) return fail('Unknown image');
    const alts = await mediaAlts(d);
    if (alt) alts[path] = alt; else delete alts[path];
    await run(d, "INSERT INTO config(key, value) VALUES('media_alt', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", JSON.stringify(alts));
    invalidateContent();
    await U.log(d, who, 'Saved alt text for ' + path);
    return json({ ok: true });
  }
  if (match('POST', 'admin/media')) {
    need(U.can.editContent(me));
    const b = await body();
    const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'image/svg+xml': 'svg' };
    const ext = TYPES[b.type];
    if (!ext) return fail('Upload a JPG, PNG, WebP, GIF, AVIF or SVG image.');
    const data = String(b.data || '').replace(/^data:[^,]*,/, '').replace(/\s/g, '');
    const size = Math.floor(data.length * 3 / 4);
    if (!data || size > 1.5e6) return fail('The image is larger than 1.5 MB. Compress it first (for example with squoosh.app).');
    let base = String(b.name || 'image').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'image';
    let name = `${base}.${ext}`;
    for (let i = 2; await one(d, 'SELECT name FROM media WHERE name = ?', name); i++) name = `${base}-${i}.${ext}`;
    await run(d, 'INSERT INTO media(name, type, size, data, created_at, created_by) VALUES(?,?,?,?,?,?)', name, b.type, size, data, Date.now(), who);
    await U.log(d, who, 'Uploaded ' + name);
    return json({ name, path: '/media/' + name, size }, 201);
  }
  if ((r = match('DELETE', 'admin/media/:name'))) {
    need(U.can.editContent(me));
    await run(d, 'DELETE FROM media WHERE name = ?', r.name);
    await U.log(d, who, 'Deleted ' + r.name);
    return json({ ok: true });
  }

  // ---------------- inbox (contact and booking forms)
  if (match('GET', 'admin/messages')) {
    need(U.can.inbox(me));
    const rows = await all(d, 'SELECT * FROM messages ORDER BY id DESC LIMIT 300');
    return json({ messages: rows.map(x => { let data = {}; try { data = JSON.parse(x.data); } catch (e) {} return { ...x, data, is_read: !!x.is_read }; }) });
  }
  if ((r = match('POST', 'admin/messages/:id/read'))) {
    need(U.can.inbox(me));
    await run(d, 'UPDATE messages SET is_read = ? WHERE id = ?', (await body()).read === false ? 0 : 1, Number(r.id));
    return json({ ok: true });
  }
  if ((r = match('DELETE', 'admin/messages/:id'))) {
    need(U.can.inbox(me));
    await run(d, 'DELETE FROM messages WHERE id = ?', Number(r.id));
    await U.log(d, who, 'Deleted a message');
    return json({ ok: true });
  }

  // ---------------- live chat and alerts
  if (match('GET', 'admin/pulse')) return json(U.can.inbox(me) ? { unread: (await one(d, 'SELECT COUNT(*) AS n FROM messages WHERE is_read = 0')).n, chats: await Chat.unreadChats(env) } : { unread: 0, chats: 0 });
  if (p[1] === 'chats') {
    need(U.can.inbox(me));
    if (match('GET', 'admin/chats/assistant')) return json(await Chat.botSettings(env));
    if (match('PUT', 'admin/chats/assistant')) { if (!U.can.editContent(me)) return fail('Not allowed', 403); const x = await Chat.setBotSettings(env, await body()); await U.log(d, who, 'Changed the chat assistant'); return json(x); }
    if ((r = match('PUT', 'admin/chats/:id'))) return json(await Chat.setChatBot(env, r.id, !!(await body()).bot));
    if (match('GET', 'admin/chats')) return json({ chats: await Chat.listChats(env) });
    if ((r = match('GET', 'admin/chats/:id'))) return json(await Chat.readChat(env, r.id, url.searchParams.get('after')));
    if ((r = match('POST', 'admin/chats/:id/reply'))) return json(await Chat.reply(env, r.id, (await body()).text));
    if ((r = match('DELETE', 'admin/chats/:id'))) { await Chat.deleteChat(env, r.id); await U.log(d, who, 'Deleted a live chat'); return json({ ok: true }); }
  }
  if (p[1] === 'alerts') {
    need(U.can.owner(me));
    if (match('GET', 'admin/alerts')) return json(await Chat.alertsView(env));
    if (match('PUT', 'admin/alerts')) { const x = await Chat.setTelegram(env, (await body()).token); await U.log(d, who, 'Changed Telegram alerts'); return json(x); }
    if (match('POST', 'admin/alerts/test')) return json(await Chat.alertTeam(env, { title: 'Test alert from your website', text: 'If you can read this, alerts work.' }));
  }

  // ---------------- users & access (Super Admin)
  if (p[1] === 'users') {
    need(U.can.owner(me));
    if (match('GET', 'admin/users')) return json({ users: await U.listAdmins(d) });
    if (match('POST', 'admin/users')) {
      const b = await body();
      const x = await U.createAdmin(d, { email: b.email, name: b.name, role: b.role });
      await U.log(d, who, 'Added admin ' + x.user.email + ' as ' + x.user.role);
      return json({ user: U.publicUser(x.user), temp_password: x.temp_password }, 201);
    }
    if ((r = match('PUT', 'admin/users/:id'))) {
      const u = await U.updateAdmin(d, me, r.id, await body());
      await U.log(d, who, 'Updated admin ' + u.email);
      return json({ user: U.publicUser(u) });
    }
    if ((r = match('POST', 'admin/users/:id/password'))) {
      const temp = await U.resetAdminPassword(d, r.id);
      await U.log(d, who, 'Reset the password of admin #' + r.id);
      return json({ temp_password: temp });
    }
    if ((r = match('DELETE', 'admin/users/:id'))) {
      await U.deleteAdmin(d, me, r.id);
      await U.log(d, who, 'Deleted admin #' + r.id);
      return json({ ok: true });
    }
  }

  // ---------------- Lead Engine (Super Admin)
  if (p[1] === 'le') { need(U.can.owner(me)); return leAdmin({ ...c, p: p.slice(1), who }); }
  return fail('Not found', 404);
}

// ================================================================== shared helpers for an automation (subscription)
const isLE = p => p.kind === LE;
async function subStats(env, a, s, p, days) {
  if (!s.workflow_id) return { empty: true, reason: 'not_live' };
  return isLE(p) ? statsFor(env, a.client_id, days) : genericStats(env, p, a.client_id, tableName, days);
}
async function subCsv(env, a, s, p, days) {
  const text = isLE(p) ? await leadsCsv(env, a.client_id, days) : await genericCsv(env, p, a.client_id, tableName, days);
  return csv(text, `${a.client_id}-${p.slug}-${days}d.csv`);
}
async function testFor(env, a, s, service, b) {
  const p = await B.getProduct(env.DB, s.product_id);
  if (!isLE(p)) return { ok: false, message: 'No test for this automation.' };
  const st = await B.loadSubSettings(env, a, s, p);
  return testConnection(env, service, mergeSettings((b && b.settings) || {}, st, { client_id: a.client_id, company_name: a.company }));
}
async function subBilling(env, a, s, cfg) {
  const p = await B.getProduct(env.DB, s.product_id);
  const plan = s.plan_id ? await B.getPlan(env, s.plan_id) : null;
  let used = null;
  if (s.workflow_id) { try { used = isLE(p) ? await monthLeadCount(env, a.client_id) : await genericMonthCount(env, p, a.client_id, tableName); } catch (e) { used = null; } }
  return { sub: B.subOut(s, p, cfg, plan), plan, plans: await B.listPlans(env, { productId: p.id }), invoices: await B.subInvoices(env, s.id),
    payment: { instructions: cfg.payment_instructions, methods: cfg.payment_methods, grace_days: cfg.grace_days },
    usage: { used_30d: used, limit: plan ? plan.lead_limit : 0, unit: p.unit } };
}
async function templateIds(env) { return (await B.listProducts(env.DB, { includeHidden: true })).flatMap(p => p.templates); }

// ================================================================== admin: clients, automations, products, payments
// p here starts with 'le'
async function leAdmin({ url, p, body, d, env, who, request }) {
  const m = request.method;
  const match = (method, pattern) => {
    if (method !== m) return null;
    const ps = pattern.split('/');
    if (ps.length !== p.length) return null;
    const out = {};
    for (let i = 0; i < ps.length; i++) { if (ps[i].startsWith(':')) out[ps[i].slice(1)] = dec(p[i]); else if (ps[i] !== p[i]) return null; }
    return out;
  };
  const cfg = await B.getConfig(env);
  let r;
  if (match('GET', 'le/overview')) { await B.runExpiry(env); return json(await B.overview(env)); }
  if (match('POST', 'le/cron/expire')) return json(await B.runExpiry(env));
  if (match('GET', 'le/accounts')) { await B.runExpiry(env); return json({ accounts: await B.listAccounts(env) }); }
  if (match('POST', 'le/accounts')) {
    const b = await body(), temp = A.randomPassword();
    const { hash, salt } = await A.hashPassword(temp);
    const a = await B.createAccount(env, { ...b, hash, salt });
    for (const pid of [].concat(b.products || [])) await B.addSub(env, a, pid, { admin: true });
    await U.log(d, who, 'Added client ' + a.company);
    return json({ account: B.adminAccount(a), temp_password: temp }, 201);
  }
  if (match('GET', 'le/workflows/unlinked')) {
    const linked = new Set((await all(d, "SELECT workflow_id FROM subscriptions WHERE workflow_id != ''")).flatMap(x => x.workflow_id.split(',')));
    return json({ workflows: await unlinkedWorkflows(env, linked, await templateIds(env)) });
  }

  // one client
  if (p[1] === 'accounts' && p[2]) {
    const a = await B.getAccount(env, p[2]);
    if (!a) return fail('Client not found', 404);
    if (match('GET', 'le/accounts/:id')) return json({ account: B.adminAccount(a), subs: await B.listSubs(env, a.id, cfg), invoices: await B.listInvoices(env, a.id),
      products: await B.listProducts(d, { includeHidden: true }) });
    if (match('PUT', 'le/accounts/:id/info')) return json({ account: B.adminAccount(await B.updateInfo(env, a, await body(), { admin: true })) });
    if (match('POST', 'le/accounts/:id/subscriptions')) {
      const s = await B.addSub(env, a, (await body()).product_id, { admin: true });
      await U.log(d, who, 'Added an automation for ' + a.company);
      return json({ sub: s }, 201);
    }
    if (match('POST', 'le/accounts/:id/password')) {
      const temp = A.randomPassword();
      const { hash, salt } = await A.hashPassword(temp);
      await B.setPassword(env, a.id, hash, salt);
      await U.log(d, who, 'Reset client password: ' + a.company);
      return json({ temp_password: temp });
    }
    // delete a client and everything stored for it here (type the company name to confirm)
    if (match('DELETE', 'le/accounts/:id')) {
      const b = await body();
      if (String(b.confirm || '').trim().toLowerCase() !== String(a.company || '').trim().toLowerCase()) return fail('Type the company name exactly to confirm.');
      const wf = (await all(d, "SELECT workflow_id FROM subscriptions WHERE account_id = ? AND workflow_id != ''", a.id)).map(x => x.workflow_id).join(', ');
      for (const sql of [
        'DELETE FROM hr_acks WHERE employee_id IN (SELECT id FROM hr_employees WHERE account_id = ?)',
        ...['hr_applicants', 'hr_attendance', 'hr_files', 'hr_jobs', 'hr_leaves', 'hr_log', 'hr_notes', 'hr_notices', 'hr_payslips', 'hr_policies', 'hr_prospects', 'hr_runs', 'hr_tasks', 'hr_employees', 'hr_settings', 'emails', 'invoices', 'subscriptions'].map(t => `DELETE FROM ${t} WHERE account_id = ?`),
        'DELETE FROM accounts WHERE id = ?',
      ]) { try { await run(d, sql, a.id); } catch (e) { /* table without this client's rows */ } }
      await run(d, "DELETE FROM config WHERE key LIKE ?", 'hrdev:' + a.id + ':%');
      await U.log(d, who, 'Deleted client ' + a.company + ' and all its data');
      return json({ ok: true, warning: wf ? `Its n8n workflow(s) ${wf} were not touched: delete them in n8n if you no longer need them.` : '' });
    }
    if (match('POST', 'le/accounts/:id/block')) { const w = await B.setAccountStatus(env, a.id, 'suspended'); await U.log(d, who, 'Blocked client ' + a.company); return json({ ok: true, warning: w }); }
    if (match('POST', 'le/accounts/:id/unblock')) { const w = await B.setAccountStatus(env, a.id, 'active'); await U.log(d, who, 'Unblocked client ' + a.company); return json({ ok: true, warning: w }); }
    return fail('Not found', 404);
  }

  // one automation of a client
  if (p[1] === 'subs' && p[2]) {
    let s = await B.getSub(env, p[2]);
    if (!s) return fail('Automation not found', 404);
    s = await B.refresh(env, s, cfg);
    const a = await B.getAccount(env, s.account_id), prod = await B.getProduct(d, s.product_id);
    const out = async (res = {}) => json({ ...res, sub: B.subOut(res.sub || await B.getSub(env, s.id), prod, cfg) });
    const logged = async (what, res) => { await U.log(d, who, `${what}: ${a.company} / ${prod.name}`); return out(res); };
    if (match('GET', 'le/subs/:id')) return json({ ...(await subBilling(env, a, s, cfg)), account: B.adminAccount(a), product: prod,
      all_plans: await B.listPlans(env, { productId: prod.id, includeHidden: true }) });
    if (match('GET', 'le/subs/:id/settings')) return json(await B.settingsView(env, a, s));
    if (match('PUT', 'le/subs/:id/settings')) return json(await B.saveSubSettings(env, a, s, await body()));
    if ((r = match('POST', 'le/subs/:id/test/:service'))) return json(await testFor(env, a, s, r.service, await body()));
    if (match('GET', 'le/subs/:id/stats')) return json(await subStats(env, a, s, prod, daysParam(url)));
    if (match('GET', 'le/subs/:id/data.csv')) return subCsv(env, a, s, prod, daysParam(url));
    if (match('POST', 'le/subs/:id/approve')) { const x = await B.approve(env, s.id); await M.automationLive(env, x.sub, prod.name); return logged('Approved', x); }
    if (match('POST', 'le/subs/:id/suspend')) return logged('Paused', await B.setSubStatus(env, s.id, 'suspended', (await body()).note));
    if (match('POST', 'le/subs/:id/resume')) return logged('Resumed', await B.setSubStatus(env, s.id, 'active'));
    if (match('POST', 'le/subs/:id/reject')) return logged('Not approved', await B.setSubStatus(env, s.id, 'rejected', (await body()).note));
    if (match('POST', 'le/subs/:id/reopen')) return logged('Reopened', await B.setSubStatus(env, s.id, 'pending'));
    if (match('POST', 'le/subs/:id/link')) { const b = await body(); return logged('Linked workflow', await B.linkWorkflows(env, s.id, b.workflow_ids || b.workflow_id)); }
    if (match('PUT', 'le/subs/:id/subscription')) return logged('Changed plan dates', await B.setSubscription(env, s.id, await body()));
    if (match('DELETE', 'le/subs/:id')) { await B.removeSub(env, s); await U.log(d, who, `Removed ${prod.name} from ${a.company}`); return json({ ok: true }); }
    if (match('POST', 'le/subs/:id/invoices')) {
      const b = await body();
      const inv = await B.createInvoice(env, s, b.plan_id, { amount: b.amount === '' || b.amount == null ? undefined : b.amount });
      if (b.paid) { const x = await B.markPaid(env, inv.id, { method: b.method || 'Manual', reference: b.reference || '', note: b.note || 'Recorded by admin' }); await M.paymentConfirmed(env, x.invoice); return logged('Recorded payment', x); }
      await M.orderPlaced(env, inv, cfg.payment_instructions);
      return out({ invoice: inv });
    }
    return fail('Not found', 404);
  }

  if (match('GET', 'le/invoices')) return json({ review: await B.invoicesToReview(env), recent: await B.recentPaid(env) });
  if ((r = match('POST', 'le/invoices/:id/paid'))) { const x = await B.markPaid(env, r.id, await body()); await M.paymentConfirmed(env, x.invoice); await U.log(d, who, 'Marked paid: invoice #' + r.id); return json(x); }
  if ((r = match('POST', 'le/invoices/:id/reject'))) { const x = await B.rejectInvoice(env, r.id, (await body()).note); await M.paymentRejected(env, x); await U.log(d, who, 'Payment not received: invoice #' + r.id); return json({ invoice: x }); }

  // products and their plans
  if (match('GET', 'le/products')) {
    const products = await B.listProducts(d, { includeHidden: true });
    const counts = await all(d, "SELECT product_id, COUNT(*) AS n, SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS live FROM subscriptions GROUP BY product_id");
    return json({ products: products.map(x => ({ ...x, clients: (counts.find(c => c.product_id === x.id) || {}).n || 0, live: (counts.find(c => c.product_id === x.id) || {}).live || 0 })) });
  }
  if (match('POST', 'le/products')) { const x = await saveProduct(d, await body()); await U.log(d, who, 'Added product ' + x.name); return json({ product: x }, 201); }
  if ((r = match('GET', 'le/products/:id'))) {
    const x = await B.getProduct(d, r.id);
    if (!x) return fail('Product not found', 404);
    return json({ product: x, plans: await B.listPlans(env, { productId: x.id, includeHidden: true }) });
  }
  if ((r = match('DELETE', 'le/products/:id'))) {
    const pr = await one(d, 'SELECT * FROM products WHERE id = ?', Number(r.id));
    if (!pr) return fail('Product not found', 404);
    if (pr.kind === 'hr' || pr.kind === LE) return fail('This product is built in and cannot be deleted. Hide it from clients instead.');
    const n = (await one(d, 'SELECT COUNT(*) AS n FROM subscriptions WHERE product_id = ?', pr.id)).n;
    if (n) return fail(`${n} client${n === 1 ? ' uses' : 's use'} this product. Remove it from those clients first (or delete the clients).`);
    await run(d, 'DELETE FROM plans WHERE product_id = ?', pr.id);
    await run(d, 'DELETE FROM products WHERE id = ?', pr.id);
    await U.log(d, who, 'Deleted product ' + pr.name);
    return json({ ok: true });
  }
  if ((r = match('PUT', 'le/products/:id'))) { const x = await saveProduct(d, await body(), r.id); await U.log(d, who, 'Changed product ' + x.name); return json({ product: x }); }
  if ((r = match('POST', 'le/products/:id/check'))) {
    const b = await body(), x = await B.getProduct(d, r.id);
    const ids = (b.templates ? String(b.templates).split(/[\s,]+/) : x.templates).filter(Boolean);
    return json({ templates: await checkTemplates(env, ids) });
  }
  if (match('GET', 'le/plans')) return json({ plans: await B.listPlans(env, { productId: url.searchParams.get('product'), includeHidden: true }) });
  if (match('POST', 'le/plans')) return json({ plan: await B.savePlan(env, await body()) }, 201);
  if ((r = match('PUT', 'le/plans/:id'))) return json({ plan: await B.savePlan(env, await body(), r.id) });
  if (match('GET', 'le/billing')) return json({ config: cfg });
  if (match('PUT', 'le/billing')) { const x = await B.setConfig(env, await body()); await U.log(d, who, 'Changed billing settings'); return json({ config: x }); }
  if (match('GET', 'le/mail')) return json(await M.mailView(env));
  if ((r = match('GET', 'le/mail/:id/html'))) return M.emailHtml(env, r.id);
  if (match('PUT', 'le/mail')) { const x = await M.setMailConfig(env, await body()); await U.log(d, who, 'Changed email settings'); return json(x); }
  if (match('GET', 'le/ai')) return json(await AI.aiView(env));
  if (match('PUT', 'le/ai')) { try { const x = await AI.setAi(env, await body()); await U.log(d, who, 'Changed AI settings'); return json(x); } catch (e) { return fail(e.message); } }
  if (match('POST', 'le/ai/test')) { try { return json({ ok: true, reply: await AI.testAi(env) }); } catch (e) { return fail(e.message); } }
  if (match('POST', 'le/mail/test')) { const b = await body(); await M.testMail(env, b.to || who); return json({ ok: true, ...(await M.mailView(env)) }); }

  // n8n connection
  if (match('GET', 'le/connection')) return json(connectionView(env, url));
  if (match('PUT', 'le/connection')) {
    const b = await body();
    if ('n8n_url' in b) {
      const v = String(b.n8n_url || '').trim().replace(/\/+$/, '');
      if (v && !/^https?:\/\//.test(v)) return fail('The n8n URL must start with https://');
      await setConfigValue(d, 'n8n_url', v);
    }
    if (b.n8n_api_key && !String(b.n8n_api_key).startsWith('••••')) await setConfigValue(d, 'n8n_api_key_enc', await encryptSecret(env, String(b.n8n_api_key).trim()));
    await U.log(d, who, 'Changed the n8n connection');
    return json(connectionView(await appEnv(d), url));
  }
  if (match('POST', 'le/connection/test')) {
    const e2 = await appEnv(d);
    const w = await n8n(e2, '/workflows?limit=250');
    return json({ ok: true, message: `Connected to n8n. ${(w.data || []).length}${w.nextCursor ? '+' : ''} workflows found.` });
  }
  return fail('Not found', 404);
}

function connectionView(env, url) {
  return {
    n8n_url: env.N8N_URL, n8n_api_key: env.N8N_API_KEY ? '••••' + env.N8N_API_KEY.slice(-4) : '',
    from_env: env.fromEnv, cron_url: `${url.origin}/api/cron/expire`, cron_secret: env.CRON_SECRET,
  };
}

// ================================================================== client portal
const clientToken = (env, a) => A.makeToken(env, { r: 'c', a: a.id, v: a.pass_salt.slice(0, 10) }, 24 * 7);

async function clientRoutes({ request, url, p, match, body, cookie, d, env }) {
  let r;
  if (match('GET', 'products')) {
    const products = await B.listProducts(d);
    const plans = await B.listPlans(env);
    return json({ products: products.map(x => ({ id: x.id, slug: x.slug, name: x.name, icon: x.icon, short: x.short, description: x.description, unit: x.unit, kind: x.kind,
      plans: plans.filter(pl => pl.product_id === x.id) })) });
  }

  // agreements and the human check, for the sign-up forms
  if (p[0] === 'legal' && request.method === 'GET') { const x = legalOut(p[1]); return x ? json(x, 200, { 'Cache-Control': 'public, max-age=600' }) : fail('Not found', 404); }
  if (match('GET', 'bot')) return json({ site_key: (await botKeys(env)).site }, 200, { 'Cache-Control': 'public, max-age=300' });
  if (match('POST', 'auth/register')) {
    const b = await body(), ip = clientIp(request);
    if (await isLocked(d, 'register:' + ip)) return fail('Too many sign ups from this network. Try again later.', 429);
    const bot = await botCheck(env, b, ip); if (bot) { await hit(d, 'register:' + ip, { max: 10, windowMs: 3600e3, lockMs: 3600e3 }); return fail(bot); }
    if (b.agree !== true && b.agree !== 'on' && b.agree !== 'true') return fail('Please read and accept the client agreement to create your account.');
    const problem = A.passwordProblem(b.password);
    if (problem) return fail(problem);
    const { hash, salt } = await A.hashPassword(b.password);
    const a = await B.createAccount(env, { ...b, hash, salt });
    await hit(d, 'register:' + ip, { max: 10, windowMs: 3600e3, lockMs: 3600e3 });
    await run(d, 'UPDATE accounts SET terms_v = ?, terms_at = ?, terms_ip = ? WHERE id = ?', LEGAL.client.version, Date.now(), ip, a.id);
    await U.log(d, a.email, 'New client sign up: ' + a.company);
    await M.welcome(env, a);
    return json({ ok: true }, 201, { 'Set-Cookie': A.setCookie(A.COOKIE.client, await clientToken(env, a), 7 * 86400) });
  }
  if (match('POST', 'auth/login')) {
    const b = await body(), email = String(b.email || '').trim().toLowerCase(), key = 'client:' + email, ip = clientIp(request);
    if (await isLocked(d, key) || await isLocked(d, 'login-ip:' + ip)) { await slow(); return fail(LOCKED, 429); }
    const bot = await botCheck(env, b, ip); if (bot) return fail(bot);
    await hit(d, 'login-ip:' + ip, { max: 40, windowMs: 900e3, lockMs: 900e3 });
    const a = await B.getAccountByEmail(env, email);
    if (!a || !(await A.verifyPassword(b.password, a.pass_hash, a.pass_salt))) { await hit(d, key); await slow(); return fail('Email or password is wrong.', 401); }
    await clearHits(d, key);
    await B.touchLogin(env, a.id);
    return json({ ok: true }, 200, { 'Set-Cookie': A.setCookie(A.COOKIE.client, await clientToken(env, a), 7 * 86400) });
  }
  // Forgot password: a 6-digit code by email, then a new password. The answer never tells whether an email has an account.
  if (match('POST', 'auth/forgot')) {
    const b = await body(), email = String(b.email || '').trim().toLowerCase().slice(0, 200), ip = clientIp(request);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter the email you sign in with.');
    if (await isLocked(d, 'forgot-ip:' + ip) || await isLocked(d, 'forgot:' + email)) return fail('Too many codes requested. Wait 15 minutes and try again.', 429);
    const bot = await botCheck(env, b, ip); if (bot) return fail(bot);
    if (!(await M.mailReady(env))) return fail('We cannot send codes by email right now. Write to hello@briefboxdigital.com and we will reset your password.', 503);
    await hit(d, 'forgot-ip:' + ip, { max: 10, windowMs: 900e3, lockMs: 900e3 });
    await hit(d, 'forgot:' + email, { max: 4, windowMs: 900e3, lockMs: 900e3 });
    const a = await B.getAccountByEmail(env, email);
    const work = async () => {
      if (!a) return;
      const code = A.resetCode();
      await run(d, 'INSERT INTO password_resets(account_id, code_hash, tries, expires_at) VALUES(?, ?, 0, ?) ON CONFLICT(account_id) DO UPDATE SET code_hash = excluded.code_hash, tries = 0, expires_at = excluded.expires_at', a.id, await A.resetHash(env, a.id, code), Date.now() + 900e3);
      await M.resetCode(env, a, code);
    };
    after(() => work().catch(e => console.error('reset code:', e.message)));
    return json({ ok: true });
  }
  if (match('POST', 'auth/reset')) {
    const b = await body(), email = String(b.email || '').trim().toLowerCase().slice(0, 200), key = 'reset:' + email, ip = clientIp(request), BAD = 'The code is wrong or has expired. Check it, or ask for a new one.';
    if (await isLocked(d, key) || await isLocked(d, 'reset-ip:' + ip)) { await slow(); return fail('Too many wrong codes. Wait one hour and try again.', 429); }
    const problem = A.passwordProblem(b.password); if (problem) return fail(problem);
    const code = String(b.code || '').replace(/\D/g, '');
    await hit(d, 'reset-ip:' + ip, { max: 30, windowMs: 3600e3, lockMs: 3600e3 });
    let a = await B.getAccountByEmail(env, email);
    // every try is counted before the code is compared, and a code is gone after 5 tries
    const row = a && await one(d, 'UPDATE password_resets SET tries = tries + 1 WHERE account_id = ? AND tries < 5 AND expires_at > ? RETURNING code_hash', a.id, Date.now());
    if (!row || code.length !== 6 || !A.safeEqual(row.code_hash, await A.resetHash(env, a.id, code))) { await hit(d, key, { max: 10, windowMs: 86400e3, lockMs: 3600e3 }); await slow(); return fail(BAD); }
    if (!(await one(d, 'DELETE FROM password_resets WHERE account_id = ? AND code_hash = ? RETURNING account_id', a.id, row.code_hash))) return fail(BAD);
    const { hash, salt } = await A.hashPassword(b.password);
    await B.setPassword(env, a.id, hash, salt);   // the new salt also signs out every other device
    a = await B.getAccount(env, a.id);
    await clearHits(d, key); await clearHits(d, 'client:' + email);
    await U.log(d, a.email, 'Client reset the password by email code');
    after(() => M.passwordChanged(env, a));
    return json({ ok: true }, 200, { 'Set-Cookie': A.setCookie(A.COOKIE.client, await clientToken(env, a), 7 * 86400) });
  }
  if (match('POST', 'auth/logout')) return json({ ok: true }, 200, { 'Set-Cookie': A.setCookie(A.COOKIE.client, '', 0) });

  // ------------------------------------------------------------ HR: employee portal + careers page
  const hrAccounts = async (extra = '', ...args) => all(d, `SELECT a.* FROM accounts a JOIN subscriptions s ON s.account_id = a.id JOIN products pr ON pr.id = s.product_id
    WHERE pr.kind = 'hr' AND s.status = 'active' AND s.sub_status IN ('trial','active','grace') AND a.status != 'suspended' ${extra}`, ...args);
  if (p[0] === 'assetlinks') return new Response(JSON.stringify(await AI.assetLinks(env)), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' } });
  if (p[0] === 'team') return HR.hrTeam({ method: request.method, rest: p.slice(1), url, body, cookie, env, request,
    guard: async (key, b) => { const ip = clientIp(request); if (await isLocked(d, 'team:' + key) || await isLocked(d, 'team-ip:' + ip)) return 'Too many tries. Wait 15 minutes and try again.';
      const bot = await botCheck(env, b, ip); if (bot) return bot; await hit(d, 'team-ip:' + ip, { max: 40, windowMs: 900e3, lockMs: 900e3 }); return ''; },
    failed: async key => hit(d, 'team:' + key), passed: async key => clearHits(d, 'team:' + key),
    hrLive: async aid => (await hrAccounts('AND a.id = ?', Number(aid))).length > 0,
    hrLiveByCode: async code => (await hrAccounts('AND a.client_id = ?', String(code)))[0] || null });
  if (p[0] === 'careers') {
    const ip = clientIp(request);
    return HR.hrPublic({ method: request.method, rest: p.slice(1), body, env, request,
      hrLiveByCode: async code => (await hrAccounts('AND a.client_id = ?', String(code)))[0] || null,
      limitHit: async () => { if (await isLocked(d, 'apply:' + ip)) return true; await hit(d, 'apply:' + ip, { max: 15, windowMs: 3600e3, lockMs: 3600e3 }); return false; } });
  }

  if (p[0] === 'hr-hook') return HR.hrHook({ method: request.method, rest: p.slice(1), body, env, request, hrLiveByCode: async code => (await hrAccounts('AND a.client_id = ?', String(code)))[0] || null });
  // attendance machines (ZKTeco "ADMS / Cloud server"): /iclock/* is rewritten here
  if (p[0] === 'iclock') return HR.hrDevice({ method: request.method, rest: p.slice(1), url, env, request,
    hrBySn: async sn => { for (const a of await hrAccounts("AND EXISTS (SELECT 1 FROM hr_settings h WHERE h.account_id = a.id AND h.data LIKE ?)", '%"sn":"' + sn + '"%')) return a; return null; } });
  if (p[0] === 'hr-act') return HR.hrAction({ method: request.method, rest: p.slice(1), env, request });
  if (p[0] === 'cron') {
    const key = request.headers.get('X-Cron-Key') || url.searchParams.get('key');
    if (!env.CRON_SECRET || !A.safeEqual(key, env.CRON_SECRET)) return fail('Wrong cron key.', 401);
    if (p[1] === 'expire') { const x = await B.runExpiry(env); let hr = []; try { hr = await HR.runDaily(env, await hrAccounts()); } catch (e) { hr = [{ error: e.message }]; } return json({ ...x, hr }); }
    if (p[1] === 'hr') return json({ hr: await HR.runDaily(env, await hrAccounts()) });
    if (p[1] === 'hr-evening') return json({ hr: await HR.runEvening(env, await hrAccounts(), url.origin) });
    return fail('Not found', 404);
  }

  if (p[0] === 'me') {
    const tok = await A.readToken(env, cookie, A.COOKIE.client);
    let a = tok && tok.r === 'c' ? await B.getAccount(env, tok.a) : null;
    if (!a || tok.v !== a.pass_salt.slice(0, 10)) return fail('Please sign in.', 401);
    const cfg = await B.getConfig(env);

    if (match('GET', 'me')) return json({ account: { ...B.publicAccount(a), needs_terms: (a.terms_v || 0) < LEGAL.client.version }, subs: await B.listSubs(env, a.id, cfg) });
    if (match('POST', 'me/terms')) { await run(d, 'UPDATE accounts SET terms_v = ?, terms_at = ?, terms_ip = ? WHERE id = ?', LEGAL.client.version, Date.now(), clientIp(request), a.id); return json({ ok: true }); }
    if (match('PUT', 'me/info')) return json({ account: B.publicAccount(await B.updateInfo(env, a, await body())) });
    if (match('POST', 'me/password')) {
      const b = await body();
      if (!(await A.verifyPassword(b.current, a.pass_hash, a.pass_salt))) { await slow(); return fail('Your current password is wrong.'); }
      const problem = A.passwordProblem(b.next);
      if (problem) return fail(problem);
      const { hash, salt } = await A.hashPassword(b.next);
      await B.setPassword(env, a.id, hash, salt);
      a = await B.getAccount(env, a.id);
      return json({ ok: true }, 200, { 'Set-Cookie': A.setCookie(A.COOKIE.client, await clientToken(env, a), 7 * 86400) });
    }
    if (match('POST', 'me/subscriptions')) {
      const s = await B.addSub(env, a, (await body()).product);
      await U.log(d, a.email, 'Client added an automation');
      return json({ sub: s }, 201);
    }
    if ((r = match('POST', 'me/invoices/:id/pay'))) { const inv = await B.submitPayment(env, a, r.id, await body()); await M.paymentSubmitted(env, inv); return json({ invoice: inv }); }
    if (match('GET', 'me/invoices')) return json({ invoices: await all(d, "SELECT * FROM invoices WHERE account_id = ? AND status != 'void' ORDER BY created_at DESC", a.id), payment: cfg });
    if ((r = match('GET', 'me/invoices/:id'))) {
      const inv = await one(d, 'SELECT * FROM invoices WHERE id = ? AND account_id = ?', Number(r.id), a.id);
      if (!inv) return fail('Invoice not found', 404);
      const S = (await getContent()).site;
      return json({ invoice: { ...inv, number: M.invNo(inv.id) }, account: B.publicAccount(a), payment: cfg,
        seller: { name: S.brand, email: S.email, phone: S.phone, address: [S.address, S.city].filter(Boolean).join(', '), domain: S.domain } });
    }

    if (p[1] === 's' && p[2]) {
      let s = await B.getSub(env, p[2]);
      if (!s || s.account_id !== a.id) return fail('Automation not found', 404);
      s = await B.refresh(env, s, cfg);
      const prod = await B.getProduct(d, s.product_id);
      if (p[3] === 'hr') {
        if (prod.kind !== 'hr') return fail('Not found', 404);
        if (!B.canRun(s, {}, a)) return fail('Your HR automation is not switched on yet. It starts after approval and payment.', 403);
        const plan = s.plan_id ? await B.getPlan(env, s.plan_id) : null;
        return HR.hrClient({ method: request.method, rest: p.slice(4), url, body, env, request, a, s, limit: plan ? Number(plan.lead_limit) || 0 : 0, who: a.name || a.company });
      }
      if (match('GET', 'me/s/:id')) return json({ ...(await subBilling(env, a, s, cfg)), product: { ...prod, templates: undefined, tables: undefined } });
      if (match('GET', 'me/s/:id/settings')) return json(await B.settingsView(env, a, s));
      if (match('PUT', 'me/s/:id/settings')) return json(await B.saveSubSettings(env, a, s, await body()));
      if ((r = match('POST', 'me/s/:id/test/:service'))) return json(await testFor(env, a, s, r.service, await body()));
      if (match('GET', 'me/s/:id/stats')) return json(await subStats(env, a, s, prod, daysParam(url)));
      if (match('GET', 'me/s/:id/data.csv')) return subCsv(env, a, s, prod, daysParam(url));
      if (match('POST', 'me/s/:id/invoices')) { const inv = await B.createInvoice(env, s, (await body()).plan_id); await M.orderPlaced(env, inv, cfg.payment_instructions); return json({ invoice: inv }, 201); }
      if (match('DELETE', 'me/s/:id')) { await B.removeSub(env, s); return json({ ok: true }); }
    }
    return fail('Not found', 404);
  }
  return fail('Not found', 404);
}
