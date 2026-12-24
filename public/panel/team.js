/* Employee app (installable on Android/iPhone): check in / out, attendance, leave, payslips, policies, HR assistant, profile, team approvals. */
(() => {
'use strict';
const { $, $$, esc, toast, makeApi, fmtDate, fmtDateTime, money, busy, field, area } = UI;
const app = $('#app');
// each company has its own app link: hr.<domain>/<company code> (the app address), or <site>/team/<company code>
const ON_APP = !/^\/team(\/|$)/.test(location.pathname);
const CODE = (location.pathname.match(ON_APP ? /^\/([a-z0-9_-]+)/i : /^\/team\/([a-z0-9_-]+)/i) || [])[1] || '';
const appPath = code => (ON_APP ? '/' : '/team/') + code;
const api = makeApi('/api/team', () => { state.me = null; if (!/^#\/(login|invite)/.test(location.hash)) location.hash = '#/login'; }, CODE ? { 'X-Team-Code': CODE } : {});
const state = { me: null, install: null, brand: null };
function applyBrand(b) {
  if (!b) return;
  state.brand = b;
  document.title = b.app_name || b.company || 'Employee app';
  const c = /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : '';
  const c2 = /^#[0-9a-f]{6}$/i.test(b.color2 || '') ? b.color2 : '#ff7a00';
  const R = document.documentElement.style; R.setProperty('--brand-p', c || '#5b2be0'); R.setProperty('--brand-s', c2);
  if (c) { document.body.classList.add('branded'); const r = R; r.setProperty('--accent', c); r.setProperty('--accent-soft', `color-mix(in srgb, ${c} 12%, #fff)`); r.setProperty('--grad', `linear-gradient(100deg, ${c}, color-mix(in srgb, ${c} 72%, #fff))`); r.setProperty('--data', c);
    let m = document.querySelector('meta[name=theme-color]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); } m.content = '#f6f5fb'; }
  const ap = document.querySelector('link[rel=apple-touch-icon]'); if (ap && b.logo) ap.href = b.logo;
}
const brandMark = (big) => { const b = state.brand || {}; return b.logo ? `<img class="tm-logo${big ? ' big' : ''}" src="${esc(b.logo)}" alt="">` : ''; };
let APP_NAME = 'Employee app';
const appTitle = () => (state.brand && (state.brand.app_name || state.brand.company)) || APP_NAME;
const D = s => { if (!s) return '-'; const d = new Date(s + 'T00:00:00Z'); return isNaN(d) ? s : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
const DS = s => s ? new Date(s + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '';
const DW = s => s ? new Date(s + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }) : '';
const pill = (t, tone) => `<span class="pill ${tone || ''}">${esc(t)}</span>`;
const LV = { pending: ['Waiting', 'warn'], approved: ['Approved', 'good'], rejected: ['Declined', 'bad'], cancelled: ['Cancelled', ''] };
const KIND = { office: 'Office', field: 'Field visit', branch: 'Branch visit' };
const today = () => new Date().toLocaleDateString('en-CA');
const addM = (m, k) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + k, 1)).toISOString().slice(0, 7);
const monthName = m => new Date(m + '-01T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const to12 = t => { if (!/^\d{2}:\d{2}/.test(t || '')) return t || ''; const h = +t.slice(0, 2); return `${h % 12 || 12}:${t.slice(3, 5)} ${h < 12 ? 'AM' : 'PM'}`; };
const hello = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  attendance: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M3 9h18M8 2v4M16 2v4M8.5 14.5l2.5 2.5 4.5-5"/>',
  leave: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  payslips: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  more: '<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', chev: '<path d="m9 6 6 6-6 6"/>', chevl: '<path d="m15 6-6 6 6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  early: '<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M3 12h11M10 8l4 4-4 4"/>',
  calx: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M3 9h18M8 2v4M16 2v4M10 13l4 4M14 13l-4 4"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  brief: '<rect x="2" y="7" width="20" height="14" rx="2.5"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  mega: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', no: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
  swap: '<path d="M17 3l4 4-4 4M21 7H7M7 21l-4-4 4-4M3 17h14"/>',
  inf: '<path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4z"/>',
  chart: '<path d="M5 20V11M10 20V5M15 20v-6M20 20V9"/>',
  hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  team: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/>',
  down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  face: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M9 9h.01M15 9h.01M9 15c1.5 1.5 4.5 1.5 6 0"/>',
};
const icon = (k, n = 22) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/team-sw.js', { scope: ON_APP ? '/' : '/team' }).catch(() => {}));
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); state.install = e; const b = $('#inst'); if (b) b.hidden = false; });
window.addEventListener('hashchange', route);
(async () => {
  // the main-site link moves to the app address once it is set up (Admin → Connection)
  try { const w = await api('/where', { noAuthRedirect: true }); APP_NAME = w.app_name || APP_NAME; if (!CODE) document.title = APP_NAME;
    if (!ON_APP && w.app_host && w.app_host !== location.host) { location.replace(`https://${w.app_host}/${CODE}${location.hash}`); return; } } catch (e) {}
  if (CODE) { try { applyBrand(await api('/brand/' + CODE, { noAuthRedirect: true })); } catch (e) { app.innerHTML = `<div class="tm-auth"><form><h1>App not available</h1><p class="error">${esc(e.message)}</p></form></div>`; return; } }
  route();
})();

async function route() {
  const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (p[0] === 'login') return login();
  if (p[0] === 'invite') return invite(p[1]);
  try { state.me = await api('/me'); applyBrand({ code: state.me.company.code, company: state.me.company.name, app_name: state.me.company.app_name, color: state.me.company.color, color2: state.me.company.color2, logo: state.me.company.logo || (state.brand || {}).logo || '', logo_light: state.me.company.logo_light || '' });
    // signed in through the general link: move to the company's own link
    if (!CODE && state.me.company.code) { location.replace(`${appPath(state.me.company.code)}${location.hash || '#/'}`); return; }
  } catch (e) { if (!e.auth) app.innerHTML = `<div class="tm-auth"><form><h1>${esc(appTitle())}</h1><p class="error">${esc(e.message)}</p><a class="btn" href="#/login">Sign in again</a></form></div>`; return; }
  // the employee reads the privacy notice and agrees once (and again if it changes)
  if (state.me.needs_consent) {
    app.innerHTML = '<div class="tm-auth"></div>';
    if (!(await UI.agreement('employee', { button: 'I agree, continue', cancel: false }))) return;
    await api('/consent', { method: 'POST', body: {} }); state.me.needs_consent = false;
  }
  const page = p[0] || 'home';
  shell(page);
  const main = $('#main');
  try { await ({ home, company, leave, attendance, payslips, payslip, policies, ask, profile, approvals, more, letter, notices }[page] || home)(main, p.slice(1)); }
  catch (e) { if (!e.auth) main.innerHTML = `<p class="error">${esc(e.message)}</p>`; }
  window.scrollTo(0, 0);
}
function login() {
  app.innerHTML = `<div class="tm-auth"><form novalidate>${brandMark(true)}<span class="eyebrow-pill">${esc(appTitle())}</span><h1>Sign in</h1><p class="muted">Use the email your HR team added for you.</p>
    ${field('Work email', 'email', '', { type: 'email', attrs: 'required autocomplete="email" inputmode="email"' })}${field('Password', 'password', '', { type: 'password', attrs: 'required autocomplete="current-password"' })}
    <span class="error" id="err" role="alert"></span><button class="btn primary big">Sign in</button><p class="muted small">No password yet? Open the link in the email HR sent you. Forgot it? Ask HR to send a new invite.</p></form></div>`;
  const f = $('form', app);
  UI.human(f);
  f.onsubmit = async ev => { ev.preventDefault(); $('#err').textContent = ''; await busy($('button.primary', f), async () => { try { await api('/login', { method: 'POST', body: { ...Object.fromEntries(new FormData(f)), ...UI.humanData(f) }, noAuthRedirect: true }); location.hash = '#/'; } catch (e) { $('#err').textContent = e.message; } }); };
}
async function invite(token) {
  let x; try { x = await api('/invite/' + token, { noAuthRedirect: true }); if (!CODE && x.code) { location.replace(`${appPath(x.code)}#/invite/${token}`); return; } } catch (e) { app.innerHTML = `<div class="tm-auth"><form><h1>Link expired</h1><p class="error">${esc(e.message)}</p><a class="btn" href="#/login">Sign in</a></form></div>`; return; }
  app.innerHTML = `<div class="tm-auth"><form novalidate>${brandMark(true)}<span class="eyebrow-pill">${esc(appTitle())}</span><h1>Welcome, ${esc(x.name.split(' ')[0])}</h1><p class="muted">Set a password for <b>${esc(x.email)}</b>. You will use it to sign in to the employee app.</p>
    ${field('New password', 'password', '', { type: 'password', hint: 'at least 8 characters, letters and numbers', attrs: 'required autocomplete="new-password"' })}
    <span class="error" id="err" role="alert"></span><button class="btn primary big">Set password and continue</button></form></div>`;
  const f = $('form', app);
  f.onsubmit = async ev => { ev.preventDefault(); $('#err').textContent = ''; await busy($('button', f), async () => { try { await api('/invite/' + token, { method: 'POST', body: { password: f.elements.password.value }, noAuthRedirect: true }); location.hash = '#/'; } catch (e) { $('#err').textContent = e.message; } }); };
}
function shell(page) {
  const m = state.me, tabs = [['home', 'Home'], ['attendance', 'Attendance'], ['leave', 'Leave'], ['more', 'More']];
  const cur = tabs.some(t => t[0] === page) ? page : 'more';
  const initials = esc(m.employee.name.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase());
  document.body.classList.add('tapp');
  app.innerHTML = `<div class="ta"><i class="ta-glow" aria-hidden="true"></i>
    <header class="ta-top"><a class="ta-logo" href="#/">${brandMark() || `<b>${esc(appTitle())}</b>`}</a>
      <div class="ta-acts0"><button type="button" class="ta-bell" id="bell" aria-label="Notifications">${icon('bell', 24)}<i id="bdot" hidden></i></button>
      <a class="ta-av" href="#/profile" aria-label="My profile">${m.employee.photo ? `<img src="/api/team/files/${m.employee.photo}" alt="">` : initials}</a></div></header>
    <main id="main" class="ta-main"></main>
    <nav class="ta-nav" aria-label="App">${tabs.map(([k, l]) => `<a href="#/${k === 'home' ? '' : k}" ${k === cur ? 'aria-current="page"' : ''}>${icon(k, 24)}<span>${l}</span>${k === 'more' && m.pending_approvals ? `<i class="n">${m.pending_approvals}</i>` : ''}</a>`).join('')}</nav></div>`;
  $('#bell').onclick = bellSheet;
  bellDot();
}
const seenKey = () => 'hrn-seen-' + (CODE || 'x');
async function bellDot() {
  try { const r = await api('/notifications'); state.notes = r.items; const seen = +localStorage.getItem(seenKey()) || 0; const d = $('#bdot'); if (d) d.hidden = !r.items.some(x => x.sticky || x.at > seen); } catch (e) {}
}
async function bellSheet() {
  const items = state.notes || (await api('/notifications')).items;
  try { localStorage.setItem(seenKey(), String(Date.now())); } catch (e) {}
  const d = $('#bdot'); if (d) d.hidden = !items.some(x => x.sticky);
  const ic = { notice: 'mega', good: 'ok', bad: 'no', pay: 'payslips', todo: 'team' };
  document.body.insertAdjacentHTML('beforeend', `<div class="sheet-bg" id="sheet"><div class="sheet ta-sheet" role="dialog" aria-modal="true" aria-labelledby="shh"><h2 id="shh">Notifications</h2>
    ${items.length ? `<ul class="ta-notes">${items.map(x => `<li><a href="${esc(x.link || '#/')}"><span class="ta-ic ${esc(x.kind)}">${icon(ic[x.kind] || 'bell', 20)}</span><div><b>${esc(x.title)}</b><small>${esc(x.body || '')}${x.at && !x.sticky ? ' · ' + esc(fmtDate(x.at)) : ''}</small></div></a></li>`).join('')}</ul>` : '<p class="muted">Nothing new. Leave answers, notices and payslips show up here.</p>'}
    <div class="row"><button type="button" class="btn" id="shx">Close</button></div></div></div>`);
  $('#shx').onclick = closeSheet; $('#sheet').onclick = e => { if (e.target.id === 'sheet' || e.target.closest('a')) closeSheet(); };
}
async function signOut(ev) { if (ev) ev.preventDefault(); try { await api('/logout', { method: 'POST' }); } catch (e) {} location.hash = '#/login'; }

// ---------------------------------------------------------------- check in / out
function getPos() {
  return new Promise(res => {
    if (!navigator.geolocation) return res({ error: 'This phone cannot share its location.' });
    navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy) }),
      e => res({ error: e.code === 1 ? 'Location is blocked. Allow location for this app in your phone settings, then try again.' : 'Could not get your location. Turn on GPS / location and try again.' }),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
  });
}
// ---------------------------------------------------------------- face check (runs on the phone; only 128 face numbers go to the server, no photo)
const FACE_CDN = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/';
let faceLoad = null;
const ear = pts => { const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); return (d(pts[1], pts[5]) + d(pts[2], pts[4])) / (2 * d(pts[0], pts[3]) || 1); };
function faceEngine() {
  if (window.__faceStub) return Promise.resolve(window.__faceStub);   // used by tests
  return faceLoad || (faceLoad = (async () => {
    const f = await import(FACE_CDN + 'dist/face-api.esm.js');
    const M = FACE_CDN + 'model/';
    await Promise.all([f.nets.tinyFaceDetector.loadFromUri(M), f.nets.faceLandmark68Net.loadFromUri(M), f.nets.faceRecognitionNet.loadFromUri(M)]);
    // the stronger detector (better in low light and at an angle) loads in the background and is used once ready
    let ssd = false; f.nets.ssdMobilenetv1.loadFromUri(M).then(() => { ssd = true; }).catch(() => {});
    const tiny = new f.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.35 }), tinyBig = new f.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.3 }), strong = () => new f.SsdMobilenetv1Options({ minConfidence: 0.3 });
    const pack = (r, c) => { const L = r.landmarks, nose = L.getNose()[3], le = L.getLeftEye(), re = L.getRightEye(), mid = (le[0].x + re[3].x) / 2, w = Math.abs(re[3].x - le[0].x) || 1, b = r.detection.box;
      return { ear: (ear(le) + ear(re)) / 2, yaw: (nose.x - mid) / w, box: b, w: c.width, cx: (b.x + b.width / 2) / c.width, cy: (b.y + b.height / 2) / c.height }; };
    return {
      look: async c => { let r = await f.detectSingleFace(c, tiny).withFaceLandmarks(); if (!r && ssd) r = await f.detectSingleFace(c, strong()).withFaceLandmarks(); return r ? pack(r, c) : null; },
      describe: async c => { let r = ssd ? await f.detectSingleFace(c, strong()).withFaceLandmarks().withFaceDescriptor() : null; if (!r) r = await f.detectSingleFace(c, tinyBig).withFaceLandmarks().withFaceDescriptor();
        return r ? { d: Array.from(r.descriptor), box: r.detection.box, w: c.width } : null; },
    };
  })().catch(e => { faceLoad = null; throw e; }));
}
// light in the middle of the picture, 0–255
function lightOf(video) { const c = document.createElement('canvas'); c.width = 32; c.height = 32; const g = c.getContext('2d'), w = video.videoWidth, h = video.videoHeight;
  g.drawImage(video, w * 0.25, h * 0.2, w * 0.5, h * 0.6, 0, 0, 32, 32); const p = g.getImageData(0, 0, 32, 32).data; let t = 0; for (let i = 0; i < p.length; i += 4) t += 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]; return t / (p.length / 4); }
