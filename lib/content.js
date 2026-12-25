// Website content. The JSON files in /content are the built-in defaults; anything saved in the admin
// is stored in the database and wins. Cached for a few seconds so pages stay fast.
import site from '@/content/site.json';
import services from '@/content/services.json';
import pages from '@/content/pages.json';
import posts from '@/content/posts.json';
import faqs from '@/content/faqs.json';
import bn from '@/content/bn.json';
import LEGACY from '@/content/legacy.json';
import { getDb, all, one, run } from './db.js';

export const FILES = ['site', 'services', 'pages', 'posts', 'faqs', 'bn'];
const DEFAULTS = { site, services, pages, posts, faqs, bn };
const TTL = 10000;
let cache = null;

export const invalidateContent = () => { cache = null; };
const clone = o => JSON.parse(JSON.stringify(o));

// Put an empty "cover_alt" field right after "cover", so the admin shows it next to the image.
function withAlt(o) {
  if (!o || typeof o !== 'object' || !('cover' in o) || 'cover_alt' in o) return o;
  const out = {};
  for (const [k, v] of Object.entries(o)) { out[k] = v; if (k === 'cover') out.cover_alt = ''; }
  return out;
}

// Built-in texts improve with website updates, but a copy saved in the admin would hide them. A saved text that is still
// exactly an old built-in text (its fingerprint is in the list) is shown in the new version. Texts you wrote are never touched,
// and nothing saved after UPDATED is touched either, so restoring an old version from History keeps working.
const UPDATED = Date.parse(LEGACY.until);
const NEW_POSTS = { until: Date.parse('2026-12-25T20:00:00Z'), slugs: ['ai-lead-qualification-vs-manual-sales-follow-up', 'whatsapp-web-ai-appointment-booking-calendar-sync', 'custom-ai-agents-vs-ready-made-automation-products'] };
export function fingerprint(v) {
  const flat = x => Array.isArray(x) ? x.map(flat) : x && typeof x === 'object' ? Object.keys(x).sort().map(k => [k, flat(x[k])]) : x;
  const s = JSON.stringify(flat(v)) || '';
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
const at = (o, path) => path.split('/').reduce((x, k) => Array.isArray(x) ? x.find(i => i && i.slug === k) : x && typeof x === 'object' ? x[k] : undefined, o);
export function upgrade(data, versions) {
  // December 2026: the service "Content" is now called "Content Marketing", also in menus saved before that
  const label = (st, from, to) => { if (!st) return;
    const links = [...(Array.isArray(st.nav) ? st.nav.flatMap(n => (n && n.children) || []) : []), ...((st.footer && Array.isArray(st.footer.cols)) ? st.footer.cols.flatMap(c => (c && c.links) || []) : [])];
    for (const l of links) if (l && l.t === from && /\/services\/content$/.test(l.u || '')) l.t = to; };
  const early = f => versions[f] && Number(versions[f]) < UPDATED;
  if (early('site')) label(data.site, 'Content', 'Content Marketing');
  if (early('bn')) label(data.bn && data.bn.site, 'কনটেন্ট', 'কনটেন্ট মার্কেটিং');
  // New articles also appear when the blog was saved in the admin before they were added. A later save (or delete) is final.
  if (versions.posts && Number(versions.posts) < NEW_POSTS.until && Array.isArray(data.posts))
    data.posts.unshift(...DEFAULTS.posts.filter(p => NEW_POSTS.slugs.includes(p.slug) && !data.posts.some(x => x && x.slug === p.slug)).map(clone));
  for (const [path, old] of Object.entries(LEGACY.texts)) {
    const file = path.split('/')[0];
    if (!versions[file] || Number(versions[file]) >= UPDATED) continue;
    const cut = path.lastIndexOf('/'), box = at(data, path.slice(0, cut)), field = path.slice(cut + 1), next = at(DEFAULTS, path);
    if (box && typeof box === 'object' && !Array.isArray(box) && next !== undefined && (box[field] === undefined || old.includes(fingerprint(box[field])))) box[field] = clone(next);
  }
}

// Fill fields the templates expect, so an old or half-edited record never breaks a page.
function normalize(c) {
  const s = c.site = { ...clone(DEFAULTS.site), ...(c.site || {}) };
  s.theme = { ...DEFAULTS.site.theme, ...(s.theme || {}) };
  s.logo = { ...DEFAULTS.site.logo, ...(s.logo || {}) };
  s.home = { ...DEFAULTS.site.home, ...(s.home || {}) };
  s.pg = { ...DEFAULTS.site.pg, ...(s.pg || {}) };
  for (const k of Object.keys(DEFAULTS.site.pg)) s.pg[k] = { ...DEFAULTS.site.pg[k], ...(s.pg[k] || {}) };
  s.footer = { ...DEFAULTS.site.footer, ...(s.footer || {}) };
  s.track = { ...DEFAULTS.site.track, ...(s.track || {}) };
  s.book = { ...DEFAULTS.site.book, ...(s.book || {}) };
  s.forms = { ...DEFAULTS.site.forms, ...(s.forms || {}) };
  for (const k of ['nav', 'social']) if (!Array.isArray(s[k])) s[k] = clone(DEFAULTS.site[k]);
  if (!Array.isArray(s.footer.cols)) s.footer.cols = clone(DEFAULTS.site.footer.cols);
  for (const k of ['ring1', 'ring2', 'ticker', 'why', 'steps', 'examples', 'stats', 'paths']) if (!Array.isArray(s.home[k])) s.home[k] = clone(DEFAULTS.site.home[k] || []);
  s.cover ??= ''; s.home.cover ??= '';
  s.city ??= ''; s.country ??= '';
  s.cover_alt ??= ''; s.home = withAlt(s.home);
  for (const k of Object.keys(s.pg)) s.pg[k] = withAlt(s.pg[k]);
  for (const k of ['services', 'pages', 'posts']) if (!Array.isArray(c[k])) c[k] = clone(DEFAULTS[k]);
  for (const k of ['services', 'pages', 'posts']) c[k] = c[k].map(x => withAlt(x && typeof x === 'object' ? { cover: '', ...x } : x));
  for (const sv of c.services) {
    for (const k of ['tiers', 'features', 'sections', 'process', 'faq']) if (!Array.isArray(sv[k])) sv[k] = [];
    for (const t of sv.tiers) if (!Array.isArray(t.features)) t.features = [];
    sv.cover ??= '';
  }
  // Pages that used to share one picture now have their own. Only untouched defaults are switched, never a picture chosen in the admin.
  const U = '/assets/uploads/', swap = (o, from, to) => { if (o && o.cover === U + from) o.cover = U + to; };
  swap(s.pg.hub, '01-home.jpg', '17-services.jpg'); swap(s.pg.pricing, '07-pricing.jpg', '18-pricing.jpg');
  for (const x of c.pages) if (x.slug === 'about') swap(x, '09-about.jpg', '19-about.jpg');
  for (const x of c.posts) if (x.slug === 'how-ai-automation-saves-time') swap(x, '01-home.jpg', '24-blog-time-saved.jpg');
  const own = { 'ai-lead-qualifier': '20-lead-qualifier.jpg', 'ai-appointment-booking': '21-appointment-booking.jpg', 'ai-hr-automation': '22-hr-automation.jpg', 'social-media-automation': '23-social-automation.jpg' };
  for (const x of c.services) if (own[x.slug]) swap(x, '03-ai-automation.jpg', own[x.slug]);
  // Bangladesh prices (৳): fill from the built-in list when a saved copy predates them
  for (const sv of c.services) {
    const def = DEFAULTS.services.find(x => x.slug === sv.slug);
    if (sv.from_bd === undefined) sv.from_bd = def ? def.from_bd || '' : '';
    sv.tiers.forEach((t, i) => {
      const dt = def && (def.tiers.find(x => x.name === t.name) || def.tiers[i]);
      if (t.price_bd === undefined) t.price_bd = dt ? dt.price_bd || '' : '';
      if (t.per_bd === undefined) t.per_bd = dt ? dt.per_bd || '' : '';
    });
  }
  for (const p of [...c.pages, ...c.posts]) p.cover ??= '';
  // Bangla text: same shape as the English files, text only
  const b = c.bn = c.bn && typeof c.bn === 'object' && !Array.isArray(c.bn) ? c.bn : clone(DEFAULTS.bn);
  if (!b.site || typeof b.site !== 'object') b.site = clone(DEFAULTS.bn.site);
  for (const k of ['services', 'pages']) if (!Array.isArray(b[k])) b[k] = clone(DEFAULTS.bn[k]);
  if (!b.faqs || typeof b.faqs !== 'object' || Array.isArray(b.faqs)) b.faqs = clone(DEFAULTS.bn.faqs);
  c.faqs = { home: [], blog: [], pricing: [], about: clone(DEFAULTS.faqs.about), ...(c.faqs && typeof c.faqs === 'object' && !Array.isArray(c.faqs) ? c.faqs : clone(DEFAULTS.faqs)) };
  return c;
}

export async function getContent({ fresh = false } = {}) {
  if (!fresh && cache && Date.now() - cache.at < TTL) return cache.data;
  const data = clone(DEFAULTS), versions = {};
  let source = 'built-in';
  try {
    const d = await getDb();
    if (d) {
      for (const r of await all(d, 'SELECT key, value, updated_at FROM content')) {
        if (!FILES.includes(r.key)) continue;
        try { data[r.key] = JSON.parse(r.value); versions[r.key] = r.updated_at; source = 'database'; } catch (e) { /* keep default */ }
      }
    }
  } catch (e) { console.error('content load failed:', e.message); }
  data.mediaAlt = {};
  try {
    const d = await getDb();
    const r = d ? await one(d, "SELECT value FROM config WHERE key = 'media_alt'") : null;
    if (r && r.value) data.mediaAlt = JSON.parse(r.value) || {};
  } catch (e) { /* no alt texts yet */ }
  upgrade(data, versions);
  normalize(data);
  cache = { at: Date.now(), data, versions, source };
  return data;
}
export async function contentVersions() { await getContent({ fresh: true }); return { versions: cache.versions, source: cache.source }; }

// Published posts sorted newest first, like the old build.
export const sortedPosts = c => c.posts.filter(p => p.slug && p.title).sort((a, b) => String(b.date).localeCompare(String(a.date)));

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const err = (msg, status = 400) => Object.assign(new Error(msg), { status });
function validate(key, v) {
  if (!FILES.includes(key)) throw err('Unknown content file', 404);
  const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
  if (key === 'site' || key === 'faqs' || key === 'bn') { if (!isObj(v)) throw err('Content must be an object.'); }
  else if (!Array.isArray(v) || !v.every(isObj)) throw err('Content must be a list of items.');
  if (['services', 'pages', 'posts'].includes(key)) {
    const seen = new Set();
    for (const x of v) {
      x.slug = String(x.slug || '').trim().toLowerCase();
      if (!SLUG.test(x.slug)) throw err(`"${x.title || x.name || x.slug || 'An item'}" needs a URL slug made of lowercase letters, numbers and dashes.`);
      if (seen.has(x.slug)) throw err(`Two items use the slug "${x.slug}". Each one must be different.`);
      seen.add(x.slug);
    }
  }
  if (key === 'pages') {
    const reserved = ['admin', 'portal', 'api', 'media', 'assets', 'panel', 'services', 'blog', 'pricing', 'contact', 'sitemap.xml', 'robots.txt', 'team', 'careers', 'bn', 'legal', 'iclock'];
    const bad = v.find(x => reserved.includes(x.slug));
    if (bad) throw err(`The slug "${bad.slug}" is already used by the website. Choose another.`);
  }
  const size = JSON.stringify(v).length;
  if (size > 900000) throw err('This content is too large to save (over 900 KB). Move long text into separate pages or posts.');
}

export async function saveContent(d, key, value, who, baseVersion) {
  validate(key, value);
  const cur = await one(d, 'SELECT updated_at FROM content WHERE key = ?', key);
  if (baseVersion !== undefined && baseVersion !== null && cur && Number(baseVersion) !== Number(cur.updated_at))
    throw err('Someone else saved this section after you opened it. Reload the admin to get the latest version, then make your change again.', 409);
  const text = JSON.stringify(value);
  const t = Math.max(Date.now(), cur ? Number(cur.updated_at) + 1 : 0);
  await run(d, `INSERT INTO content(key, value, updated_at, updated_by) VALUES(?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by`, key, text, t, who);
  await run(d, 'INSERT INTO content_history(key, value, created_at, created_by) VALUES(?, ?, ?, ?)', key, text, t, who);
  await run(d, `DELETE FROM content_history WHERE key = ? AND id NOT IN (SELECT id FROM content_history WHERE key = ? ORDER BY id DESC LIMIT 40)`, key, key);
  invalidateContent();
  return t;
}

export async function history(d, key) {
  const rows = await all(d, `SELECT id, key, created_at, created_by, LENGTH(value) AS size FROM content_history ${key ? 'WHERE key = ?' : ''} ORDER BY id DESC LIMIT 100`, ...(key ? [key] : []));
  return rows;
}
export async function restore(d, id, who, check) {
  const r = await one(d, 'SELECT key, value FROM content_history WHERE id = ?', Number(id));
  if (!r) throw err('That version no longer exists.', 404);
  const v = JSON.parse(r.value);
  if (check) await check(r.key, v);
  const t = await saveContent(d, r.key, v, who);
  return { key: r.key, version: t };
}
export const defaults = () => clone(DEFAULTS);