// a frame, brightened when the room is dark
const grab = (video, max = 480, boost = 1) => { const c = document.createElement('canvas'), k = Math.min(1, max / video.videoWidth); c.width = Math.round(video.videoWidth * k); c.height = Math.round(video.videoHeight * k);
  const g = c.getContext('2d'); if (boost > 1.05) g.filter = `brightness(${boost.toFixed(2)}) contrast(1.12)`; g.drawImage(video, 0, 0, c.width, c.height); return c; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const avg = list => list[0].map((_, k) => list.reduce((t, v) => t + v[k], 0) / list.length);
// Opens the front camera and scans by itself: no button to press.
// mode 'check': finds the face, sees it move a little (a live person, not a photo), then matches. mode 'setup': straight, left, right, straight again.
function faceCamera({ title, mode = 'check' }) {
  return new Promise(resolve => {
    document.body.insertAdjacentHTML('beforeend', `<div class="cam-bg" id="cam" role="dialog" aria-modal="true" aria-labelledby="camh"><div class="cam">
      <h2 id="camh">${esc(title)}</h2><div class="cam-view"><video playsinline autoplay muted></video><i class="cam-oval" aria-hidden="true"></i>${mode === 'setup' ? '<ol class="cam-steps" aria-hidden="true"><li></li><li></li><li></li><li></li></ol>' : ''}</div>
      <p class="cam-msg" id="cammsg" role="status">Starting the camera…</p><p class="cam-hint">${mode === 'setup' ? 'Face inside the oval. Glasses or hijab are fine; remove sunglasses or a mask.' : 'Just look at the camera. No photo is saved.'}</p>
      <div class="row"><button type="button" class="btn" id="camx">Cancel</button><button type="button" class="btn primary" id="camgo" hidden>Try again</button></div></div></div>`);
    const bg = $('#cam'), video = $('video', bg), go = $('#camgo'), say = t => { $('#cammsg').textContent = t; };
    let stream = null, eng = null, done = false, running = false, boost = 1;
    const close = v => { if (done) return; done = true; if (stream) stream.getTracks().forEach(t => t.stop()); bg.remove(); resolve(v); };
    $('#camx').onclick = () => close(null);
    // dark room: the screen turns white to light the face, and frames are brightened
    const light = () => { const l = lightOf(video); const dark = l < 75; bg.classList.toggle('flash', dark || bg.classList.contains('flash') && l < 95); boost = l < 110 ? Math.min(2.4, 120 / Math.max(25, l)) : 1; return l; };
    const tooFar = r => r.box && r.w && r.box.width < r.w * 0.18;
    async function checkMode() {
      const seen = []; const t0 = Date.now();
      while (!done && Date.now() - t0 < 15000) {
        const l = light(), f0 = await eng.look(grab(video, 320, boost));
        if (!f0) say(l < 40 ? 'Too dark. Turn towards a light, or hold the phone closer.' : 'Looking for your face… keep it inside the oval.');
        else if (tooFar(f0)) say('Move the phone a little closer.');
        else {
          seen.push({ t: Date.now(), yaw: f0.yaw, cx: f0.cx, cy: f0.cy, s: f0.box.width / f0.w });
          while (seen.length && Date.now() - seen[0].t > 2500) seen.shift();
          const span = k => Math.max(...seen.map(x => x[k])) - Math.min(...seen.map(x => x[k]));
          const moved = seen.length >= 3 && (span('yaw') > 0.025 || span('cx') > 0.012 || span('cy') > 0.012 || span('s') > 0.02);
          if (!moved) say('Hold still and look at the camera…');
          else {
            say('Checking your face…');
            const ds = [];
            for (let k = 0; k < 3 && !done; k++) { const r = await eng.describe(grab(video, 480, boost)); if (r && !tooFar(r)) ds.push(r.d); await wait(120); }
            if (ds.length) return close({ face: ds.length > 1 ? avg(ds) : ds[0], live: true });
          }
        }
        await wait(80);
      }
      if (!done) { say('We could not read your face. Find better light and tap Try again, or use Manual.'); go.hidden = false; running = false; }
    }
    const steps = [['Look straight at the camera.', y => Math.abs(y) < 0.12], ['Turn your head a little to the left.', y => Math.abs(y) >= 0.08], ['Now a little to the right.', y => Math.abs(y) >= 0.08], ['Look straight again.', y => Math.abs(y) < 0.12]];
    const shots = []; let lastYaw = 0, photo = null;
    async function setupMode() {
      for (let i = shots.length; i < steps.length; i++) {
        say(steps[i][0]); const t0 = Date.now(); let got = null;
        while (!done && Date.now() - t0 < 12000) {
          light();
          const l = await eng.look(grab(video, 320, boost));
          if (l && !tooFar(l) && steps[i][1](l.yaw) && (i !== 2 || Math.sign(l.yaw) !== Math.sign(lastYaw))) { await wait(250); got = await eng.describe(grab(video, 480, boost)); if (got) { lastYaw = l.yaw; break; } }
          else if (!l) say(steps[i][0] + ' (face not found yet)');
          await wait(100);
        }
        if (done) return;
        if (!got) { say(steps[i][0] + ' Then tap Try again.'); go.hidden = false; running = false; return; }
        if (i === 0) { const c = grab(video, 320, boost); photo = { type: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.75).split(',')[1] }; }
        shots.push(got.d); const st = $$('.cam-steps li', bg)[i]; if (st) st.className = 'ok';
      }
      close({ descriptors: shots, photo });
    }
    const start = async () => { if (running || done) return; running = true; go.hidden = true;
      try { await (mode === 'setup' ? setupMode() : checkMode()); } catch (e) { say('Face check failed. Tap Try again, or use Manual.'); go.hidden = false; running = false; } };
    go.onclick = () => eng ? start() : faceEngine().then(x => { eng = x; start(); }).catch(() => say('Face check could not load. Check the internet, or use Manual.'));
    const ready = () => { if (stream && eng && video.videoWidth) start(); };
    navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false })
      .then(s => { if (done) return s.getTracks().forEach(t => t.stop()); stream = s; video.srcObject = s; video.onloadedmetadata = () => { say(eng ? '' : 'Loading face check… (the first time takes a little longer)'); ready(); }; })
      .catch(e => say(e && e.name === 'NotAllowedError' ? 'Camera is blocked. Allow the camera for this app in your phone settings, then try again.' : 'Could not open the camera. Use Manual if the camera is not working.'))
      : say('This phone cannot open the camera here. Use Manual.');
    faceEngine().then(x => { eng = x; ready(); }).catch(() => { say('Face check could not load. Check the internet and tap Try again, or use Manual.'); go.hidden = false; });
  });
}
async function setupFace(after) {
  const x = await faceCamera({ title: 'Set up face attendance', mode: 'setup' });
  if (!x) return;
  try { await api('/face', { method: 'POST', body: { descriptors: x.descriptors, selfie: x.photo } }); toast('Face saved. You can give attendance now.'); state.me = await api('/me'); after(); }
  catch (e) { toast(e.message); }
}
const addHM = (t, mins) => { const [h, m] = t.split(':').map(Number), x = h * 60 + m + mins; return `${String(Math.floor(x / 60) % 24).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
function bindCheck(after) {
  const ci = $('#ci'); if (!ci) return;
  const clock = setInterval(() => { const c = $('#clock'); if (!c) return clearInterval(clock); c.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }, 15000);
  const msg = (t, tone = 'bad') => { $('#cimsg').innerHTML = t ? `<p class="note ${tone}">${esc(t)}</p>` : ''; };
  $$('[data-k]', ci).forEach(b => b.onclick = () => {
    const k = b.dataset.k, w = b.dataset.w;
    if (k === 'face' || k === 'tap') return send(b, w, w === 'in' ? { kind: 'office' } : {});
    if (k === 'manual') return sheet(w, 'manual');
    return sheet(w, k);
  });
  const fs = $('#fsetup'); if (fs) fs.onclick = () => setupFace(after);
  const shmsg = t => { if ($('#sheet')) $('#shmsg').textContent = t; else msg(t); };
  // w = 'in' | 'out'
  async function send(btn, w, body) {
    msg(''); const label = btn.textContent, c = state.me.checkin, useFace = c.face && !body.method && (w === 'out' || body.kind === 'office');
    await busy(btn, async () => {
      btn.textContent = 'Getting your location…';
      const pos = await getPos();
      if (pos.error) { shmsg(pos.error); btn.textContent = label; return; }
      let face = {};
      if (useFace) {
        btn.textContent = 'Opening the camera…';
        const x = await faceCamera({ title: w === 'in' ? 'Check in' : 'Check out' });
        if (!x) { btn.textContent = label; return; }
        face = { face: x.face, live: true };
      }
      btn.textContent = w === 'in' ? 'Checking in…' : 'Checking out…';
      try {
        const x = await api(w === 'in' ? '/checkin' : '/checkout', { method: 'POST', body: { ...body, ...pos, ...face } });
        const tm = to12(w === 'in' ? x.rec.in_time : x.rec.out_time);
        toast(x.pending ? 'Sent. It counts after HR or your team lead approves it.' : w === 'in' ? (x.late ? `In at ${tm} (late)` : `In at ${tm}`) : (x.early ? `Out at ${tm} (before office end)` : `Out at ${tm}. Have a good evening!`));
        state.me = await api('/me'); closeSheet(); after();
      } catch (e) { shmsg(e.message); btn.textContent = label; }
    });
  }
  function sheet(w, k) {
    const offices = state.me.checkin.offices, T = { manual: 'Manual', field: 'Field', branch: 'Branch visit' }[k];
    document.body.insertAdjacentHTML('beforeend', `<div class="sheet-bg" id="sheet"><form class="sheet" role="dialog" aria-modal="true" aria-labelledby="shh"><h2 id="shh">${T} ${w === 'in' ? 'check-in' : 'check-out'}</h2>
      <p class="muted small">${k === 'manual' ? 'Only if the face check is not working. ' + (w === 'in' ? 'You must be at your office. ' : '') + 'It counts after HR or your team lead approves it.' : 'Your location is saved with it.'}</p>
      ${k === 'manual' ? area('Reason', 'reason', '', { ph: 'e.g. Camera not working' })
        : `${k === 'branch' && offices.length ? `<label class="field"><span class="lab">Branch</span><select name="place">${offices.map(o => `<option>${esc(o)}</option>`).join('')}<option value="">Other</option></select></label>` : field('Place', 'place', '', { ph: 'e.g. ABC Ltd, Motijheel' })}
          ${area('Note', 'note', '', { ph: 'Who you are meeting and why' })}`}
      <span class="error" id="shmsg" role="alert"></span><div class="row"><button type="button" class="btn" id="shx">Cancel</button><button class="btn primary">${w === 'in' ? 'Check in' : 'Check out'}</button></div></form></div>`);
    const f = $('#sheet form');
    $('textarea', f).focus();
    $('#shx').onclick = closeSheet; $('#sheet').onclick = e => { if (e.target.id === 'sheet') closeSheet(); };
    f.onsubmit = ev => { ev.preventDefault(); const v = Object.fromEntries(new FormData(f));
      if (k === 'manual') { if ((v.reason || '').trim().length < 5) { $('#shmsg').textContent = 'Write the reason (a few words).'; return; } return send($('button.primary', f), w, { kind: 'office', method: 'manual', reason: v.reason.trim() }); }
      if (!(v.note || '').trim()) { $('#shmsg').textContent = 'Write a short note.'; return; }
      const note = [v.place, v.note].filter(Boolean).join(': ');
      send($('button.primary', f), w, w === 'in' ? { kind: k, place: v.place, note } : { method: 'field', note }); };
  }
}
const closeSheet = () => { const s = $('#sheet'); if (s) s.remove(); };

// ---------------------------------------------------------------- pages
// Home: greeting, the two main actions (attendance, leave), this month, leave left, notices.
const stat = (ic, tone, v, l) => `<div class="ta-st"><span class="ta-ic ${tone}">${icon(ic, 24)}</span><b>${v}</b><span>${l}</span></div>`;
function attAction() {
  const m = state.me, c = m.checkin, r = c.rec, st = m.today_status;
  if (c.mode !== 'app') return { attr: 'href="#/attendance"', sub: 'Recorded by HR' };
  if (st.code === 'LV' && !/half/i.test(st.label)) return { attr: 'href="#/attendance"', sub: 'On leave today' };
  if (c.face && !c.my_face) return { attr: 'id="fsetup" role="button" tabindex="0"', sub: 'Set up your face first' };
  if (r && r.out_time) return { attr: 'href="#/attendance"', sub: `Done · ${to12(r.in_time)} – ${to12(r.out_time)}` };
  if (r && r.in_time) return { attr: `data-k="${c.face ? 'face' : 'tap'}" data-w="out" role="button" tabindex="0"`, sub: `In at ${to12(r.in_time)} · tap to check out` };
  return { attr: `data-k="${c.face ? 'face' : 'tap'}" data-w="in" role="button" tabindex="0"`, sub: 'Tap to check in' };
}
async function home(main) {
  const m = state.me, e = m.employee, A = attAction(), mo = today().slice(0, 7);
  const bal = m.balances.filter(b => b.kind !== 'alternate' && b.kind !== 'roster').slice(0, 4), tones = ['p', 'g', 's', 'n'];
  main.innerHTML = `<section class="ta-hi"><p>${hello()},</p><h1>${esc(e.name.split(' ')[0])} <span aria-hidden="true">👋</span></h1><p class="muted">${m.checkin.mode === 'app' && m.checkin.rec && m.checkin.rec.in_time ? 'Have a productive day!' : esc(DW(m.today))}</p></section>
    <section id="ci"><div class="ta-acts">
      <a class="ta-act a1" ${A.attr}><span class="ta-aic">${icon('attendance', 26)}</span><span><b>Attendance</b><small>${esc(A.sub)}</small></span><i class="ta-arr">${icon('arrow', 20)}</i></a>
      <a class="ta-act a2" href="#/leave/apply"><span class="ta-aic">${icon('leave', 26)}</span><span><b>Leave</b><small>Apply for leave</small></span><i class="ta-arr">${icon('arrow', 20)}</i></a>
    </div><div id="cimsg" role="alert"></div></section>
    ${m.policies_to_ack.length ? `<a class="note warn tm-ack" href="#/policies"><b>Please read and accept:</b> ${m.policies_to_ack.map(p => esc(p.title)).join(', ')}</a>` : ''}
    <div id="rolecard"></div>
    <section class="ta-card"><div class="ta-ch"><h3>${icon('chart', 22)} This month</h3><a href="#/attendance">View details ${icon('arrow', 16)}</a></div><div class="ta-stats" id="mstats">${stat('attendance', 'p', '…', 'Present')}${stat('clock', 'g', '…', 'Late')}${stat('early', 's', '…', 'Left early')}${stat('calx', 'n', '…', 'Leave')}</div></section>
    <section class="ta-card"><div class="ta-ch"><h3>${icon('brief', 22)} Leave left</h3><a href="#/leave">View all ${icon('arrow', 16)}</a></div>
      <div class="ta-lsum">${bal.map((b, k) => `<div class="${tones[k]}"><b>${b.left == null ? '∞' : b.left}</b><span>${esc(b.name)}</span></div>`).join('')}</div></section>
    <div class="ta-minis">
      <a class="ta-mini" href="#/notices"><span class="ta-ic p">${icon('mega', 22)}</span><div><b>Notices</b><small>${m.notices.length ? esc(m.notices[0].title) : 'No new notices'}</small></div>${icon('chev', 18)}</a>
      <a class="ta-mini" href="#/leave"><span class="ta-ic s">${icon('cal', 22)}</span><div><b>Upcoming leave</b><small>${m.upcoming_leave.length ? `${esc(typeName(m.upcoming_leave[0].type))}, ${esc(DS(m.upcoming_leave[0].start_date))}` : 'None planned'}</small></div>${icon('chev', 18)}</a>
    </div>
    ${m.tasks.filter(t => !t.done_at).length ? `<section class="ta-card"><div class="ta-ch"><h3>To do</h3></div><ul class="htasks">${m.tasks.map(t => `<li class="${t.done_at ? 'done' : ''}"><label><input type="checkbox" data-t="${t.id}" ${t.done_at ? 'checked' : ''}> ${esc(t.title)}</label></li>`).join('')}</ul></section>` : ''}`;
  bindCheck(() => home(main));
  const fs = $('#fsetup'); if (fs) fs.onkeydown = ev => { if (ev.key === 'Enter') fs.click(); };
  $$('.ta-act[data-k]', main).forEach(a => a.onkeydown = ev => { if (ev.key === 'Enter') a.click(); });
  roleCard($('#rolecard'));
  $$('[data-t]', main).forEach(c => c.onchange = async () => { try { await api('/tasks/' + c.dataset.t, { method: 'POST', body: { done: c.checked } }); c.closest('li').classList.toggle('done', c.checked); } catch (er) { toast(er.message); } });
  try { const r = await api('/attendance?month=' + mo), row = r.rows[0]; if (row && $('#mstats')) { const c = row.counts;
    $('#mstats').innerHTML = stat('attendance', 'p', c.present, 'Present') + stat('clock', 'g', c.late, 'Late') + stat('early', 's', c.early || 0, 'Left early') + stat('calx', 'n', c.paid_leave + c.unpaid_leave, 'Leave'); } } catch (er) {}
}
const typeName = k => ((state.me.leave_types || []).find(t => t.key === k) || {}).name || k;
async function notices(main) {
  const r = await api('/notices');
  main.innerHTML = `<section class="ta-title"><h1>Notices</h1><p class="muted">News and announcements from HR.</p></section>
    ${r.notices.length ? r.notices.map(n => `<section class="ta-card"><div class="ta-ch"><h3>${esc(n.title)}</h3><small class="muted">${esc(fmtDate(n.created_at))}</small></div><p class="ta-body">${esc(n.body)}</p></section>`).join('') : '<section class="ta-card"><p class="muted">No notices yet.</p></section>'}`;
}

const LVIC = { annual: ['cal', 'p'], sick: ['plus', 'g'], casual: ['brief', 's'], unpaid: ['inf', 'n'] };
async function leave(main, p) {
  const r = await api('/leaves'), m = state.me;
  const icFor = b => b.kind === 'roster' ? ['layers', 'g'] : b.kind === 'alternate' ? ['swap', 'p'] : LVIC[b.key] || (/sick/i.test(b.name) ? LVIC.sick : /casual/i.test(b.name) ? LVIC.casual : /unpaid/i.test(b.name) ? LVIC.unpaid : LVIC.annual);
  main.innerHTML = `<section class="ta-title"><h1>Leave</h1><p class="muted">Apply for leave and check your balance. Requests go to ${esc(m.manager || 'HR')}.</p></section>
    <div class="ta-btns"><button type="button" class="ta-btn" id="lapply">${icon('send', 20)} Apply for leave</button><button type="button" class="ta-btn ghost" id="llate">${icon('clock', 20)} Late apply</button></div>
    <div class="ta-bal">${r.balances.map(b => { const [ic, t] = icFor(b); return `<div class="ta-bc"><span class="ta-ic ${t}">${icon(ic, 24)}</span><div><b>${b.left == null ? '∞' : b.left}</b><span>${esc(b.name)}</span><small>${b.kind === 'alternate' || b.kind === 'roster' ? `${b.entitled} earned` : b.entitled == null ? 'no fixed limit' : `of ${b.entitled} days`}${b.pending ? ` · ${b.pending} waiting` : ''}</small></div></div>`; }).join('')}</div>
    <section class="ta-card"><div class="ta-ch"><h3>${icon('hist', 22)} Leave history</h3></div>
      ${r.leaves.length ? `<ul class="ta-hist">${r.leaves.map(l => `<li><span class="ta-pill ${l.status}">${esc((LV[l.status] || [l.status])[0])}</span><div><b>${esc(typeName(l.type))}</b><small>${icon('cal', 14)} ${esc(DS(l.start_date))}${l.end_date !== l.start_date ? ' – ' + esc(DS(l.end_date)) : ''}${l.half ? ' · half day' : ` · ${l.days} day${l.days === 1 ? '' : 's'}`}</small></div>${l.status === 'pending' ? `<button class="btn small ghost" data-c="${l.id}">Cancel</button>` : ''}</li>`).join('')}</ul>` : '<p class="muted">No leave requests yet.</p>'}</section>`;
  const applySheet = () => {
    document.body.insertAdjacentHTML('beforeend', `<div class="sheet-bg" id="sheet"><form class="sheet ta-sheet" id="lf" role="dialog" aria-modal="true" aria-labelledby="shh"><h2 id="shh">Apply for leave</h2>
      <label class="field"><span class="lab">Type</span><select name="type">${r.types.map(t => `<option value="${esc(t.key)}">${esc(t.name)}</option>`).join('')}</select></label>
      <div class="seg2" role="radiogroup" aria-label="Length"><label><input type="radio" name="len" value="full" checked><span>Full day(s)</span></label><label><input type="radio" name="len" value="half"><span>Half day</span></label></div>
      <div class="grid2">${field('From', 'start_date', today(), { type: 'date' })}<div id="tow">${field('To', 'end_date', today(), { type: 'date' })}</div></div>
      <p class="muted small" id="lcount"></p>${area('Reason', 'reason', '')}
      <span class="error" id="lErr" role="alert"></span><div class="row"><button type="button" class="btn" id="shx">Cancel</button><button class="btn primary">Send request</button></div></form></div>`);
    const f = $('#lf'), half = () => f.elements.len.value === 'half';
    const upd = () => { $('#tow').hidden = half(); if (half()) f.elements.end_date.value = f.elements.start_date.value;
      if (f.elements.end_date.value < f.elements.start_date.value) f.elements.end_date.value = f.elements.start_date.value;
      const n = half() ? 0.5 : Math.round((Date.parse(f.elements.end_date.value) - Date.parse(f.elements.start_date.value)) / 864e5) + 1;
      $('#lcount').textContent = n > 0 ? (half() ? 'Counts as 0.5 day.' : `${n} calendar day${n === 1 ? '' : 's'}; weekends and holidays are not counted.`) : ''; };
    f.addEventListener('change', upd); f.addEventListener('input', upd); upd();
    $('#shx').onclick = closeSheet;
    f.onsubmit = async ev => { ev.preventDefault(); const v = Object.fromEntries(new FormData(f)); v.half = v.len === 'half'; delete v.len; if (v.half) v.end_date = v.start_date;
      await busy($('button.primary', f), async () => { try { await api('/leaves', { method: 'POST', body: v }); closeSheet(); toast('Request sent'); state.me = await api('/me'); location.hash = '#/leave'; leave(main, []); } catch (e) { $('#lErr').textContent = e.message; } }); };
  };
  const lateSheet = () => {
    const L = (m.late_days || []);
    document.body.insertAdjacentHTML('beforeend', `<div class="sheet-bg" id="sheet"><form class="sheet ta-sheet" role="dialog" aria-modal="true" aria-labelledby="shh"><h2 id="shh">Late apply</h2>
      <p class="muted small">Late for a good reason? Ask HR to excuse it. If approved, the day is not counted as late.</p>
      ${L.filter(x => !x.asked).length ? `<label class="field"><span class="lab">Late day</span><select name="date">${L.filter(x => !x.asked).map(x => `<option value="${x.date}">${esc(DW(x.date))}, in at ${to12(x.in_time)}</option>`).join('')}</select></label>${area('Reason', 'reason', '', { ph: 'e.g. Road blocked, doctor visit' })}` : '<p class="muted">You have no late days to excuse in the last 30 days.</p>'}
      ${L.filter(x => x.asked).length ? `<ul class="ta-hist">${L.filter(x => x.asked).map(x => `<li><span class="ta-pill ${x.asked === 'pending' ? 'pending' : x.asked}">${x.asked === 'pending' ? 'Waiting' : x.asked === 'approved' ? 'Excused' : 'Not excused'}</span><div><b>${esc(DW(x.date))}</b><small>In at ${to12(x.in_time)}</small></div></li>`).join('')}</ul>` : ''}
      <span class="error" id="shmsg" role="alert"></span><div class="row"><button type="button" class="btn" id="shx">Close</button>${L.filter(x => !x.asked).length ? '<button class="btn primary">Send to HR</button>' : ''}</div></form></div>`);
    const f = $('#sheet form'); $('#shx').onclick = closeSheet;
    f.onsubmit = ev => { ev.preventDefault(); busy($('button.primary', f), async () => { try { await api('/late', { method: 'POST', body: { date: f.elements.date.value, reason: f.elements.reason.value } }); closeSheet(); toast('Sent to HR'); state.me = await api('/me'); } catch (e) { $('#shmsg').textContent = e.message; } }); };
  };
  $('#lapply').onclick = applySheet; $('#llate').onclick = lateSheet;
  if ((p || [])[0] === 'apply') applySheet();
  $$('[data-c]', main).forEach(b => b.onclick = async () => { if (!confirm('Cancel this request?')) return; await api('/leaves/' + b.dataset.c, { method: 'DELETE' }); state.me = await api('/me'); leave(main, []); });
}
// Attendance: this month, today's in/out with the buttons, every in and out, calendar, work hours.
const hm = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
function todayCard() {
  const m = state.me, c = m.checkin, r = c.rec, st = m.today_status, off = ['HO', 'WE'].includes(st.code), lv = st.code === 'LV' && !/half/i.test(st.label), needFace = c.face && !c.my_face;
  const alt = w => `${c.allow_field ? `<button class="btn small" data-k="field" data-w="${w}">${icon('pin', 16)} Field</button>` : ''}${w === 'in' && c.allow_branch ? `<button class="btn small" data-k="branch" data-w="in">Branch visit</button>` : ''}${c.manual ? `<button class="btn small" data-k="manual" data-w="${w}">Manual</button>` : ''}`;
  let action = '';
  if (c.mode !== 'app') action = '<p class="muted small">Your company records attendance in the HR office.</p>';
  else if (lv) action = '<p class="muted small">You are on leave today.</p>';
  else if (needFace) action = `<button class="ta-btn wide" id="fsetup">${icon('face', 20)} Set up face (one time)</button><div class="ta-alt">${alt('in')}</div>`;
  else if (!r || !r.in_time) action = `<button class="ta-btn wide" data-k="${c.face ? 'face' : 'tap'}" data-w="in">${icon('face', 20)} ${c.face ? 'Check in with face' : 'Check in'}</button><div class="ta-alt">${alt('in')}</div>`;
  else if (!r.out_time) action = `<button class="ta-btn wide dark" data-k="${c.face ? 'face' : 'tap'}" data-w="out">${icon('out', 20)} ${c.face ? 'Check out with face' : 'Check out'}</button><div class="ta-alt">${alt('out')}</div>`;
  const inTxt = r && r.in_time ? to12(r.in_time) : '--', outTxt = r && r.out_time ? to12(r.out_time) : '--';
  return `<section class="ta-card ta-today" id="ci"><div class="ta-ch"><h3><span class="ta-dot ${r && r.in_time ? 'g' : ''}">${icon('ok', 20)}</span> Today’s status</h3><small class="muted">${esc(DW(m.today))}</small></div>
    <div class="ta-io"><div class="${r && r.in_time ? 'on' : ''}"><span class="ta-ic g">${icon('ok', 20)}</span><div><b>${r && r.in_time ? 'Checked in' : 'Not checked in'}</b><small>${inTxt}${r && r.status === 'L' && !off ? ' · late' : ''}${r && r.approval === 'pending' ? ' · waiting approval' : ''}</small></div></div>
      <div class="${r && r.out_time ? 'on' : ''}"><span class="ta-ic p">${icon('clock', 20)}</span><div><b>${r && r.out_time ? 'Checked out' : 'Check-out'}</b><small>${r && r.in_time && !r.out_time ? 'pending' : outTxt}${r && r.out_time && r.out_time < c.office_end && !off ? ' · left early' : ''}</small></div></div></div>
    ${c.mode === 'app' ? `<p class="muted small ta-rule">Office ${to12(c.office_start)} – ${to12(c.office_end)}${c.late_after_min ? `, late after ${to12(addHM(c.office_start, c.late_after_min))}` : ''}. ${c.face ? 'Face check works only at your office; outside, use Field.' : ''}</p>` : ''}
    ${action}<div id="cimsg" role="alert"></div></section>`;
}
async function attendance(main, p) {
  const mo = /^\d{4}-\d{2}$/.test(p[0] || '') ? p[0] : today().slice(0, 7), isNow = mo === today().slice(0, 7);
  const r = await api('/attendance?month=' + mo), row = r.rows[0], app2 = r.mode === 'app', c = state.me.checkin;
  const dot = d => ({ P: 'p', L: 'l', H: 'l', A: 'a', LV: 'lv' }[d.code] || '');
  const lab = d => ({ P: 'Present', L: 'Late', H: 'Half', A: 'Absent', LV: 'Leave' }[d.code] || (d.code === 'HO' ? d.label : ''));
  const first = new Date(mo + '-01T00:00:00Z').getUTCDay(), cnt = row ? row.counts : null;
  const log = r.log.filter(x => x.in_time), officeH = Math.max(0, (hm(c.office_end) - hm(c.office_start)) / 60);
  const worked = log.reduce((t, x) => t + (x.out_time ? Math.max(0, hm(x.out_time) - hm(x.in_time)) : 0), 0) / 60, sofar = row ? row.days.filter(d => d.date <= today() && !['WE', 'HO', 'LV', '-'].includes(d.code)).length : 0, expected = sofar * officeH;
  main.innerHTML = `<section class="ta-title"><h1>Attendance</h1><p class="muted">${app2 ? 'From your check-ins. Something wrong? Tell HR.' : 'Recorded by HR.'}</p></section>
    ${cnt ? `<section class="ta-card ta-strip">${[['cal', 'p', 'Work days', cnt.employed_workdays], ['ok', 'g', 'Present', cnt.present], ['clock', 's', 'Late', cnt.late], ['no', 'r', 'Absent', cnt.absent], ['calx', 'n', 'Leave', cnt.paid_leave + cnt.unpaid_leave]].map(([ic, t, l, v]) => `<div><span class="ta-i ${t}">${icon(ic, 22)}</span><span>${l}</span><b>${v}</b></div>`).join('')}</section>` : ''}
    ${isNow ? todayCard() : ''}
    <section class="ta-card"><div class="ta-ch"><h3>Calendar</h3></div>
      <div class="ta-mnav"><a href="#/attendance/${addM(mo, -1)}" aria-label="Previous month">${icon('chevl', 22)}</a><b>${esc(monthName(mo))}</b><a href="#/attendance/${addM(mo, 1)}" aria-label="Next month">${icon('chev', 22)}</a></div>
      ${row ? `<div class="ta-cal">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<span class="dh">${d}</span>`).join('')}${'<span class="d e"></span>'.repeat(first)}
        ${row.days.map(d => { const fut = d.date > today(), k = fut && !['LV', 'HO'].includes(d.code) ? '' : dot(d); return `<div class="d ${k} ${['WE', 'HO'].includes(d.code) ? 'off' : ''} ${d.date === today() ? 'today' : ''}" title="${esc(d.label || '')}"><b>${+d.date.slice(8)}</b>${k ? `<i></i>` : ''}${d.date === today() && lab(d) ? `<small>${esc(lab(d))}</small>` : ''}</div>`; }).join('')}</div>
        <div class="ta-leg"><span><i class="p"></i>Present</span><span><i class="a"></i>Absent</span><span><i class="l"></i>Late</span><span><i class="lv"></i>Leave</span></div>` : '<p class="muted">No attendance for this month.</p>'}</section>
    <section class="ta-card"><div class="ta-ch"><h3>In and out</h3></div>${log.length ? `<table class="tm-tbl"><thead><tr><th>Day</th><th>In</th><th>Out</th><th>How</th></tr></thead><tbody>${log.map(x => `<tr><td>${esc(DS(x.date))}</td><td>${to12(x.in_time)}${x.status === 'L' ? ' <span class="warn">late</span>' : ''}</td><td>${x.out_time ? to12(x.out_time) : '–'}</td><td class="muted">${esc({ face: 'Face', manual: 'Manual', field: 'Field', branch: 'Branch visit', device: 'Machine' }[x.method] || (x.source === 'app' ? 'App' : 'HR'))}${x.approval === 'pending' ? ' · waiting' : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No check-ins this month yet.</p>'}</section>
    ${cnt && app2 ? `<section class="ta-card ta-hours"><span class="ta-ic p big">${icon('clock', 28)}</span><div><span>Expected</span><b>${Math.round(expected)} h</b><small>${sofar} work days so far</small></div><div><span>Worked</span><b>${Math.round(worked)} h</b><small>${expected ? Math.round(worked / expected * 100) + '%' : '–'}</small></div></section>` : ''}`;
  if (isNow) bindCheck(() => attendance(main, p));
}
async function payslips(main) {
  const r = await api('/payslips');
  main.innerHTML = `<div class="hhead"><div><h2>Payslips</h2><p class="muted">Open one to print or save it as PDF. Need one that isn’t here yet? Ask for it and HR will send it.</p></div></div>
    <section class="hcard" style="margin-top:14px">${r.payslips.length ? `<ul class="tm-list">${r.payslips.map(p => p.released ? `<li class="link"><a href="#/payslip/${p.id}"><div><b>${esc(monthName(p.month))}</b><small>Gross ${money(p.gross, r.currency)} · deductions ${money(p.deductions, r.currency)}</small></div><div class="r"><b>${money(p.net, r.currency)}</b></div></a></li>`
      : `<li><div><b>${esc(monthName(p.month))}</b><small>${p.requested_at ? 'You asked for it. HR will send it.' : 'Salary processed'}</small></div><div class="r">${p.requested_at ? pill('Asked', 'info') : `<button class="btn small primary" data-req="${p.id}">Ask for payslip</button>`}</div></li>`).join('')}</ul>` : '<p class="muted">No salary processed yet.</p>'}</section>`;
  $$('[data-req]', main).forEach(b => b.onclick = () => busy(b, async () => { try { await api(`/payslips/${b.dataset.req}/request`, { method: 'POST' }); toast('HR got your request'); payslips(main); } catch (e) { toast(e.message); } }));
}
async function payslip(main, p) {
  const r = await api('/payslips/' + p[0]);
  main.innerHTML = `<div class="noprint hhead" style="margin-bottom:14px"><a class="muted small" href="#/payslips">← Payslips</a><button class="btn primary" onclick="window.print()">Print or save PDF</button></div><div class="scroll">${window.HRPayslip(r.payslip, r.company)}</div>`;
}
async function policies(main) {
  const r = await api('/policies');
  main.innerHTML = `<div class="hhead"><div><h2>Company policies</h2><p class="muted">Questions? Use <a href="#/ask">Ask HR</a>.</p></div></div>
    <div style="display:grid;gap:14px;margin-top:14px">${r.policies.map(x => `<details class="hcard" ${x.needs_ack && x.acked !== x.version ? 'open' : ''}><summary><b>${esc(x.title)}</b> ${x.needs_ack ? (x.acked === x.version ? pill('Accepted', 'good') : pill('Please read', 'warn')) : ''}</summary>
      <div class="pre" style="margin-top:12px">${esc(x.body)}</div>${x.needs_ack && x.acked !== x.version ? `<div class="row-end"><button class="btn primary" data-ack="${x.id}">I have read and accept this policy</button></div>` : ''}</details>`).join('') || '<p class="muted">No policies published yet.</p>'}</div>`;
  $$('[data-ack]', main).forEach(b => b.onclick = () => busy(b, async () => { await api(`/policies/${b.dataset.ack}/ack`, { method: 'POST' }); toast('Thank you'); state.me = await api('/me'); policies(main); }));
}
async function ask(main) {
  main.innerHTML = `<div class="hhead"><div><h2>Ask HR</h2><p class="muted">Answers come from your company’s policies and your leave balance. For anything personal, contact HR directly.</p></div></div>
    <section class="hcard" style="margin-top:14px"><div class="chat" id="chat"><div class="a">Hi ${esc(state.me.employee.name.split(' ')[0])}! Ask me about leave, office hours, holidays or any company policy.</div></div>
      <form class="chatf" id="cf"><input name="q" placeholder="e.g. How many sick days do I have?" aria-label="Your question" autocomplete="off"><button class="btn primary">Ask</button></form></section>`;
  $('#cf').onsubmit = async ev => {
    ev.preventDefault(); const q = ev.target.elements.q.value.trim(); if (!q) return; ev.target.elements.q.value = '';
    const c = $('#chat'); c.insertAdjacentHTML('beforeend', `<div class="q">${esc(q)}</div><div class="a" id="wait">…</div>`);
    try { const r = await api('/ask', { method: 'POST', body: { question: q } }); $('#wait').textContent = r.answer; } catch (e) { $('#wait').textContent = e.message; }
    $('#wait').removeAttribute('id');
  };
}
async function profile(main) {
  const e = state.me.employee, b = e.bank || {}, canEdit = state.me.can_edit;
  const files = (await api('/files')).files.filter(f => !['appointment', 'photo'].includes(f.kind));
  const photo = e.photo ? `<img class="tm-photo" src="/api/team/files/${e.photo}" alt="">` : `<span class="hav big" aria-hidden="true">${esc(e.name.split(' ').map(x => x[0]).slice(0, 2).join(''))}</span>`;
  const facts = rows => `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || '-')}</dd></div>`).join('')}</dl>`;
  const BL = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  main.innerHTML = `<section class="tm-card-me">${photo}<div><h2>${esc(e.name)}</h2><p class="muted">${esc(e.designation || '')}${e.dept ? ' · ' + esc(e.dept) : ''}</p></div></section>
    <div class="tm-grid">
      <div style="display:grid;gap:16px"><section class="hcard"><h3>Job</h3>${facts([['Employee ID', e.code], ['Designation', e.designation], ['Team', e.dept], ['Reports to', state.me.manager], ['Joined', D(e.join_date)], ['Status', e.status === 'probation' ? 'On probation' + (e.probation_end ? ' until ' + D(e.probation_end) : '') : e.status === 'notice' ? 'Serving notice' : 'Confirmed'], ['Email', e.email]])}</section>
        <section class="hcard"><h3>Documents</h3><ul class="tm-list">${state.me.has_letter ? '<li class="link"><a href="#/letter"><div><b>Appointment letter</b><small>Open, print or save as PDF</small></div><div class="r">›</div></a></li>' : ''}
          ${files.map(f => `<li class="link"><a href="/api/team/files/${f.id}" target="_blank" rel="noopener"><div><b>${esc(f.name)}</b><small>${esc(f.kind.replace('_', ' '))}${f.expires_on ? ' · expires ' + esc(D(f.expires_on)) : ''}</small></div><div class="r">›</div></a></li>`).join('')}
          ${!state.me.has_letter && !files.length ? '<li class="muted">No documents yet.</li>' : ''}</ul></section></div>
      <div style="display:grid;gap:16px">
        ${canEdit ? `<form id="pf" class="hcard hform stack"><h3>Your details</h3><p class="note warn small">You can save this <b>once</b>. After that only HR can change it, so check everything before saving.</p>
          <label class="field"><span class="lab">Photo (JPG or PNG, under 400 KB)</span><input type="file" name="photo" accept="image/png,image/jpeg,image/webp"></label>
          <div class="grid2">${field('Phone', 'phone', e.phone, { type: 'tel' })}${field('Date of birth', 'dob', e.dob, { type: 'date' })}</div>
          <div class="grid2"><label class="field"><span class="lab">Blood group</span><select name="blood_group"><option value="">Choose…</option>${BL.map(x => `<option ${x === e.blood_group ? 'selected' : ''}>${x}</option>`).join('')}</select></label>${field('NID number', 'nid', e.nid, { attrs: 'inputmode="numeric"' })}</div>
          ${field('LinkedIn profile', 'linkedin', e.linkedin, { ph: 'https://www.linkedin.com/in/your-name' })}
          ${area('Address', 'address', e.address)}${field('Emergency contact', 'emergency', e.emergency, { ph: 'Name, relation, phone' })}
          <div class="grid2">${field('Bank', 'bank', b.bank)}${field('Branch', 'branch', b.branch)}</div><div class="grid2">${field('Account number', 'account_no', b.account_no)}${field('bKash / Nagad number', 'mobile', b.mobile)}</div>
          <span class="error" id="pErr"></span><button class="btn primary big">Save my details</button></form>`
        : `<section class="hcard"><h3>Your details</h3>${facts([['Phone', e.phone], ['Date of birth', D(e.dob)], ['Blood group', e.blood_group], ['NID', e.nid], ['LinkedIn', e.linkedin], ['Address', e.address], ['Emergency contact', e.emergency], ['Bank', [b.bank, b.branch, b.account_no].filter(Boolean).join(', ')], ['bKash / Nagad', b.mobile]])}
          <p class="tm-locked">To change anything here, ask HR.</p></section>`}
        <form id="pw" class="hcard hform stack"><h3>Password</h3>${field('Current password', 'current', '', { type: 'password', attrs: 'autocomplete="current-password"' })}${field('New password', 'next', '', { type: 'password', attrs: 'autocomplete="new-password"' })}<span class="error" id="wErr"></span><button class="btn">Change password</button></form></div></div>`;
  const pf = $('#pf');
  if (pf) pf.onsubmit = async ev => { ev.preventDefault(); const v = Object.fromEntries(new FormData(ev.target)); delete v.photo;
    if (!confirm('Save your details? You can do this only once; after that HR makes any changes.')) return;
    await busy($('#pf button.primary'), async () => { try {
      const fl = pf.elements.photo.files[0]; let photo = null;
      if (fl) { if (fl.size > 400000) throw new Error('The photo is larger than 400 KB.'); photo = { name: fl.name, type: fl.type, data: await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(fl); }) }; }
      await api('/me', { method: 'PUT', body: { phone: v.phone, dob: v.dob, blood_group: v.blood_group, nid: v.nid, linkedin: v.linkedin, address: v.address, emergency: v.emergency, bank: { bank: v.bank, branch: v.branch, account_no: v.account_no, mobile: v.mobile }, photo } });
      toast('Saved'); state.me = await api('/me'); profile(main); } catch (e2) { $('#pErr').textContent = e2.message; } }); };
  $('#pw').onsubmit = async ev => { ev.preventDefault(); await busy($('#pw button'), async () => { try { await api('/password', { method: 'POST', body: Object.fromEntries(new FormData(ev.target)) }); ev.target.reset(); toast('Password changed'); } catch (e2) { $('#wErr').textContent = e2.message; } }); };
}
async function letter(main) {
  const r = await api('/letter');
  main.innerHTML = `<div class="noprint hhead" style="margin-bottom:14px"><a class="muted small" href="#/profile">← My profile</a><button class="btn primary" onclick="window.print()">Print or save PDF</button></div>
    <article class="invdoc letter"><header class="ih"><div><h2>${esc(r.company.name)}</h2><p class="muted">${esc(r.company.address || '')}</p></div></header>
      <h1 style="font-size:22px;margin-bottom:18px">Appointment letter</h1><div class="ltext">${esc(r.text).replace(/\n/g, '<br>')}</div></article>`;
}
async function more(main) {
  const m = state.me, ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const items = [['payslips', 'payslips', 'Payslips', 'Ask for and open your payslips'], ['notices', 'mega', 'Notices', 'News from HR'], ['policies', 'shield', 'Company policies', m.policies_to_ack.length ? `${m.policies_to_ack.length} to accept` : 'Read the rules'],
    ['ask', 'chat', 'Ask HR', 'Quick answers about leave and pay'], ['profile', 'user', 'My profile', 'Details, documents, bank and password']];
  if (m.is_manager) items.unshift(['approvals', 'team', 'My team', m.pending_approvals ? `${m.pending_approvals} waiting for you` : 'Who is in today, and requests to approve']);
  if (m.role === 'management') items.unshift(['company', 'building', 'Company', 'Today by branch and team, this month']);
  main.innerHTML = `<section class="ta-title"><h1>More</h1></section>
    <section class="ta-card ta-menu"><ul>${items.map(([k, ic, l, d]) => `<li><a href="#/${k}"><span class="ta-ic p">${icon(ic, 22)}</span><div><b>${l}</b><small>${esc(d)}</small></div>${icon('chev', 18)}</a></li>`).join('')}</ul></section>
    ${standalone ? '' : `<section class="ta-card"><div class="ta-ch"><h3>${icon('down', 22)} Install the app</h3></div><p class="muted small">${ios ? 'On iPhone: tap the Share button in Safari, then <b>Add to Home Screen</b>.' : 'Add this app to your home screen for one-tap check-in.'}</p>${ios ? '' : '<button class="ta-btn wide" id="inst" hidden>Install</button>'}</section>`}
    <button class="ta-btn wide ghost" id="so">${icon('out', 20)} Sign out</button>`;
  $('#so').onclick = signOut;
  const ib = $('#inst'); if (ib && state.install) ib.hidden = false;
  if (ib) ib.onclick = async () => { if (!state.install) return; state.install.prompt(); await state.install.userChoice.catch(() => {}); state.install = null; ib.hidden = true; };
}
// Role dashboards: management sees the company, team leads see their team, everyone sees their own day.
const kp = (l, v, tone = '') => `<div class="hk ${tone}"><span>${l}</span><b>${v}</b></div>`;
async function roleCard(el) {
  const m = state.me; if (!el) return;
  try {
    if (m.role === 'management') {
      const c = await api('/company'), t = c.total;
      el.innerHTML = `<section class="hcard tm-role"><div class="tm-sec" style="margin:0"><h3>Company today</h3><a class="small" href="#/company">Open</a></div>
        <div class="hkpis tm-kpis">${kp('In', `${t.in}/${t.people - t.leave}`)}${kp('Late', t.late, t.late ? 'warn' : '')}${kp('Absent', t.absent + t.not_in, t.absent ? 'bad' : '')}${kp('On leave', t.leave)}</div></section>`;
    } else if (m.is_manager) {
      const r = await api('/approvals'), td = r.today, n = c => td.filter(x => c(x)).length;
      el.innerHTML = `<section class="hcard tm-role"><div class="tm-sec" style="margin:0"><h3>My team today</h3><a class="small" href="#/approvals">Open</a></div>
        <div class="hkpis tm-kpis">${kp('In', n(x => x.in_time))}${kp('Late', n(x => x.code === 'L'), n(x => x.code === 'L') ? 'warn' : '')}${kp('Not in', n(x => !x.in_time && !['LV', 'HO', 'WE'].includes(x.code)))}${kp('To approve', m.pending_approvals, m.pending_approvals ? 'warn' : '')}</div></section>`;
    }
  } catch (e) { el.innerHTML = ''; }
}
async function company(main) {
  const c = await api('/company'), t = c.total, money = v => (c.currency || '') + ' ' + Math.round(v || 0).toLocaleString('en-IN');
  const table = (title, rows) => rows.length ? `<section class="hcard"><h3>${title}</h3><table class="tm-tbl"><thead><tr><th>Name</th><th>In</th><th>Late</th><th>Absent</th><th>Leave</th></tr></thead><tbody>${rows.map(x => `<tr><td>${esc(x.name)}</td><td>${x.in}/${x.people - x.leave}</td><td class="${x.late ? 'warn' : ''}">${x.late}</td><td class="${x.absent + x.not_in ? 'bad' : ''}">${x.absent + x.not_in}</td><td>${x.leave}</td></tr>`).join('')}</tbody></table></section>` : '';
  main.innerHTML = `<div class="hhead"><div><h2>Company</h2><p class="muted">${esc(D(c.today))}${c.weekend ? ' · weekend' : c.holiday ? ' · ' + esc(c.holiday) : ''}. View only.</p></div></div>
    <div class="hkpis tm-kpis">${kp('People', t.people)}${kp('In today', t.in)}${kp('Late', t.late, t.late ? 'warn' : '')}${kp('Absent / not in', t.absent + t.not_in, t.absent ? 'bad' : '')}${kp('On leave', t.leave)}${kp('Attendance', t.rate == null ? '–' : t.rate + '%')}</div>
    <div class="tm-grid">${table('By branch', c.branches)}${table('By team', c.teams)}</div>
    <section class="hcard" style="margin-top:16px"><h3>This month</h3><ul class="tm-list">
      <li><div>Late days (all staff)</div><div class="r"><b>${c.month.late}</b></div></li><li><div>Absent days</div><div class="r"><b>${c.month.absent}</b></div></li>
      <li><div>Leave requests waiting</div><div class="r"><b>${c.pending_leave}</b></div></li><li><div>Open jobs</div><div class="r"><b>${c.open_jobs}</b></div></li>
      ${c.payroll ? `<li><div>Payroll ${esc(monthName(c.payroll.month))} (${esc(c.payroll.status)})</div><div class="r"><b>${money(c.payroll.net)}</b></div></li>` : ''}</ul></section>`;
}
async function approvals(main) {
  const r = await api('/approvals');
  const T = { P: ['In', 'good'], L: ['Late', 'warn'], H: ['Half day', 'info'], A: ['Absent', 'bad'], LV: ['On leave', 'info'], HO: ['Holiday', ''], WE: ['Weekend', ''], '': ['Not in yet', ''] };
  main.innerHTML = `<div class="hhead"><div><h2>My team</h2><p class="muted">${r.teams_led.length ? 'Team lead of ' + r.teams_led.map(esc).join(', ') + '. ' : ''}${r.team.length} people.</p></div></div>
    <section class="hcard" style="margin-top:14px"><h3>Today</h3><ul class="tm-list">${r.today.map(x => `<li><div><b>${esc(x.name)}</b><small>${esc(x.designation || '')}${x.in_time ? ' · in ' + to12(x.in_time) : ''}${x.out_time ? ' – ' + to12(x.out_time) : ''}${x.kind && x.kind !== 'office' ? ' · ' + esc(KIND[x.kind]) + (x.place ? ': ' + esc(x.place) : '') : ''}</small></div><div class="r">${pill(...(T[x.code] || [x.label, '']))}</div></li>`).join('') || '<li class="muted">No one yet.</li>'}</ul></section>
    ${r.manual && r.manual.length ? `<h3 style="margin:20px 0 0">Attendance to approve</h3><section class="hcard" style="margin-top:14px"><ul class="tm-list">${r.manual.map(x => `<li><div><b>${esc(x.name)}</b> · ${{ in: 'Manual check-in', out: 'Manual check-out', late: 'Late request' }[x.which] || 'Manual'} · ${esc(DS(x.date))}, ${to12(x.time || x.in_time)}<small>${esc(x.reason)}${x.place ? ' · ' + esc(x.place) : ''}${x.geo.in && x.geo.in.lat != null ? ` · <a href="https://maps.google.com/?q=${x.geo.in.lat},${x.geo.in.lng}" target="_blank" rel="noopener">map</a>` : ''}</small></div>
      <div class="r"><button class="btn small" data-m="${x.employee_id}|${x.date}|${x.which || 'in'}" data-ok="0">Decline</button><button class="btn small primary" data-m="${x.employee_id}|${x.date}|${x.which || 'in'}" data-ok="1">Approve</button></div></li>`).join('')}</ul></section>` : ''}
    <h3 style="margin:20px 0 0">Leave requests</h3>
    <section class="hcard" style="margin-top:14px">${r.leaves.length ? `<ul class="tm-list">${r.leaves.map(l => `<li><div><b>${esc(l.employee_name)}</b> · ${esc(l.type_name)}<small>${esc(DS(l.start_date))}${l.end_date !== l.start_date ? ' – ' + esc(D(l.end_date)) : ''} · ${l.half ? 'half day' : l.days + ' day' + (l.days === 1 ? '' : 's')}${l.reason ? ' · ' + esc(l.reason) : ''}</small></div>
      <div class="r">${l.status === 'pending' ? `<button class="btn small" data-d="${l.id}" data-ok="0">Decline</button><button class="btn small primary" data-d="${l.id}" data-ok="1">Approve</button>` : pill(...LV[l.status])}</div></li>`).join('')}</ul>` : '<p class="muted">No requests from your team.</p>'}</section>`;
  $$('[data-m]', main).forEach(b => b.onclick = () => busy(b, async () => {
    const [id, date, which] = b.dataset.m.split('|');
    try { await api('/approvals/attendance', { method: 'POST', body: { employee_id: +id, date, which, approve: b.dataset.ok === '1' } }); toast(b.dataset.ok === '1' ? 'Approved' : 'Declined'); state.me = await api('/me'); shell('approvals'); approvals($('#main')); } catch (e) { toast(e.message); }
  }));
  $$('[data-d]', main).forEach(b => b.onclick = () => busy(b, async () => {
    const ok = b.dataset.ok === '1', note = ok ? '' : prompt('Reason (optional):', '');
    if (note === null) return;
    try { await api('/approvals/' + b.dataset.d, { method: 'POST', body: { approve: ok, note } }); toast(ok ? 'Approved' : 'Declined'); state.me = await api('/me'); shell('approvals'); approvals($('#main')); } catch (e) { toast(e.message); }
  }));
}
})();
