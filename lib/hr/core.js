// HR automation: the data and rules for one company (one client account).
// Dates are 'YYYY-MM-DD' strings in the company's time zone. Money is a plain number in the company's currency.
const q = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
export const all = async (env, sql, ...a) => (await q(env, sql, ...a).all()).results || [];
export const one = (env, sql, ...a) => q(env, sql, ...a).first();
export const run = (env, sql, ...a) => q(env, sql, ...a).run();
export const err = (msg, status = 400) => Object.assign(new Error(msg), { status });
export const J = (t, d) => { try { const v = JSON.parse(t); return v ?? d; } catch (e) { return d; } };
export const now = () => Date.now();
const str = (v, n = 200) => String(v ?? '').trim().slice(0, n);
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const round2 = n => Math.round(n * 100) / 100;
export const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-\d{2}$/;
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

import { encryptJSON, decryptJSON } from '../auth.js';

// ---------------------------------------------------------------- dates
export const todayIn = tz => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Asia/Dhaka' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } };
const d2n = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const n2d = n => new Date(n).toISOString().slice(0, 10);
export const addDays = (s, k) => n2d(d2n(s) + k * 864e5);
export const diffDays = (a, b) => Math.round((d2n(b) - d2n(a)) / 864e5);
const addMonths = (s, k) => { const d = new Date(d2n(s)); d.setUTCMonth(d.getUTCMonth() + k); return n2d(d.getTime()); };
export const weekday = s => new Date(d2n(s)).getUTCDay();
export const monthDays = m => { const out = [], end = addDays(addMonths(m + '-01', 1), -1); for (let x = m + '-01'; x <= end; x = addDays(x, 1)) out.push(x); return out; };
export const range = (a, b) => { const out = []; if (!DATE.test(a) || !DATE.test(b) || a > b) return out; for (let x = a; x <= b && out.length < 400; x = addDays(x, 1)) out.push(x); return out; };

// ---------------------------------------------------------------- settings
export const DEFAULTS = {
  timezone: 'Asia/Dhaka', currency: 'BDT', work_days: [0, 1, 2, 3, 4], office_start: '09:00', office_end: '18:00', late_after_min: 15,
  departments: ['Management', 'Sales', 'Operations', 'Accounts'], holidays: [],
  leave_types: [
    { key: 'annual', name: 'Annual leave', days: 14, paid: true, carry: true },
    { key: 'sick', name: 'Sick leave', days: 10, paid: true, carry: false },
    { key: 'casual', name: 'Casual leave', days: 10, paid: true, carry: false },
    { key: 'unpaid', name: 'Unpaid leave', days: 0, paid: false, carry: false }],
  // false: the full yearly leave is available from day one, also in the joining year
  prorate_first_year: false,
  // roster leave: earned by coming on time for N work days in a row in the previous month, after probation, in the chosen teams ([] = every team)
  roster: { on: false, teams: [], streak: 10, days: 1 },
  // who gets the payroll report (CEO, CFO, accounts, head of HR…). Employees get a payslip only when HR sends it.
  payroll_recipients: [], payslips_in_app: false,
  employee_self_edit: true,
  // recruitment automation
  recruit: { auto_route: true, auto_interview: false, rounds: 2, slot_days: [0, 1, 2, 3, 4], slot_times: ['11:00', '15:00'], slot_minutes: 45, mode: 'In person', where: '', day_end_report: true,
    materials: ['Laptop or desktop', 'ID card', 'Office email account', 'Desk and chair', 'Access card / keys'], accounts_email: '' },
  hook_key: '',
  payroll: {
    pay_day: 1, auto_draft: true,
    components: [{ name: 'House rent', type: 'percent', value: 50 }, { name: 'Medical', type: 'fixed', value: 1500 }, { name: 'Transport', type: 'fixed', value: 1000 }],
    deductions: [{ name: 'Provident fund', type: 'percent', value: 0 }],
    tax: { type: 'none', value: 0, slabs: [] }, absent_deduction: true, late_mode: 'days', late_count: 3, late_days: 1, leave_encashment: true },
  levels: ['Executive', 'Senior Executive', 'Assistant Manager', 'Manager', 'Senior Manager', 'Deputy General Manager', 'Assistant General Manager', 'General Manager', 'Executive Director', 'Director', 'Managing Director', 'CEO'],
  org: { roles: [{ title: 'CEO', emp: null }, { title: 'CFO', emp: null }, { title: 'CMO', emp: null }, { title: 'COO', emp: null }], depts: {} },
  devices: [],
  probation_months: 3, notice_days: 30,
  onboarding: ['Collect ID, photo and bank details', 'Sign the employment contract', 'Set up email and work tools', 'Introduce to the team', 'Read and accept company policies'],
  offboarding: ['Handover of work', 'Return laptop, ID card and keys', 'Remove access to email and systems', 'Exit interview', 'Final settlement', 'Issue experience letter'],
  hr_email: '', notify_candidates: true, notify_shortlist: true, auto_regret: false, celebrate: true, ai_shortlist: 70, webhook: '',
  // attendance from the employee app: office check-in only inside the office (location and/or office internet), field and branch visits from anywhere with a note
  checkin: { mode: 'app', since: '', require_location: true, require_ip: false, offices: [], ips: [], allow_field: true, allow_branch: true, face: true, manual: true },
  facebook: { page_id: '', token_enc: '' },
  team_leads: {},  // team (department) name -> [employee ids of the team leads]
  // the employee app and careers page carry the company's own brand
  brand: { app_name: '', color: '#5b2be0', color2: '#ff7a00', logo: '', logo_light: '' },
  careers_intro: 'Join our team. See our open positions below and apply in a few minutes.',
  letters: {
    offer: 'Dear {name},\n\nWe are pleased to offer you the position of {designation} at {company}, starting on {join_date}. Your monthly gross salary will be {salary}.\n\nYour first {probation_months} months will be a probation period. Please confirm your acceptance by replying to this offer.\n\nWe look forward to working with you.\n\n{company}',
    appointment: 'Date: {date}\n\nDear {name},\n\nWe are pleased to appoint you as {designation} in the {dept} department of {company}, with effect from {join_date}.\n\nYour monthly gross salary will be {salary}. You will be on probation for the first {probation_months} months, after which your appointment will be confirmed based on your performance.\n\nOffice hours are {office_hours}. You will report to {manager}. Your employee ID is {code}. Leave, attendance and other terms follow the company policies, which you can read in the employee app.\n\nPlease sign in to the employee app with your email to set up your account.\n\nWelcome to {company}.\n\nFor {company}\nHuman Resources',
    experience: 'To whom it may concern,\n\nThis is to certify that {name} worked at {company} as {designation} in the {dept} department from {join_date} to {last_day}.\n\nDuring this time, {name} was sincere and hardworking. We wish {name} every success in the future.\n\n{company}',
  },
};
export async function getSettings(env, aid) {
  const r = await one(env, 'SELECT data FROM hr_settings WHERE account_id = ?', aid);
  const d = J(r && r.data, {});
  return { ...DEFAULTS, ...d, payroll: { ...DEFAULTS.payroll, ...(d.payroll || {}), tax: { ...DEFAULTS.payroll.tax, ...((d.payroll || {}).tax || {}) } },
    letters: { ...DEFAULTS.letters, ...(d.letters || {}) }, checkin: { ...DEFAULTS.checkin, ...(d.checkin || {}) }, facebook: { ...DEFAULTS.facebook, ...(d.facebook || {}) },
    team_leads: Object.fromEntries(Object.entries(d.team_leads || {}).map(([k, v]) => [k, (Array.isArray(v) ? v : [v]).map(Number).filter(Boolean)])), brand: { ...DEFAULTS.brand, ...(d.brand || {}) },
    roster: { ...DEFAULTS.roster, ...(d.roster || {}) }, recruit: { ...DEFAULTS.recruit, ...(d.recruit || {}) },
    leave_types: (d.leave_types || DEFAULTS.leave_types).map(t => ({ kind: 'normal', ...t })) };
}
// what the HR screen sees (secrets masked)
export const settingsOut = S => ({ ...S, hook_key: undefined, facebook: { page_id: S.facebook.page_id, token: S.facebook.token_enc ? '••••saved' : '' }, brand: { app_name: S.brand.app_name, color: S.brand.color, color2: S.brand.color2, has_logo: !!S.brand.logo, has_logo_light: !!S.brand.logo_light } });
export const appName = (a, S) => S.brand.app_name || a.company;
export async function fbToken(env, S) { if (!S.facebook.token_enc) return ''; try { return (await decryptJSON(env, S.facebook.token_enc)).t || ''; } catch (e) { return ''; } }
const cleanList = (v, n = 50, len = 120) => (Array.isArray(v) ? v : String(v || '').split('\n')).map(x => str(x, len)).filter(Boolean).slice(0, n);
const part = (x, keys) => ({ name: str(x.name, 60), type: x.type === 'percent' ? 'percent' : 'fixed', value: Math.max(0, num(x.value)) });
// internal values (not from the HR form)
export async function saveSettingsRaw(env, aid, patch) {
  const S = { ...(await getSettings(env, aid)), ...patch };
  await run(env, 'INSERT INTO hr_settings(account_id, data, updated_at) VALUES(?, ?, ?) ON CONFLICT(account_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at', aid, JSON.stringify(S), now());
  return S;
}
export async function saveSettings(env, aid, b) {
  const cur = await getSettings(env, aid), S = { ...cur };
  if ('timezone' in b) { try { new Intl.DateTimeFormat('en', { timeZone: b.timezone }); S.timezone = str(b.timezone, 60); } catch (e) { throw err('Unknown time zone. Example: Asia/Dhaka, Europe/London.'); } }
  if ('currency' in b) S.currency = str(b.currency, 3).toUpperCase() || 'BDT';
  if ('work_days' in b) S.work_days = [...new Set((b.work_days || []).map(Number).filter(n => n >= 0 && n <= 6))].sort();
  for (const k of ['office_start', 'office_end']) if (k in b) { if (!/^\d{2}:\d{2}$/.test(b[k])) throw err('Office hours look like 09:00.'); S[k] = b[k]; }
  for (const k of ['late_after_min', 'probation_months', 'notice_days', 'ai_shortlist']) if (k in b) S[k] = Math.max(0, Math.round(num(b[k], cur[k])));
  if ('departments' in b) S.departments = cleanList(b.departments, 40, 60);
  if ('onboarding' in b) S.onboarding = cleanList(b.onboarding);
  if ('offboarding' in b) S.offboarding = cleanList(b.offboarding);
  if ('holidays' in b) S.holidays = (b.holidays || []).filter(h => h && DATE.test(h.date)).map(h => ({ date: h.date, name: str(h.name, 80) || 'Holiday' })).sort((x, y) => x.date.localeCompare(y.date)).slice(0, 120);
  if ('leave_types' in b) {
    const seen = new Set();
    S.leave_types = (b.leave_types || []).map(t => ({ key: str(t.key || t.name, 30).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), name: str(t.name, 60), days: Math.max(0, num(t.days)), paid: t.paid !== false && t.paid !== 'false', carry: t.carry === true || t.carry === 'true',
      kind: ['alternate', 'roster'].includes(t.kind) ? t.kind : 'normal' }))
      .filter(t => t.key && t.name && !seen.has(t.key) && seen.add(t.key)).slice(0, 20);
    if (!S.leave_types.length) throw err('Keep at least one leave type.');
  }
  if (b.payroll) {
    const p = b.payroll, P = { ...cur.payroll };
    if ('pay_day' in p) P.pay_day = Math.min(28, Math.max(1, Math.round(num(p.pay_day, 1))));
    for (const k of ['auto_draft', 'absent_deduction', 'leave_encashment']) if (k in p) P[k] = p[k] === true || p[k] === 'true';
    for (const k of ['late_count', 'late_days']) if (k in p) P[k] = Math.max(0, num(p[k]));
    if ('late_mode' in p) P.late_mode = ['none', 'days', 'hours'].includes(p.late_mode) ? p.late_mode : 'days';
    if ('components' in p) P.components = (p.components || []).map(part).filter(x => x.name).slice(0, 20);
    if ('deductions' in p) P.deductions = (p.deductions || []).map(part).filter(x => x.name).slice(0, 20);
    if (p.tax) P.tax = { type: ['none', 'percent', 'slabs'].includes(p.tax.type) ? p.tax.type : 'none', value: Math.max(0, num(p.tax.value)),
      slabs: (p.tax.slabs || []).map(x => ({ upto: Math.max(0, num(x.upto)), rate: Math.max(0, num(x.rate)) })).slice(0, 12) };
    S.payroll = P;
  }
  if ('hr_email' in b) { if (b.hr_email && !EMAIL.test(str(b.hr_email))) throw err('HR email is not valid.'); S.hr_email = str(b.hr_email, 120); }
  for (const k of ['notify_candidates', 'celebrate']) if (k in b) S[k] = b[k] === true || b[k] === 'true';
  if ('webhook' in b) { if (b.webhook && !/^https:\/\//.test(b.webhook)) throw err('The webhook must start with https://'); S.webhook = str(b.webhook, 400); }
  if ('careers_intro' in b) S.careers_intro = str(b.careers_intro, 1000);
  if (b.letters) S.letters = { offer: str(b.letters.offer ?? cur.letters.offer, 5000), appointment: str(b.letters.appointment ?? cur.letters.appointment, 6000), experience: str(b.letters.experience ?? cur.letters.experience, 5000) };
  for (const k of ['notify_shortlist', 'auto_regret']) if (k in b) S[k] = b[k] === true || b[k] === 'true';
  if (b.checkin) {
    const c = b.checkin, P = { ...cur.checkin };
    if ('mode' in c) { P.mode = c.mode === 'app' ? 'app' : 'manual'; if (P.mode === 'app' && cur.checkin.mode !== 'app') P.since = todayIn(S.timezone); }
    for (const k of ['require_location', 'require_ip', 'allow_field', 'allow_branch', 'face', 'manual']) if (k in c) P[k] = c[k] === true || c[k] === 'true';
    if ('offices' in c) P.offices = (c.offices || []).map(o => ({ name: str(o.name, 60), address: str(o.address, 200), lat: num(o.lat, NaN), lng: num(o.lng, NaN), radius: Math.min(5000, Math.max(10, Math.round(num(o.radius, 30)))) }))
      .filter(o => o.name || Number.isFinite(o.lat)).map(o => { if (!Number.isFinite(o.lat) || !Number.isFinite(o.lng) || Math.abs(o.lat) > 90 || Math.abs(o.lng) > 180) throw err(`Add the map location of ${o.name || 'each office'} (use “Use my current location” while you are in the office).`); return { ...o, name: o.name || 'Office' }; }).slice(0, 30);
    if ('ips' in c) P.ips = cleanList(c.ips, 40, 60).map(x => { if (!ipRule(x)) throw err(`“${x}” is not an IP address. Example: 103.12.34.56 or 103.12.34.0/24`); return x; });
    if (P.require_location && !P.offices.length && P.mode === 'app') throw err('Add at least one branch with its location (Branches page), or turn off the location check.');
    if (P.require_ip && !P.ips.length && P.mode === 'app') throw err('Add your office internet IP, or turn off the IP check.');
    S.checkin = P;
  }
  if (b.team_leads && typeof b.team_leads === 'object') S.team_leads = Object.fromEntries(Object.entries({ ...cur.team_leads, ...b.team_leads }).map(([k, v]) => [str(k, 60), [...new Set((Array.isArray(v) ? v : [v]).map(Number).filter(Boolean))].slice(0, 3)]).filter(([k, v]) => k && v.length).slice(0, 60));
  if (Array.isArray(b.levels)) { S.levels = cleanList(b.levels, 30, 60); if (!S.levels.length) throw err('Keep at least one designation level.'); }
  if (b.org && typeof b.org === 'object') {
    const o = b.org, O = { ...cur.org };
    if (Array.isArray(o.roles)) O.roles = o.roles.map(x => ({ title: str(x.title, 40), emp: Number(x.emp) || null })).filter(x => x.title).slice(0, 15);
    if (o.depts && typeof o.depts === 'object') O.depts = Object.fromEntries(Object.entries(o.depts).map(([k, v]) => [str(k, 60), { head: Number(v && v.head) || null, under: str(v && v.under, 40) }]).filter(([k]) => k).slice(0, 60));
    S.org = O;
  }
  if (Array.isArray(b.devices)) S.devices = b.devices.map(x => ({ sn: str(x.sn, 40).replace(/[^A-Za-z0-9_-]/g, ''), name: str(x.name, 60), branch: str(x.branch, 60) })).filter(x => x.sn).slice(0, 30);
  if ('prorate_first_year' in b) S.prorate_first_year = b.prorate_first_year === true || b.prorate_first_year === 'true';
  if ('payslips_in_app' in b) S.payslips_in_app = b.payslips_in_app === true || b.payslips_in_app === 'true';
  if ('employee_self_edit' in b) S.employee_self_edit = b.employee_self_edit === true || b.employee_self_edit === 'true';
  if ('payroll_recipients' in b) S.payroll_recipients = cleanList(b.payroll_recipients, 15, 120).map(x => { const [nm, em] = x.includes('<') ? [x.split('<')[0].trim(), x.split('<')[1].replace('>', '').trim()] : ['', x]; if (!EMAIL.test(em)) throw err(`“${x}” is not an email.`); return nm ? `${nm} <${em.toLowerCase()}>` : em.toLowerCase(); });
  if (b.roster) {
    const r = b.roster, P = { ...cur.roster };
    if ('on' in r) P.on = r.on === true || r.on === 'true';
    if ('teams' in r) P.teams = cleanList(r.teams, 60, 60);
    if ('streak' in r) P.streak = Math.min(31, Math.max(3, Math.round(num(r.streak, 10))));
    if ('days' in r) P.days = Math.min(5, Math.max(0.5, Math.round(num(r.days, 1) * 2) / 2));
    S.roster = P;
  }
  if (b.recruit) {
    const r = b.recruit, P = { ...cur.recruit };
    for (const k of ['auto_route', 'auto_interview', 'day_end_report']) if (k in r) P[k] = r[k] === true || r[k] === 'true';
    if ('rounds' in r) P.rounds = Math.min(4, Math.max(1, Math.round(num(r.rounds, 2))));
    if ('slot_days' in r) P.slot_days = (r.slot_days || []).map(Number).filter(n => n >= 0 && n <= 6);
    if ('slot_times' in r) P.slot_times = cleanList(r.slot_times, 12, 5).filter(t => /^\d{2}:\d{2}$/.test(t)).sort();
    if ('slot_minutes' in r) P.slot_minutes = Math.min(240, Math.max(15, Math.round(num(r.slot_minutes, 45))));
    if ('mode' in r) P.mode = str(r.mode, 40) || 'In person';
    if ('where' in r) P.where = str(r.where, 300);
    if ('materials' in r) P.materials = cleanList(r.materials, 30, 120);
    if ('accounts_email' in r) { const em = str(r.accounts_email, 120).toLowerCase(); if (em && !EMAIL.test(em)) throw err('The accounts email is not valid.'); P.accounts_email = em; }
    if (P.auto_interview && (!P.slot_days.length || !P.slot_times.length)) throw err('Add interview days and times for automatic scheduling.');
    S.recruit = P;
  }
  if ('departments' in b) S.team_leads = Object.fromEntries(Object.entries(S.team_leads || cur.team_leads).filter(([k]) => S.departments.includes(k)));
  if (b.brand) {
    const B = { ...cur.brand };
    if ('app_name' in b.brand) B.app_name = str(b.brand.app_name, 60);
    if ('color' in b.brand) { const c = str(b.brand.color, 7); if (c && !/^#[0-9a-fA-F]{6}$/.test(c)) throw err('The brand colour looks like #5b2be0.'); B.color = c || DEFAULTS.brand.color; }
    if ('color2' in b.brand) { const c = str(b.brand.color2, 7); if (c && !/^#[0-9a-fA-F]{6}$/.test(c)) throw err('The second colour looks like #ff7a00.'); B.color2 = c || DEFAULTS.brand.color2; }
    // two logo versions: one for light backgrounds, one (white) for dark backgrounds; the panel makes both from one upload
    for (const k of ['logo', 'logo_light']) if (k in b.brand) {
      const l = String(b.brand[k] || '');
      if (l && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(l)) throw err('Upload the logo as PNG, JPG or WebP.');
      if (l.length > 280000) throw err('The logo is too large. Use an image under 200 KB (a square 512×512 PNG works best).');
      B[k] = l;
    }
    S.brand = B;
  }
  if (b.facebook) {
    const f = b.facebook;
    S.facebook = { page_id: str(f.page_id ?? cur.facebook.page_id, 40).replace(/\D/g, ''), token_enc: cur.facebook.token_enc };
    if (f.token === '') S.facebook.token_enc = '';
    else if (f.token && !String(f.token).startsWith('••••')) S.facebook.token_enc = await encryptJSON(env, { t: str(f.token, 600) });
  }
  await run(env, 'INSERT INTO hr_settings(account_id, data, updated_at) VALUES(?, ?, ?) ON CONFLICT(account_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at', aid, JSON.stringify(S), now());
  return S;
}
export const isHoliday = (S, d) => (S.holidays.find(h => h.date === d) || {}).name || '';
export const isWorkday = (S, d) => S.work_days.includes(weekday(d)) && !isHoliday(S, d);
export const workingDays = (S, a, b) => range(a, b).filter(d => isWorkday(S, d));

// ---------------------------------------------------------------- log + events
export async function hrLog(env, aid, actor, text) {
  await run(env, 'INSERT INTO hr_log(account_id, actor, text, at) VALUES(?,?,?,?)', aid, str(actor, 80) || 'System', str(text, 300), now());
}
// Every important change is also sent to the company's own n8n (optional), for WhatsApp alerts and anything else.
export async function emit(env, a, S, event, data) {
  if (!S.webhook) return;
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 5000);
    await fetch(S.webhook, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event, company: a.company, client_id: a.client_id, at: new Date().toISOString(), data }) });
    clearTimeout(t);
  } catch (e) { /* the company's webhook is optional */ }
}

// ---------------------------------------------------------------- employees
const ACTIVE = ['probation', 'active', 'notice'];
export const STATUSES = ['probation', 'active', 'notice', 'exited'];
export function empOut(e, { full = true } = {}) {
  if (!e) return null;
  const o = { id: e.id, code: e.code, name: e.name, email: e.email, phone: e.phone, dept: e.dept, designation: e.designation, manager_id: e.manager_id, emp_type: e.emp_type,
    status: e.status, join_date: e.join_date, probation_end: e.probation_end, contract_end: e.contract_end, dob: e.dob, gender: e.gender, has_login: !!e.login_enabled,
    invited: !!e.invite_token && !e.login_enabled, last_login: e.last_login, photo: e.photo_id ? e.photo_id : null, blood_group: e.blood_group || '', linkedin: e.linkedin || '', self_edited: !!e.self_edited, branch: e.branch || '', level: e.level || '', device_id: e.device_id || '', face: e.face ? (e.face_status || 'pending') : '', face_photo: e.face_photo_id || null, consent_at: e.consent_at || 0 };
  if (full) Object.assign(o, { nid: e.nid || '', address: e.address, emergency: e.emergency, bank: J(e.bank, {}), salary: J(e.salary, {}), exit: J(e.exit, {}), applicant_id: e.applicant_id, created_at: e.created_at });
  return o;
}
export const listEmployees = (env, aid) => all(env, "SELECT * FROM hr_employees WHERE account_id = ? ORDER BY CASE status WHEN 'exited' THEN 1 ELSE 0 END, name", aid);
export const getEmp = (env, aid, id) => one(env, 'SELECT * FROM hr_employees WHERE id = ? AND account_id = ?', Number(id), aid);
export const activeEmployees = async (env, aid) => (await listEmployees(env, aid)).filter(e => ACTIVE.includes(e.status));
export async function saveEmployee(env, a, S, b, id, { limit = 0 } = {}) {
  const cur = id ? await getEmp(env, a.id, id) : null;
  if (id && !cur) throw err('Employee not found', 404);
  const name = str(b.name ?? (cur && cur.name), 100);
  if (!name) throw err('Add the employee’s name.');
  const email = str(b.email ?? (cur && cur.email), 120).toLowerCase();
  if (email && !EMAIL.test(email)) throw err('The email is not valid.');
  if (email) {
    const dup = await one(env, "SELECT id FROM hr_employees WHERE account_id = ? AND email = ? AND id != ? AND status != 'exited'", a.id, email, cur ? cur.id : 0);
    if (dup) throw err('Another employee already uses this email.');
  }
  const join = str(b.join_date ?? (cur && cur.join_date), 10) || todayIn(S.timezone);
  if (!DATE.test(join)) throw err('Joining date looks like 2026-01-31.');
  for (const k of ['probation_end', 'contract_end', 'dob']) if (b[k] && !DATE.test(b[k])) throw err('Dates look like 2026-01-31.');
  const mgr = b.manager_id === '' || b.manager_id == null ? (b.manager_id === '' ? null : cur ? cur.manager_id : null) : Number(b.manager_id);
  if (mgr && (mgr === (cur && cur.id) || !(await getEmp(env, a.id, mgr)))) throw err('Choose a different manager.');
  const salary = b.salary ? { basic: Math.max(0, num(b.salary.basic)), extra: (b.salary.extra || []).map(x => ({ name: str(x.name, 60), amount: Math.max(0, num(x.amount)) })).filter(x => x.name).slice(0, 10) } : J(cur && cur.salary, { basic: 0, extra: [] });
  const bank = b.bank ? { method: str(b.bank.method, 30), bank: str(b.bank.bank, 80), branch: str(b.bank.branch, 80), account_name: str(b.bank.account_name, 100), account_no: str(b.bank.account_no, 40), mobile: str(b.bank.mobile, 20) } : J(cur && cur.bank, {});
  const v = {
    name, email, phone: str(b.phone ?? (cur && cur.phone), 30), dept: str(b.dept ?? (cur && cur.dept), 60), designation: str(b.designation ?? (cur && cur.designation), 80),
    manager_id: mgr || null, emp_type: ['full-time', 'part-time', 'contract', 'intern'].includes(b.emp_type) ? b.emp_type : (cur ? cur.emp_type : 'full-time'),
    join_date: join, probation_end: str(b.probation_end ?? (cur && cur.probation_end), 10), contract_end: str(b.contract_end ?? (cur && cur.contract_end), 10),
    dob: str(b.dob ?? (cur && cur.dob), 10), gender: str(b.gender ?? (cur && cur.gender), 20), address: str(b.address ?? (cur && cur.address), 300), emergency: str(b.emergency ?? (cur && cur.emergency), 200),
    bank: JSON.stringify(bank), salary: JSON.stringify(salary),
    blood_group: BLOOD.includes(b.blood_group) ? b.blood_group : (b.blood_group === '' ? '' : (cur && cur.blood_group) || ''), nid: str(b.nid ?? (cur && cur.nid), 30).replace(/[^0-9A-Za-z]/g, ''),
    linkedin: cleanUrl(b.linkedin ?? (cur && cur.linkedin)),
    branch: str(b.branch ?? (cur && cur.branch), 60),
    level: str(b.level ?? (cur && cur.level), 60),
    device_id: str(b.device_id ?? (cur && cur.device_id), 20).replace(/[^A-Za-z0-9]/g, ''),
  };
  if (v.device_id) { const d = await one(env, "SELECT name FROM hr_employees WHERE account_id = ? AND device_id = ? AND id != ? AND status != 'exited'", a.id, v.device_id, cur ? cur.id : 0); if (d) throw err(`Device ID ${v.device_id} is already used by ${d.name}.`); }
  if (v.branch && !S.checkin.offices.some(o => o.name === v.branch)) throw err('Choose a branch from the list (add branches on the Branches page).');
  if (cur) {
    let status = cur.status;
    if (b.status && STATUSES.includes(b.status) && b.status !== 'exited' && cur.status !== 'exited') status = b.status;
    await run(env, `UPDATE hr_employees SET name=?, email=?, phone=?, dept=?, designation=?, manager_id=?, emp_type=?, join_date=?, probation_end=?, contract_end=?, dob=?, gender=?, address=?, emergency=?, bank=?, salary=?, status=?, blood_group=?, nid=?, linkedin=?, branch=?, level=?, device_id=?, updated_at=? WHERE id=?`,
      v.name, v.email, v.phone, v.dept, v.designation, v.manager_id, v.emp_type, v.join_date, v.probation_end, v.contract_end, v.dob, v.gender, v.address, v.emergency, v.bank, v.salary, status, v.blood_group, v.nid, v.linkedin, v.branch, v.level, v.device_id, now(), cur.id);
    return getEmp(env, a.id, cur.id);
  }
  if (limit > 0 && (await activeEmployees(env, a.id)).length >= limit) throw err(`Your plan covers ${limit} employees. Upgrade the plan on the Subscription tab to add more.`);
  if (!v.probation_end && S.probation_months > 0) v.probation_end = addMonths(join, S.probation_months);
  const n = (await one(env, 'SELECT COUNT(*) AS n FROM hr_employees WHERE account_id = ?', a.id)).n + 1;
  const code = str(b.code, 20) || 'E' + String(n).padStart(3, '0');
  const status = S.probation_months > 0 && b.status !== 'active' ? 'probation' : 'active';
  const r = await run(env, `INSERT INTO hr_employees(account_id, code, name, email, phone, dept, designation, manager_id, emp_type, status, join_date, probation_end, contract_end, dob, gender, address, emergency, bank, salary, applicant_id, created_at, updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, a.id, code, v.name, v.email, v.phone, v.dept, v.designation, v.manager_id, v.emp_type, status, v.join_date, v.probation_end,
    v.contract_end, v.dob, v.gender, v.address, v.emergency, v.bank, v.salary, b.applicant_id || null, now(), now());
  await run(env, 'UPDATE hr_employees SET blood_group = ?, nid = ?, linkedin = ?, branch = ?, level = ?, device_id = ? WHERE id = ?', v.blood_group, v.nid, v.linkedin, v.branch, v.level, v.device_id, r.meta.last_row_id);
  const e = await getEmp(env, a.id, r.meta.last_row_id);
  if (diffDays(e.join_date, todayIn(S.timezone)) <= 30) await addTasks(env, a.id, e, 'onboarding', S.onboarding, e.join_date);
  return e;
}
export async function addTasks(env, aid, e, kind, titles, due) {
  for (const t of titles) await run(env, 'INSERT INTO hr_tasks(account_id, employee_id, kind, title, owner, due, created_at) VALUES(?,?,?,?,?,?,?)', aid, e.id, kind, t,
    /accept company policies|read and accept/i.test(t) ? 'employee' : 'hr', due || '', now());
}
export async function startExit(env, a, S, id, b) {
  const e = await getEmp(env, a.id, id);
  if (!e) throw err('Employee not found', 404);
  if (e.status === 'exited') throw err('This employee has already left.');
  const type = ['resignation', 'termination', 'contract end', 'retirement', 'other'].includes(b.type) ? b.type : 'resignation';
  const notice = DATE.test(b.notice_date || '') ? b.notice_date : todayIn(S.timezone);
  const last = DATE.test(b.last_day || '') ? b.last_day : addDays(notice, S.notice_days);
  if (last < notice) throw err('The last working day is before the notice date.');
  const exit = { type, notice_date: notice, last_day: last, reason: str(b.reason, 1000), rehire: b.rehire !== false && b.rehire !== 'false' };
  await run(env, "UPDATE hr_employees SET status = 'notice', exit = ?, updated_at = ? WHERE id = ?", JSON.stringify(exit), now(), e.id);
  const open = await one(env, "SELECT id FROM hr_tasks WHERE employee_id = ? AND kind = 'offboarding'", e.id);
  if (!open) await addTasks(env, a.id, e, 'offboarding', S.offboarding, last);
  return getEmp(env, a.id, e.id);
}
export async function finishExit(env, a, e) {
  await run(env, "UPDATE hr_employees SET status = 'exited', login_enabled = 0, invite_token = '', updated_at = ? WHERE id = ?", now(), e.id);
}

// ---------------------------------------------------------------- attendance (HR enters it; leave, holidays and weekends fill in by themselves)
export const ATT = { P: 'Present', L: 'Late', H: 'Half day', A: 'Absent' };
const employedOn = (e, d) => { if (!e.join_date || e.join_date > d) return false; const last = J(e.exit, {}).last_day; if (last && last < d) return false; return !(e.status === 'exited' && !last); };
export async function approvedLeaves(env, aid, from, to, empId) {
  return all(env, `SELECT * FROM hr_leaves WHERE account_id = ? AND status = 'approved' AND start_date <= ? AND end_date >= ? ${empId ? 'AND employee_id = ?' : ''}`, aid, to, from, ...(empId ? [empId] : []));
}
// What a day was for one employee: entered status, leave, holiday, weekend, or '' (not entered = counted as present).
const hmMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
export function dayStatus(S, e, d, rec, leaves) {
  if (!employedOn(e, d)) return { code: '-', label: 'Not employed' };
  const lv = leaves.find(l => l.employee_id === e.id && l.start_date <= d && l.end_date >= d && isWorkday(S, d));
  if (lv) { const t = S.leave_types.find(x => x.key === lv.type); return { code: 'LV', label: (t ? t.name : 'Leave') + (lv.half ? ' (half)' : ''), paid: t ? t.paid : true, half: !!lv.half, type: lv.type }; }
  const h = isHoliday(S, d), we = !h && !S.work_days.includes(weekday(d));
  // worked on a holiday/weekend: keep the day type (counts, alternate leave) but show the check-in
  if ((h || we) && !(rec && rec.in_time)) return h ? { code: 'HO', label: h } : { code: 'WE', label: 'Weekend' };
  if (rec) return { code: h ? 'HO' : we ? 'WE' : rec.status, label: h ? h + ' · worked' : we ? 'Weekend · worked' : ATT[rec.status] || rec.status, in_time: rec.in_time, out_time: rec.out_time, note: rec.note,
    source: rec.source || '', kind: rec.kind || '', place: rec.place || '', geo: J(rec.geo, {}), method: rec.method || '', selfie_id: rec.selfie_id || null, face_score: rec.face_score ?? null,
    reason: rec.reason || '', approval: rec.approval || '', approved_by: rec.approved_by || '', pending: rec.approval === 'pending', ...(rec.approval === 'pending' ? { label: 'Manual · waiting approval' } : {}),
    out_method: rec.out_method || '', out_reason: rec.out_reason || '', out_approval: rec.out_approval || '', late_req: rec.late_req || '', late_reason: rec.late_reason || '',
    late_min: rec.status === 'L' && rec.in_time ? Math.max(0, hmMin(rec.in_time) - hmMin(S.office_start)) : 0,
    early: !!(rec.out_time && rec.out_time < S.office_end && !h && !we), early_min: rec.out_time && rec.out_time < S.office_end ? hmMin(S.office_end) - hmMin(rec.out_time) : 0 };
  const C0 = S.checkin;
  // app check-in: a past work day without a check-in is absent (nothing is counted as present by itself)
  if (C0.mode === 'app' && (!C0.since || d >= C0.since) && d < todayIn(S.timezone)) return { code: 'A', label: 'No check-in', auto: true };
  return { code: '', label: C0.mode === 'app' ? 'Not checked in' : 'Not marked' };
}
export async function attendanceDay(env, aid, S, d) {
  if (!DATE.test(d)) throw err('Choose a date.');
  const emps = (await listEmployees(env, aid)).filter(e => employedOn(e, d));
  const recs = await all(env, 'SELECT * FROM hr_attendance WHERE account_id = ? AND date = ?', aid, d);
  const leaves = await approvedLeaves(env, aid, d, d);
  return { date: d, workday: isWorkday(S, d), holiday: isHoliday(S, d), weekend: !S.work_days.includes(weekday(d)),
    rows: emps.map(e => ({ employee: empOut(e, { full: false }), ...dayStatus(S, e, d, recs.find(r => r.employee_id === e.id), leaves) })) };
}
export async function saveAttendance(env, aid, d, rows) {
  if (!DATE.test(d)) throw err('Choose a date.');
  let n = 0;
  for (const r of (rows || []).slice(0, 2000)) {
    const e = await getEmp(env, aid, r.employee_id);
    if (!e) continue;
    if (!r.status) { await run(env, 'DELETE FROM hr_attendance WHERE employee_id = ? AND date = ?', e.id, d); continue; }
    if (!ATT[r.status]) throw err('Unknown attendance status.');
    const t = x => /^\d{2}:\d{2}$/.test(x || '') ? x : '';
    await run(env, `INSERT INTO hr_attendance(account_id, employee_id, date, status, in_time, out_time, note, updated_at) VALUES(?,?,?,?,?,?,?,?)
      ON CONFLICT(employee_id, date) DO UPDATE SET status = excluded.status, in_time = excluded.in_time, out_time = excluded.out_time, note = excluded.note, updated_at = excluded.updated_at`,
      aid, e.id, d, r.status, t(r.in_time), t(r.out_time), str(r.note, 200), now());
    n++;
  }
  return n;
}
// ---------------------------------------------------------------- check-in from the employee app
// IP rules: exact (103.12.34.56), IPv4 range (103.12.34.0/24) or IPv6 prefix (2401:db00:: style, matched by start).
function ipRule(x) {
  if (/^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/.test(x)) return { v: 4, x };
  if (/^[0-9a-f:]+(\/\d{1,3})?$/i.test(x) && x.includes(':')) return { v: 6, x };
  return null;
}
const ip4 = s => s.split('.').reduce((n, p) => n * 256 + (+p), 0);
export function ipAllowed(list, ip) {
  ip = String(ip || '').trim();
  if (!ip) return false;
  return list.some(rule => {
    if (rule.includes('.') && /^(\d{1,3}\.){3}\d{1,3}$/.test(ip)) {
      const [base, bits] = rule.split('/'); const b = bits == null ? 32 : +bits;
      if (b === 0) return true;
      const mask = b >= 32 ? 0xffffffff : (0xffffffff << (32 - b)) >>> 0;
      return ((ip4(ip) & mask) >>> 0) === ((ip4(base) & mask) >>> 0);
    }
    if (rule.includes(':') && ip.includes(':')) { const base = rule.split('/')[0].toLowerCase().replace(/:+$/, ''); return ip.toLowerCase() === rule.toLowerCase() || ip.toLowerCase().startsWith(base + ':'); }
    return false;
  });
}
export function metres(a, b) {
  const R = 6371000, r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
const nowHM = tz => new Intl.DateTimeFormat('en-GB', { timeZone: tz || 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
const addMin = (hm, m) => { const t = +hm.slice(0, 2) * 60 + +hm.slice(3, 5) + m; return String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
// Is this phone inside an office? Checks only what the company turned on.
// An employee with a branch is checked against that branch only; without one, against the nearest office.
export function officesFor(S, e) {
  const all0 = S.checkin.offices, mine = e && e.branch ? all0.filter(o => o.name === e.branch) : [];
  return mine.length ? mine : all0;
}
export function officeCheck(S, pos, ip, e) {
  const c = S.checkin, out = { ok: true, ip_ok: null, office: null, distance: null, reasons: [] }, list = officesFor(S, e);
  if (c.require_ip) { out.ip_ok = ipAllowed(c.ips, ip); if (!out.ip_ok) { out.ok = false; out.reasons.push('You are not on the office internet (Wi-Fi). Connect to the office Wi-Fi and try again.'); } }
  const near = pos && Number.isFinite(pos.lat) && Number.isFinite(pos.lng) ? list.map(o => ({ o, d: metres(pos, o) })).sort((x, y) => x.d - y.d)[0] : null;
  if (near) { out.office = near.o.name; out.distance = near.d; }
  if (c.require_location) {
    if (!pos || !Number.isFinite(pos.lat) || !Number.isFinite(pos.lng)) { out.ok = false; out.reasons.push('Your location is needed. Allow location for this app and try again.'); }
    else {
      // phone GPS is never exact: allow for its reported accuracy, but never more than the radius itself (min 20 m)
      const acc = Math.min(Math.max(0, num(pos.acc, 0)), near ? Math.max(20, near.o.radius) : 20);
      if (!near || near.d - acc > near.o.radius) { out.ok = false; out.reasons.push(near ? `You are about ${near.d >= 1000 ? (near.d / 1000).toFixed(1) + ' km' : near.d + ' m'} from ${near.o.name}. Attendance works only within ${near.o.radius} m of the office.` : 'No office location is set up yet. Ask HR.'); }
    }
  }
  return out;
}
// ---------------------------------------------------------------- branches (kept in settings.checkin.offices; employees point to a branch by name)
export async function branches(env, aid, S) {
  const emps = (await all(env, "SELECT id, name, code, dept, designation, branch, photo_id, status FROM hr_employees WHERE account_id = ? AND status != 'exited' ORDER BY name", aid));
  return {
    branches: S.checkin.offices.map(o => ({ ...o, address: o.address || '', people: emps.filter(e => e.branch === o.name).map(e => ({ id: e.id, name: e.name, code: e.code, dept: e.dept, designation: e.designation, photo: e.photo_id || null })) })),
    unassigned: emps.filter(e => !e.branch || !S.checkin.offices.some(o => o.name === e.branch)).map(e => ({ id: e.id, name: e.name, code: e.code, dept: e.dept, designation: e.designation })),
  };
}
export async function saveBranch(env, aid, S, oldName, b) {
  const name = str(b.name, 60), lat = num(b.lat, NaN), lng = num(b.lng, NaN);
  if (!name) throw err('Write the branch name.');
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) throw err('Set the branch location: “Use my current location” inside the branch, paste a Google Maps link, or type latitude and longitude.');
  const list = S.checkin.offices.slice(), i = oldName == null ? -1 : list.findIndex(o => o.name === oldName);
  if (oldName != null && i < 0) throw err('Branch not found', 404);
  if (list.some((o, j) => j !== i && o.name.toLowerCase() === name.toLowerCase())) throw err(`There is already a branch called ${name}.`);
  if (i < 0 && list.length >= 30) throw err('You can add up to 30 branches.');
  const o = { name, address: str(b.address, 200), lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6, radius: Math.min(5000, Math.max(10, Math.round(num(b.radius, 30)))) };
  if (i < 0) list.push(o); else list[i] = o;
  await saveSettingsRaw(env, aid, { checkin: { ...S.checkin, offices: list } });
  if (i >= 0 && oldName !== name) await run(env, 'UPDATE hr_employees SET branch = ? WHERE account_id = ? AND branch = ?', name, aid, oldName);
  return o;
}
export async function deleteBranch(env, aid, S, name) {
  const list = S.checkin.offices.filter(o => o.name !== name);
  if (list.length === S.checkin.offices.length) throw err('Branch not found', 404);
  if (!list.length && S.checkin.mode === 'app' && S.checkin.require_location) throw err('This is the last branch. Add another branch first, or turn off the location check in Settings.');
  await saveSettingsRaw(env, aid, { checkin: { ...S.checkin, offices: list } });
  await run(env, "UPDATE hr_employees SET branch = '' WHERE account_id = ? AND branch = ?", aid, name);
}
export async function assignBranch(env, aid, S, name, ids, remove) {
  if (!remove && !S.checkin.offices.some(o => o.name === name)) throw err('Branch not found', 404);
  ids = [...new Set((ids || []).map(Number).filter(Boolean))].slice(0, 500);
  if (!ids.length) throw err('Choose at least one employee.');
  const q = ids.map(() => '?').join(',');
  if (remove) await run(env, `UPDATE hr_employees SET branch = '' WHERE account_id = ? AND branch = ? AND id IN (${q})`, aid, name, ...ids);
  else await run(env, `UPDATE hr_employees SET branch = ? WHERE account_id = ? AND id IN (${q})`, name, aid, ...ids);
  return ids.length;
}
// Face match: the phone turns the selfie into 128 numbers; the server compares them with the saved face.
export const FACE_MATCH = 0.5;
export function faceVector(x) {
  if (!Array.isArray(x) || x.length !== 128 || !x.every(n => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 2)) return null;
  return x.map(n => Math.round(n * 1e5) / 1e5);
}
export const faceDistance = (a, b) => Math.sqrt(a.reduce((t, v, i) => t + (v - b[i]) ** 2, 0));
// Saved face = a few photos from setup (t) + a few recent matched check-ins (r), so a beard, glasses, hijab or a tired face still match.
export function faceTemplates(e) {
  const x = J(e.face, null);
  if (!x) return { t: [], r: [] };
  if (Array.isArray(x)) return { t: typeof x[0] === 'number' ? [x] : x, r: [] };
  return { t: Array.isArray(x.t) ? x.t : [], r: Array.isArray(x.r) ? x.r : [] };
}
export async function matchFace(env, e, v) {
  const T = faceTemplates(e), all0 = [...T.t, ...T.r];
  if (!all0.length) return { ok: false, score: null };
  const score = Math.round(Math.min(...all0.map(t => faceDistance(t, v))) * 1000) / 1000;
  if (score > FACE_MATCH) return { ok: false, score };
  // a clear match that still differs a bit from what we have: remember it (keep the last 5)
  if (score <= 0.42 && score > 0.18 && e.face_status === 'ok') { T.r = [...T.r, v].slice(-5); await run(env, 'UPDATE hr_employees SET face = ? WHERE id = ?', JSON.stringify(T), e.id); }
  return { ok: true, score };
}
function selfieOf(b) {
  const f = b.selfie;
  if (!f || !f.data || !/^image\/(jpeg|webp|png)$/.test(f.type || '')) return null;
  if (String(f.data).length * 3 / 4 > 150000) throw err('The photo is too large. Please try again.');
  return f;
}
async function saveSelfie(env, aid, e, f, name) {
  const r = await run(env, 'INSERT INTO hr_files(account_id, owner_type, owner_id, kind, name, type, size, data, expires_on, created_at) VALUES(?,?,?,?,?,?,?,?,?,?)',
    aid, 'employee', e.id, 'selfie', name, f.type, Math.round(String(f.data).length * 3 / 4), f.data, '', now());
  return r.meta.last_row_id;
}
// The employee saves their face once (from the app). HR sees the photo and can approve or reset it.
export async function enrollFace(env, a, e, b) {
  if (e.face && e.face_status === 'ok') throw err('Your face is already set up. Ask HR to reset it if you need to change it.');
  const list = (Array.isArray(b.descriptors) ? b.descriptors : [b.descriptor]).map(faceVector).filter(Boolean).slice(0, 5);
  if (!list.length) throw err('We could not read your face. Look straight at the camera in good light and try again.');
  // the photos must be of one person
  for (let i = 1; i < list.length; i++) if (faceDistance(list[0], list[i]) > 0.6) throw err('The photos did not look like the same person. Please try again.');
  const f = selfieOf(b);
  if (!f) throw err('Take a photo of your face.');
  if (e.face_photo_id) await run(env, "DELETE FROM hr_files WHERE id = ? AND kind = 'face'", e.face_photo_id);
  const r = await run(env, 'INSERT INTO hr_files(account_id, owner_type, owner_id, kind, name, type, size, data, expires_on, created_at) VALUES(?,?,?,?,?,?,?,?,?,?)',
    a.id, 'employee', e.id, 'face', 'face.jpg', f.type, Math.round(String(f.data).length * 3 / 4), f.data, '', now());
  await run(env, "UPDATE hr_employees SET face = ?, face_photo_id = ?, face_status = 'pending', face_at = ? WHERE id = ?", JSON.stringify({ t: list, r: [] }), r.meta.last_row_id, now(), e.id);
}
export async function setFace(env, aid, e, approve) {
  if (approve) { if (!e.face) throw err('This employee has not set up a face yet.'); await run(env, "UPDATE hr_employees SET face_status = 'ok' WHERE id = ?", e.id); return; }
  if (e.face_photo_id) await run(env, "DELETE FROM hr_files WHERE id = ? AND kind = 'face'", e.face_photo_id);
  await run(env, "UPDATE hr_employees SET face = '', face_photo_id = NULL, face_status = '', face_at = 0 WHERE id = ?", e.id);
}
// HR or a team lead approves (counts as present/late) or declines (absent) a manual attendance.
export async function decideManual(env, aid, S, empId, date, approve, by, which = 'in') {
  if (which === 'out') {
    const r0 = await one(env, "SELECT * FROM hr_attendance WHERE account_id = ? AND employee_id = ? AND date = ? AND out_approval = 'pending'", aid, Number(empId), date);
    if (!r0) throw err('This manual check-out was already decided or not found.', 404);
    await run(env, 'UPDATE hr_attendance SET out_approval = ?, approved_by = ?, updated_at = ? WHERE employee_id = ? AND date = ?', approve ? 'approved' : 'rejected', str(by, 80), now(), r0.employee_id, r0.date);
    return r0;
  }
  const rec = await one(env, "SELECT * FROM hr_attendance WHERE account_id = ? AND employee_id = ? AND date = ? AND approval = 'pending'", aid, Number(empId), date);
  if (!rec) throw err('This manual attendance was already decided or not found.', 404);
  const late = rec.in_time && rec.in_time > addMin(S.office_start, S.late_after_min);
  await run(env, 'UPDATE hr_attendance SET approval = ?, status = ?, approved_by = ?, updated_at = ? WHERE employee_id = ? AND date = ?',
    approve ? 'approved' : 'rejected', approve ? (late ? 'L' : 'P') : 'A', str(by, 80), now(), rec.employee_id, date);
  return rec;
}
export async function pendingManual(env, aid, ids) {
  const rows = await all(env, `SELECT t.*, e.name, e.code, e.dept, e.branch FROM hr_attendance t JOIN hr_employees e ON e.id = t.employee_id WHERE t.account_id = ? AND (t.approval = 'pending' OR t.out_approval = 'pending' OR t.late_req = 'pending')${ids ? ` AND t.employee_id IN (${ids.map(() => '?').join(',') || 'NULL'})` : ''} ORDER BY t.date DESC LIMIT 300`, aid, ...(ids || []));
  const out = [];
  for (const r of rows) {
    const base = { employee_id: r.employee_id, name: r.name, code: r.code, dept: r.dept, branch: r.branch || '', date: r.date, place: r.place, kind: r.kind, geo: J(r.geo, {}) };
    if (r.approval === 'pending') out.push({ ...base, which: 'in', in_time: r.in_time, time: r.in_time, reason: r.reason });
    if (r.out_approval === 'pending') out.push({ ...base, which: 'out', in_time: r.in_time, time: r.out_time, reason: r.out_reason });
    if (r.late_req === 'pending') out.push({ ...base, which: 'late', in_time: r.in_time, time: r.in_time, reason: r.late_reason });
  }
  return out;
}
export async function checkinToday(env, S, e) {
  const today = todayIn(S.timezone);
  const rec = await one(env, 'SELECT * FROM hr_attendance WHERE employee_id = ? AND date = ?', e.id, today);
  return rec ? { ...rec, geo: J(rec.geo, {}) } : null;
}
const posOf = b => ({ lat: num(b.lat, NaN), lng: num(b.lng, NaN), acc: Math.round(num(b.acc, 0)) });
export async function checkIn(env, a, S, e, b, ip) {
  const c = S.checkin, today = todayIn(S.timezone), kind = ['office', 'field', 'branch'].includes(b.kind) ? b.kind : 'office';
  if (c.mode !== 'app') throw err('Your company records attendance in the HR office. You don’t need to check in here.');
  const cur = await checkinToday(env, S, e);
  if (cur && cur.in_time) throw err(`You already checked in today at ${cur.in_time}.`);
  const lv = (await approvedLeaves(env, a.id, today, today, e.id))[0];
  if (lv && !lv.half) throw err('You are on leave today.');
  const manual = b.method === 'manual', pos = posOf(b), note = str(b.note, 300), place = str(b.place, 60), reason = str(b.reason, 300);
  // 1. how: face (normal), manual (reason, waits for approval) or a plain tap when face is off
  let method = 'tap', score = null;
  if (manual) {
    if (!c.manual) throw err('Manual attendance is turned off. Use face attendance.');
    if (reason.length < 5) throw err('Write why you are giving manual attendance (for example: camera not working).');
    method = 'manual';
  } else if (kind !== 'office') {
    method = kind;   // field or branch visit: no face check (face only works inside the office)
  } else if (c.face) {
    if (!e.face) throw err('Set up your face first (one time), then give attendance.');
    const v = faceVector(b.face);
    if (!v) throw err('We could not see your face clearly. Look straight at the camera in good light and try again.');
    const m = await matchFace(env, e, v); score = m.score;
    if (!m.ok) throw err('Your face did not match. Try again in better light, or use Manual attendance.');
    method = 'face';
  }
  // 2. where: every attendance saves the location; office attendance must be inside the office
  if (!Number.isFinite(pos.lat)) throw err('Your location is needed for attendance. Turn on location (GPS) and allow it for this app.');
  let chk = officeCheck(S, pos, ip, e);
  if (method === 'face' && kind === 'office' && !chk.ok) throw err(chk.reasons.join(' ') + ' Outside the office, use Field visit or Manual.');
  if (kind === 'office') { if (!chk.ok) throw err(chk.reasons.join(' ')); }
  else {
    if (kind === 'field' && !c.allow_field) throw err('Field visit check-in is turned off. Ask HR.');
    if (kind === 'branch' && !c.allow_branch) throw err('Branch visit check-in is turned off. Ask HR.');
    if (!note) throw err(kind === 'field' ? 'Write where you are going and why (for example: Client meeting at ABC Ltd, Motijheel).' : 'Write which branch and the reason for the visit.');
  }
  const t = nowHM(S.timezone), late = isWorkday(S, today) && t > addMin(S.office_start, S.late_after_min);
  const geo = { in: { lat: pos.lat, lng: pos.lng, acc: pos.acc, ip: str(ip, 60), office: chk.office || null, distance: chk.distance ?? null, branch: e.branch || '', at: now() } };
  const status = late ? 'L' : 'P', placeName = kind === 'office' ? (chk.office || '') : place;
  await run(env, `INSERT INTO hr_attendance(account_id, employee_id, date, status, in_time, out_time, note, source, kind, place, geo, method, selfie_id, face_score, approval, reason, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(employee_id, date) DO UPDATE SET status = excluded.status, in_time = excluded.in_time, note = excluded.note, source = excluded.source, kind = excluded.kind, place = excluded.place, geo = excluded.geo,
      method = excluded.method, selfie_id = excluded.selfie_id, face_score = excluded.face_score, approval = excluded.approval, reason = excluded.reason, updated_at = excluded.updated_at`,
    a.id, e.id, today, status, t, '', note, 'app', kind, placeName, JSON.stringify(geo), method, null, score, manual ? 'pending' : '', reason, now());
  return { rec: await checkinToday(env, S, e), late, method, pending: manual };
}
// Check-out works like check-in: face (inside the office), field (anywhere, with a note) or manual (reason, waits for approval).
export async function checkOut(env, a, S, e, b, ip) {
  const c = S.checkin;
  if (c.mode !== 'app') throw err('Your company records attendance in the HR office.');
  const cur = await checkinToday(env, S, e);
  if (!cur || !cur.in_time) throw err('Check in first.');
  if (cur.out_time) throw err(`You already checked out at ${cur.out_time}.`);
  const pos = posOf(b), t = nowHM(S.timezone), note = str(b.note, 300), reason = str(b.reason, 300);
  const how = b.method === 'manual' ? 'manual' : b.method === 'field' ? 'field' : c.face ? 'face' : 'tap';
  if (!Number.isFinite(pos.lat)) throw err('Your location is needed. Turn on location (GPS) and allow it for this app.');
  const chk = officeCheck(S, pos, ip, e);
  let score = null;
  if (how === 'manual') { if (!c.manual) throw err('Manual attendance is turned off.'); if (reason.length < 5) throw err('Write why you are checking out manually.'); }
  else if (how === 'field') { if (!c.allow_field) throw err('Field visit is turned off. Ask HR.'); if (!note) throw err('Write where you are and why (for example: client meeting at ABC Ltd).'); }
  else if (how === 'face') {
    if (!e.face) throw err('Set up your face first.');
    const v = faceVector(b.face);
    if (!v) throw err('We could not see your face clearly. Try again in good light.');
    const m = await matchFace(env, e, v); score = m.score;
    if (!m.ok) throw err('Your face did not match. Try again in better light, or use Manual.');
    if (!chk.ok) throw err(chk.reasons.join(' ') + ' Outside the office, use Field visit or Manual.');
  }
  const geo = { ...cur.geo, out: { lat: pos.lat, lng: pos.lng, acc: pos.acc, ip: str(ip, 60), outside: !chk.ok, office: chk.office || null, distance: chk.distance ?? null, at: now(), score } };
  await run(env, `UPDATE hr_attendance SET out_time = ?, geo = ?, out_method = ?, out_reason = ?, out_approval = ?, note = CASE WHEN ? = '' THEN note ELSE TRIM(note || ' · ' || ?) END, updated_at = ? WHERE employee_id = ? AND date = ?`,
    t, JSON.stringify(geo), how, how === 'manual' ? reason : '', how === 'manual' ? 'pending' : '', note, note ? 'Out: ' + note : '', now(), e.id, cur.date);
  return { rec: await checkinToday(env, S, e), outside: !chk.ok, early: isWorkday(S, cur.date) && t < S.office_end, method: how, pending: how === 'manual' };
}
// Late request: the employee explains a late day; when approved the day is not counted as late.
export async function requestLate(env, aid, S, e, date, reason) {
  reason = str(reason, 300);
  if (!DATE.test(date || '')) throw err('Choose the date.');
  if (reason.length < 5) throw err('Write the reason (a few words).');
  const rec = await one(env, 'SELECT * FROM hr_attendance WHERE employee_id = ? AND date = ?', e.id, date);
  if (!rec || rec.status !== 'L') throw err('You were not late on that day.');
  if (rec.late_req === 'pending') throw err('You already asked for this day.');
  if (rec.late_req === 'approved') throw err('This late was already excused.');
  await run(env, "UPDATE hr_attendance SET late_req = 'pending', late_reason = ?, updated_at = ? WHERE employee_id = ? AND date = ?", reason, now(), rec.employee_id, rec.date);
  return rec;
}
export async function decideLate(env, aid, empId, date, approve, by) {
  const rec = await one(env, "SELECT * FROM hr_attendance WHERE account_id = ? AND employee_id = ? AND date = ? AND late_req = 'pending'", aid, Number(empId), date);
  if (!rec) throw err('This late request was already decided or not found.', 404);
  await run(env, 'UPDATE hr_attendance SET late_req = ?, status = ?, approved_by = ?, updated_at = ? WHERE employee_id = ? AND date = ?', approve ? 'approved' : 'rejected', approve ? 'P' : rec.status, str(by, 80), now(), rec.employee_id, rec.date);
  return rec;
}
// A punch from an attendance machine (or any system): first punch of the day = in, last = out.
export async function applyPunch(env, aid, S, e, date, time, device) {
  if (!DATE.test(date) || !/^\d{2}:\d{2}$/.test(time)) return false;
  const rec = await one(env, 'SELECT * FROM hr_attendance WHERE employee_id = ? AND date = ?', e.id, date);
  const late = isWorkday(S, date) && time > addMin(S.office_start, S.late_after_min);
  if (!rec) {
    await run(env, `INSERT INTO hr_attendance(account_id, employee_id, date, status, in_time, out_time, note, source, kind, place, geo, method, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      aid, e.id, date, late ? 'L' : 'P', time, '', '', 'device', 'office', str(device, 60), '{}', 'device', now());
    return true;
  }
  if (!rec.in_time || time < rec.in_time) {
    const out = rec.in_time && (!rec.out_time || rec.in_time > rec.out_time) ? rec.in_time : rec.out_time;
    await run(env, 'UPDATE hr_attendance SET in_time = ?, out_time = ?, status = ?, updated_at = ? WHERE employee_id = ? AND date = ?', time, out || '', rec.late_req === 'approved' ? 'P' : late ? 'L' : (rec.status === 'L' ? 'P' : rec.status || 'P'), now(), rec.employee_id, rec.date);
    return true;
  }
  if (time > rec.in_time && (!rec.out_time || time > rec.out_time)) {
    await run(env, "UPDATE hr_attendance SET out_time = ?, out_method = CASE WHEN out_method = '' THEN 'device' ELSE out_method END, updated_at = ? WHERE employee_id = ? AND date = ?", time, now(), rec.employee_id, rec.date);
    return true;
  }
  return false;
}

// Counts for one employee in one month (also used by payroll).
export function monthCounts(S, e, days, recs, leaves) {
  const c = { workdays: 0, employed_workdays: 0, present: 0, late: 0, late_min: 0, early: 0, half: 0, absent: 0, paid_leave: 0, unpaid_leave: 0, holidays: 0, unmarked: 0 };
  for (const d of days) {
    const st = dayStatus(S, e, d, recs.find(r => r.employee_id === e.id && r.date === d), leaves);
    if (isWorkday(S, d)) c.workdays++;
    if (st.code === '-') continue;
    if (st.code === 'HO') { c.holidays++; continue; }
    if (st.code === 'WE') continue;
    c.employed_workdays++;
    if (st.code === 'LV') { const k = st.half ? 0.5 : 1; if (st.paid) c.paid_leave += k; else c.unpaid_leave += k; if (st.half) c.present += 0.5; continue; }
    if (st.early) c.early++;
    if (st.code === 'A' || (st.pending && st.code !== 'WE' && st.code !== 'HO')) c.absent++;
    else if (st.code === 'H') { c.half++; c.present += 0.5; }
    else if (st.code === 'L') { c.late++; c.late_min += st.late_min || 0; c.present++; }
    else if (st.code === 'P') c.present++;
    else { c.unmarked++; if (S.checkin.mode !== 'app') c.present++; }
  }
  return c;
}
export async function attendanceMonth(env, aid, S, m, empId) {
  if (!MONTH.test(m)) throw err('Choose a month.');
  const days = monthDays(m), emps = (await listEmployees(env, aid)).filter(e => (!empId || e.id === Number(empId)) && days.some(d => employedOn(e, d)));
  const recs = await all(env, 'SELECT * FROM hr_attendance WHERE account_id = ? AND date BETWEEN ? AND ?', aid, days[0], days[days.length - 1]);
  const leaves = await approvedLeaves(env, aid, days[0], days[days.length - 1]);
  return { month: m, days, rows: emps.map(e => ({ employee: empOut(e, { full: false }), counts: monthCounts(S, e, days, recs, leaves),
    days: days.map(d => { const s = dayStatus(S, e, d, recs.find(r => r.employee_id === e.id && r.date === d), leaves); return { date: d, code: s.code, label: s.label, ...(s.pending ? { pending: true } : {}) }; }) })) };
}

// ---------------------------------------------------------------- leave
export function leaveDays(S, start, end, half) {
  const n = workingDays(S, start, end).length;
  return half ? Math.min(0.5, n * 0.5) : n;
}
export const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const cleanUrl = v => { const x = String(v || '').trim().slice(0, 200); if (!x) return ''; const u = /^https?:\/\//i.test(x) ? x : 'https://' + x; if (!/^https:\/\/([a-z0-9-]+\.)*linkedin\.com\//i.test(u)) throw err('The LinkedIn link looks like https://www.linkedin.com/in/your-name'); return u; };
// Alternate leave: one day for each weekend or holiday the person worked (half for a half day).
async function alternateEarned(env, S, e, year) {
  const rows = await all(env, "SELECT date, status FROM hr_attendance WHERE employee_id = ? AND substr(date,1,4) = ? AND status IN ('P','L','H')", e.id, year);
  const worked = rows.filter(r => !isWorkday(S, r.date));
  return { days: worked.reduce((x, r) => x + (r.status === 'H' ? 0.5 : 1), 0), detail: worked.map(r => r.date) };
}
// Roster leave: for each month this year, the month before had N work days in a row on time (after probation, in a team with roster leave on).
export function rosterOn(S, e) { return !!(S.roster.on && S.leave_types.some(t => t.kind === 'roster') && (!S.roster.teams.length || S.roster.teams.includes(e.dept))); }
export async function rosterEarned(env, aid, S, e, year) {
  if (!rosterOn(S, e)) return { days: 0, detail: [] };
  const today = todayIn(S.timezone), detail = [];
  const confirmed = e.status === 'active' || e.status === 'notice' ? (e.probation_end && e.probation_end < today ? e.probation_end : e.join_date) : null;
  if (!confirmed) return { days: 0, detail };
  // only months the company actually tracked attendance (no free leave for the time before it started using the system)
  const first = (await one(env, 'SELECT MIN(date) AS d FROM hr_attendance WHERE account_id = ?', aid) || {}).d;
  if (!first) return { days: 0, detail };
  for (let m = 1; m <= 12; m++) {
    const month = `${year}-${String(m).padStart(2, '0')}`;
    if (month > today.slice(0, 7)) break;
    const prev = new Date(Date.UTC(+year, m - 2, 1)).toISOString().slice(0, 7);
    if (prev + '-31' < confirmed || prev < e.join_date.slice(0, 7) || prev < first.slice(0, 7)) continue;
    const r = (await attendanceMonth(env, aid, S, prev, e.id)).rows[0];
    if (!r) continue;
    let run0 = 0, best = 0;
    for (const d of r.days) {
      if (['WE', 'HO', '-'].includes(d.code)) continue;              // weekends, holidays and days before joining don't break the run
      if (d.date < confirmed) { run0 = 0; continue; }                // only days after probation count
      if ((d.code === 'P' && !d.pending) || (d.code === '' && S.checkin.mode !== 'app' && d.date < today)) best = Math.max(best, ++run0); else run0 = 0;
    }
    if (best >= S.roster.streak) detail.push(prev);
  }
  return { days: detail.length * S.roster.days, detail };
}
export async function balances(env, aid, S, e, year) {
  year = year || todayIn(S.timezone).slice(0, 4);
  const rows = await all(env, "SELECT type, start_date, days, status FROM hr_leaves WHERE employee_id = ? AND status IN ('approved','pending') AND (substr(start_date,1,4) = ? OR substr(start_date,1,4) = ?)", e.id, year, String(+year - 1));
  const pro = (d, join) => S.prorate_first_year ? Math.round(d * (13 - Number(join.slice(5, 7))) / 12 * 2) / 2 : d;
  const out = [];
  for (const t of S.leave_types) {
    const used = rows.filter(r => r.type === t.key && r.status === 'approved' && r.start_date.startsWith(year)).reduce((x, r) => x + r.days, 0);
    const pending = rows.filter(r => r.type === t.key && r.status === 'pending' && r.start_date.startsWith(year)).reduce((x, r) => x + r.days, 0);
    if (t.kind === 'alternate' || t.kind === 'roster') {
      // earned, not given: alternate = days worked on weekends/holidays; roster = on-time streaks in the month before
      const earned = t.kind === 'alternate' ? await alternateEarned(env, S, e, year) : await rosterEarned(env, aid, S, e, year);
      out.push({ key: t.key, name: t.name, paid: t.paid, kind: t.kind, entitled: earned.days, earned: earned.detail, carried: 0, used, pending, left: round2(earned.days - used - pending) });
      continue;
    }
    // the yearly days (from day one, or from the joining month if the company prorates); unused days carry over, up to one year's worth
    let ent = t.days;
    if (e.join_date.startsWith(year)) ent = pro(t.days, e.join_date);
    let carry = 0;
    if (t.carry && t.days > 0 && e.join_date < year + '-01-01') {
      const prev = String(+year - 1), lastUsed = rows.filter(r => r.type === t.key && r.status === 'approved' && r.start_date.startsWith(prev)).reduce((x, r) => x + r.days, 0);
      const prevEnt = e.join_date.startsWith(prev) ? pro(t.days, e.join_date) : t.days;
      carry = Math.max(0, Math.min(t.days, prevEnt - lastUsed));
    }
    const total = t.days > 0 ? ent + carry : null;
    out.push({ key: t.key, name: t.name, paid: t.paid, kind: t.kind, entitled: total, carried: carry, used, pending, left: total == null ? null : round2(total - used - pending) });
  }
  return out;
}
export async function applyLeave(env, aid, S, e, b, { by = 'employee', approve = false } = {}) {
  const t = S.leave_types.find(x => x.key === b.type);
  if (!t) throw err('Choose a leave type.');
  const start = str(b.start_date, 10), end = str(b.end_date || b.start_date, 10), half = b.half === true || b.half === 'true';
  if (!DATE.test(start) || !DATE.test(end) || end < start) throw err('Check the dates.');
  if (half && start !== end) throw err('A half day is one date only.');
  if (diffDays(start, end) > 90) throw err('One request can be 90 days at most.');
  const days = leaveDays(S, start, end, half);
  if (!days) throw err('Those dates are all weekends or holidays.');
  const clash = await one(env, "SELECT id FROM hr_leaves WHERE employee_id = ? AND status IN ('pending','approved') AND start_date <= ? AND end_date >= ?", e.id, end, start);
  if (clash) throw err('There is already a leave request on these dates.');
  if (t.days > 0 || t.kind === 'alternate' || t.kind === 'roster') {
    const bal = (await balances(env, aid, S, e, start.slice(0, 4))).find(x => x.key === t.key);
    if (bal && bal.left != null && bal.left <= 0 && t.kind !== 'normal') throw err(t.kind === 'roster' ? `No ${t.name} earned yet. You earn it by coming on time ${S.roster.streak} work days in a row.` : `No ${t.name} yet. You earn it by working on a weekend or holiday.`);
    if (bal && bal.left != null && days > bal.left) throw err(`Only ${bal.left} day${bal.left === 1 ? '' : 's'} of ${t.name} left this year.`);
  }
  const status = approve ? 'approved' : 'pending';
  const r = await run(env, `INSERT INTO hr_leaves(account_id, employee_id, type, start_date, end_date, half, days, reason, status, approver_id, decided_by, decided_at, created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    aid, e.id, t.key, start, end, half ? 1 : 0, days, str(b.reason, 500), status, e.manager_id || null, approve ? by : '', approve ? now() : 0, now());
  return one(env, 'SELECT * FROM hr_leaves WHERE id = ?', r.meta.last_row_id);
}
export async function decideLeave(env, aid, id, ok, by, note = '') {
  const l = await one(env, 'SELECT * FROM hr_leaves WHERE id = ? AND account_id = ?', Number(id), aid);
  if (!l) throw err('Leave request not found', 404);
  if (l.status !== 'pending' && !(l.status === 'approved' && !ok)) throw err('This request is already ' + l.status + '.');
  await run(env, 'UPDATE hr_leaves SET status = ?, decided_by = ?, decided_at = ?, note = ? WHERE id = ?', ok ? 'approved' : (l.status === 'approved' ? 'cancelled' : 'rejected'), str(by, 80), now(), str(note, 300), l.id);
  return one(env, 'SELECT * FROM hr_leaves WHERE id = ?', l.id);
}
export async function listLeaves(env, aid, { status, empId, from } = {}) {
  const w = ['l.account_id = ?'], a = [aid];
  if (status) { w.push('l.status = ?'); a.push(status); }
  if (empId) { w.push('l.employee_id = ?'); a.push(Number(empId)); }
  if (from) { w.push('l.end_date >= ?'); a.push(from); }
  return all(env, `SELECT l.*, e.name AS employee_name, e.dept AS dept FROM hr_leaves l JOIN hr_employees e ON e.id = l.employee_id WHERE ${w.join(' AND ')} ORDER BY CASE l.status WHEN 'pending' THEN 0 ELSE 1 END, l.start_date DESC LIMIT 300`, ...a);
}

// ---------------------------------------------------------------- payroll
const amountOf = (x, basic) => x.type === 'percent' ? basic * x.value / 100 : x.value;
export function grossOf(S, sal) {
  const basic = num(sal.basic);
  const parts = [{ name: 'Basic', amount: basic }, ...S.payroll.components.map(c => ({ name: c.name, amount: round2(amountOf(c, basic)) })), ...(sal.extra || []).map(x => ({ name: x.name, amount: num(x.amount) }))].filter(x => x.amount > 0 || x.name === 'Basic');
  return { basic, parts, gross: round2(parts.reduce((s, x) => s + x.amount, 0)) };
}
function taxFor(S, gross) {
  const t = S.payroll.tax;
  if (t.type === 'percent') return round2(gross * t.value / 100);
  if (t.type === 'slabs' && t.slabs.length) {
    let left = gross * 12, prev = 0, tax = 0;
    for (const s of [...t.slabs].sort((x, y) => (x.upto || Infinity) - (y.upto || Infinity))) {
      const cap = s.upto > 0 ? s.upto : Infinity, band = Math.max(0, Math.min(left, cap - prev));
      tax += band * s.rate / 100; left -= band; prev = cap;
      if (left <= 0) break;
    }
    return round2(tax / 12);
  }
  return 0;
}
// One employee's payslip for a month: salary structure + attendance + one-off adjustments.
export function computeSlip(S, e, m, counts, adjust = []) {
  const sal = J(e.salary, {}), g = grossOf(S, sal), P = S.payroll;
  const mode = P.late_mode || 'days';
  const lateDays = mode === 'days' && P.late_count > 0 ? Math.floor(counts.late / P.late_count) * P.late_days : 0;
  const notEmployed = Math.max(0, counts.workdays - counts.employed_workdays);
  const unpaid = (P.absent_deduction ? counts.absent + counts.half * 0.5 : 0) + lateDays + counts.unpaid_leave + notEmployed;
  const perDay = counts.workdays ? g.gross / counts.workdays : 0;
  const lop = round2(Math.min(g.gross, perDay * unpaid));
  const deductions = [];
  if (lop > 0) deductions.push({ name: `Unpaid days (${round2(unpaid)})`, amount: lop });
  // late by the hour: day pay ÷ office hours × late hours
  const officeH = Math.max(1, (hmMin(S.office_end) - hmMin(S.office_start)) / 60);
  const lateCut = mode === 'hours' && counts.late_min ? round2(perDay / officeH * counts.late_min / 60) : 0;
  if (lateCut > 0) deductions.push({ name: `Late time (${Math.floor(counts.late_min / 60)}h ${counts.late_min % 60}m)`, amount: lateCut });
  for (const x of P.deductions) { const v = round2(amountOf(x, g.basic)); if (v > 0) deductions.push({ name: x.name, amount: v }); }
  const tax = taxFor(S, g.gross);
  if (tax > 0) deductions.push({ name: 'Income tax', amount: tax });
  const earnings = [...g.parts];
  for (const x of adjust) { const v = round2(num(x.amount)); if (!v || !x.name) continue; if (x.kind === 'deduction') deductions.push({ name: x.name, amount: v }); else earnings.push({ name: x.name, amount: v }); }
  const gross = round2(earnings.reduce((s, x) => s + x.amount, 0)), ded = round2(deductions.reduce((s, x) => s + x.amount, 0));
  return { month: m, earnings, deductions, gross, deductions_total: ded, net: round2(Math.max(0, gross - ded)), days: { ...counts, late_deduct_days: lateDays, unpaid_days: round2(unpaid), per_day: round2(perDay) },
    employee: { code: e.code, name: e.name, designation: e.designation, dept: e.dept, join_date: e.join_date, bank: J(e.bank, {}) }, currency: S.currency };
}
export async function buildRun(env, a, S, m) {
  if (!MONTH.test(m)) throw err('Choose a month.');
  let r = await one(env, 'SELECT * FROM hr_runs WHERE account_id = ? AND month = ?', a.id, m);
  if (r && r.status !== 'draft') throw err('Payroll for this month is already approved.');
  if (!r) { await run(env, 'INSERT INTO hr_runs(account_id, month, created_at) VALUES(?,?,?)', a.id, m, now()); r = await one(env, 'SELECT * FROM hr_runs WHERE account_id = ? AND month = ?', a.id, m); }
  const days = monthDays(m);
  const emps = (await listEmployees(env, a.id)).filter(e => e.join_date <= days[days.length - 1] && days.some(d => employedOn(e, d)));
  const recs = await all(env, 'SELECT * FROM hr_attendance WHERE account_id = ? AND date BETWEEN ? AND ?', a.id, days[0], days[days.length - 1]);
  const leaves = await approvedLeaves(env, a.id, days[0], days[days.length - 1]);
  const old = await all(env, 'SELECT employee_id, adjust, released FROM hr_payslips WHERE run_id = ?', r.id);
  await run(env, 'DELETE FROM hr_payslips WHERE run_id = ?', r.id);
  for (const e of emps) {
    const adjust = J((old.find(o => o.employee_id === e.id) || {}).adjust, []);
    const slip = computeSlip(S, e, m, monthCounts(S, e, days, recs, leaves), adjust);
    const prevRel = old.find(o => o.employee_id === e.id);
    await run(env, 'INSERT INTO hr_payslips(run_id, account_id, employee_id, data, gross, deductions, net, adjust, released) VALUES(?,?,?,?,?,?,?,?,?)', r.id, a.id, e.id, JSON.stringify(slip), slip.gross, slip.deductions_total, slip.net, JSON.stringify(adjust), S.payslips_in_app ? 1 : (prevRel && prevRel.released) || 0);
  }
  return totals(env, r.id);
}
export async function totals(env, runId) {
  const t = await one(env, 'SELECT COUNT(*) AS people, COALESCE(SUM(gross),0) AS gross, COALESCE(SUM(deductions),0) AS deductions, COALESCE(SUM(net),0) AS net FROM hr_payslips WHERE run_id = ?', runId);
  await run(env, 'UPDATE hr_runs SET totals = ? WHERE id = ?', JSON.stringify(t), runId);
  return one(env, 'SELECT * FROM hr_runs WHERE id = ?', runId);
}
export async function setAdjust(env, a, S, runId, empId, adjust) {
  const r = await one(env, 'SELECT * FROM hr_runs WHERE id = ? AND account_id = ?', Number(runId), a.id);
  if (!r) throw err('Payroll not found', 404);
  if (r.status !== 'draft') throw err('This payroll is approved, so it can’t change.');
  const sl = await one(env, 'SELECT * FROM hr_payslips WHERE run_id = ? AND employee_id = ?', r.id, Number(empId));
  if (!sl) throw err('Payslip not found', 404);
  const adj = (adjust || []).map(x => ({ name: str(x.name, 60), kind: x.kind === 'deduction' ? 'deduction' : 'earning', amount: Math.max(0, num(x.amount)) })).filter(x => x.name && x.amount).slice(0, 10);
  const old = J(sl.data, {}), e = await getEmp(env, a.id, empId);
  const slip = computeSlip(S, e, r.month, old.days, adj);
  await run(env, 'UPDATE hr_payslips SET data = ?, gross = ?, deductions = ?, net = ?, adjust = ? WHERE id = ?', JSON.stringify(slip), slip.gross, slip.deductions_total, slip.net, JSON.stringify(adj), sl.id);
  return totals(env, r.id);
}
export const slipsOf = async (env, runId) => (await all(env, 'SELECT p.*, e.name, e.code, e.email, e.dept FROM hr_payslips p JOIN hr_employees e ON e.id = p.employee_id WHERE p.run_id = ? ORDER BY e.name', runId))
  .map(p => ({ ...p, data: J(p.data, {}), adjust: J(p.adjust, []) }));

// Final settlement when someone leaves: pay for days worked in the last month, unused annual leave, minus nothing else by default.
export async function settlement(env, a, S, e) {
  const ex = J(e.exit, {}), last = ex.last_day || todayIn(S.timezone), m = last.slice(0, 7);
  const days = monthDays(m).filter(d => d <= last);
  const recs = await all(env, 'SELECT * FROM hr_attendance WHERE employee_id = ? AND date BETWEEN ? AND ?', e.id, days[0], last);
  const leaves = await approvedLeaves(env, a.id, days[0], last, e.id);
  const full = monthDays(m), c = monthCounts(S, e, days, recs, leaves);
  c.workdays = full.filter(d => isWorkday(S, d)).length;
  const slip = computeSlip(S, e, m, c, []);
  const bal = await balances(env, a.id, S, e, last.slice(0, 4));
  const annual = bal.find(b => b.key === 'annual' || /annual/i.test(b.name));
  const g = grossOf(S, J(e.salary, {}));
  const enc = S.payroll.leave_encashment && annual && annual.left > 0 ? round2(annual.left * (g.basic / (c.workdays || 22))) : 0;
  return { last_day: last, month: m, salary: slip, leave_left: annual ? annual.left : 0, encashment: enc, total: round2(slip.net + enc) };
}

// ---------------------------------------------------------------- overview + reports
export async function overview(env, a, S) {
  const today = todayIn(S.timezone), emps = await listEmployees(env, a.id), act = emps.filter(e => ACTIVE.includes(e.status));
  const day = await attendanceDay(env, a.id, S, today);
  const marked = day.rows.filter(r => ['P', 'L', 'H', 'A'].includes(r.code));
  const onLeave = day.rows.filter(r => r.code === 'LV');
  const pending = await listLeaves(env, a.id, { status: 'pending' });
  const jobs = await all(env, "SELECT id, title FROM hr_jobs WHERE account_id = ? AND status = 'open'", a.id);
  const newApps = await all(env, "SELECT a.id, a.name, a.score, a.job_id, j.title FROM hr_applicants a JOIN hr_jobs j ON j.id = a.job_id WHERE a.account_id = ? AND a.stage = 'new' ORDER BY a.created_at DESC LIMIT 20", a.id);
  const interviews = (await all(env, "SELECT a.id, a.name, a.interview, j.title FROM hr_applicants a JOIN hr_jobs j ON j.id = a.job_id WHERE a.account_id = ? AND a.stage = 'interview'", a.id))
    .map(x => ({ ...x, interview: J(x.interview, {}) })).filter(x => x.interview.date >= today).sort((x, y) => (x.interview.date + x.interview.time).localeCompare(y.interview.date + y.interview.time)).slice(0, 8);
  const soon = (d, n) => d && d >= today && d <= addDays(today, n);
  const attention = [];
  for (const e of act) {
    if (e.status === 'probation' && e.probation_end && e.probation_end <= addDays(today, 14)) attention.push({ kind: 'probation', employee_id: e.id, text: `${e.name}: probation ${e.probation_end < today ? 'ended' : 'ends'}`, date: e.probation_end });
    if (soon(e.contract_end, 30)) attention.push({ kind: 'contract', employee_id: e.id, text: `${e.name}: contract ends`, date: e.contract_end });
    const ex = J(e.exit, {});
    if (e.status === 'notice' && ex.last_day) attention.push({ kind: 'exit', employee_id: e.id, text: `${e.name}: last working day`, date: ex.last_day });
  }
  const docs = await all(env, "SELECT f.id, f.name, f.expires_on, e.name AS emp, e.id AS employee_id FROM hr_files f JOIN hr_employees e ON e.id = f.owner_id WHERE f.account_id = ? AND f.owner_type = 'employee' AND f.expires_on != '' AND f.expires_on <= ? AND e.status != 'exited'", a.id, addDays(today, 30));
  for (const f of docs) attention.push({ kind: 'document', employee_id: f.employee_id, text: `${f.emp}: ${f.name} ${f.expires_on < today ? 'expired' : 'expires'}`, date: f.expires_on });
  const reqs = await all(env, "SELECT p.id, p.requested_at, e.name AS emp, e.id AS employee_id, r.month, r.id AS run_id FROM hr_payslips p JOIN hr_employees e ON e.id = p.employee_id JOIN hr_runs r ON r.id = p.run_id WHERE p.account_id = ? AND p.requested_at > 0 AND p.released = 0", a.id);
  for (const q of reqs) attention.push({ kind: 'payslip', employee_id: q.employee_id, run_id: q.run_id, text: `${q.emp} asked for the ${q.month} payslip`, date: new Date(q.requested_at).toISOString().slice(0, 10) });
  for (const m of await all(env, "SELECT t.date, e.name, e.id FROM hr_attendance t JOIN hr_employees e ON e.id = t.employee_id WHERE t.account_id = ? AND t.approval = 'pending'", a.id))
    attention.push({ kind: 'manual', employee_id: m.id, link: 'attendance/checkins/' + m.date, text: `${m.name}: manual attendance to approve`, date: m.date });
  for (const e of act.filter(e => e.face && e.face_status === 'pending'))
    attention.push({ kind: 'face', employee_id: e.id, text: `${e.name}: check and approve the face photo`, date: todayIn(S.timezone) });
  attention.sort((x, y) => x.date.localeCompare(y.date));
  const md = (d) => d ? d.slice(5) : '';
  const celebrations = [];
  for (const e of act) {
    for (let k = 0; k < 14; k++) {
      const d = addDays(today, k);
      if (e.dob && md(e.dob) === md(d)) celebrations.push({ date: d, text: `${e.name}: birthday` });
      if (e.join_date && md(e.join_date) === md(d) && e.join_date.slice(0, 4) < d.slice(0, 4)) celebrations.push({ date: d, text: `${e.name}: ${+d.slice(0, 4) - +e.join_date.slice(0, 4)} year${+d.slice(0, 4) - +e.join_date.slice(0, 4) === 1 ? '' : 's'} at work` });
    }
  }
  const holidays = S.holidays.filter(h => soon(h.date, 30));
  const m = today.slice(0, 7), runRow = await one(env, 'SELECT * FROM hr_runs WHERE account_id = ? AND month = ?', a.id, m);
  const prev = await one(env, 'SELECT * FROM hr_runs WHERE account_id = ? ORDER BY month DESC LIMIT 1', a.id);
  const tasks = await all(env, "SELECT t.*, e.name AS emp FROM hr_tasks t JOIN hr_employees e ON e.id = t.employee_id WHERE t.account_id = ? AND t.done_at = 0 AND t.owner = 'hr' AND e.status != 'exited' ORDER BY t.due LIMIT 6", a.id);
  const tasks_open = (await one(env, "SELECT COUNT(*) AS n FROM hr_tasks t JOIN hr_employees e ON e.id = t.employee_id WHERE t.account_id = ? AND t.done_at = 0 AND t.owner = 'hr' AND e.status != 'exited'", a.id)).n;
  const log = await all(env, 'SELECT * FROM hr_log WHERE account_id = ? ORDER BY at DESC LIMIT 12', a.id);
  return { today, employees: act.length, probation: act.filter(e => e.status === 'probation').length, notice: act.filter(e => e.status === 'notice').length,
    workday: day.workday, holiday: day.holiday, marked: marked.length, present: marked.filter(r => r.code !== 'A').length + (day.workday ? day.rows.filter(r => r.code === '').length : 0),
    absent: marked.filter(r => r.code === 'A').length, late: marked.filter(r => r.code === 'L').length, unmarked: day.workday ? day.rows.filter(r => r.code === '').length : 0,
    on_leave: onLeave.map(r => ({ name: r.employee.name, label: r.label })), pending_leaves: pending.slice(0, 8), pending_count: pending.length,
    open_jobs: jobs.length, new_applicants: newApps, interviews, attention: attention.slice(0, 15), celebrations: celebrations.sort((x, y) => x.date.localeCompare(y.date)).slice(0, 8), holidays,
    payroll: runRow ? { id: runRow.id, month: runRow.month, status: runRow.status, totals: J(runRow.totals, {}) } : null, last_payroll: prev ? { id: prev.id, month: prev.month, status: prev.status } : null,
    tasks, tasks_open, log, currency: S.currency, depts: S.departments };
}
export async function reports(env, a, S, team = '') {
  const today = todayIn(S.timezone), all0 = await listEmployees(env, a.id), emps = team ? all0.filter(e => e.dept === team) : all0, act = emps.filter(e => ACTIVE.includes(e.status));
  const ids = new Set(emps.map(e => e.id));
  const by = (list, f) => Object.entries(list.reduce((o, e) => { const k = f(e) || 'Not set'; o[k] = (o[k] || 0) + 1; return o; }, {})).map(([k, n]) => ({ k, n })).sort((x, y) => y.n - x.n);
  const months = []; for (let k = 11; k >= 0; k--) months.push(addMonths(today.slice(0, 7) + '-01', -k).slice(0, 7));
  const flow = months.map(m => ({ month: m, joined: emps.filter(e => e.join_date.startsWith(m)).length, left: emps.filter(e => (J(e.exit, {}).last_day || '').startsWith(m) && e.status === 'exited').length }));
  let runs = await all(env, "SELECT id, month, status, totals FROM hr_runs WHERE account_id = ? ORDER BY month DESC LIMIT 12", a.id);
  if (team) for (const r of runs) { const t = await one(env, `SELECT COUNT(*) AS people, COALESCE(SUM(p.gross),0) AS gross, COALESCE(SUM(p.deductions),0) AS deductions, COALESCE(SUM(p.net),0) AS net FROM hr_payslips p JOIN hr_employees e ON e.id = p.employee_id WHERE p.run_id = ? AND e.dept = ?`, r.id, team); r.totals = JSON.stringify(t); }
  const att0 = await attendanceMonth(env, a.id, S, today.slice(0, 7)), att = { ...att0, rows: att0.rows.filter(r => ids.has(r.employee.id)) };
  const tot = att.rows.reduce((o, r) => { for (const k of ['present', 'absent', 'late', 'paid_leave', 'unpaid_leave', 'employed_workdays']) o[k] = (o[k] || 0) + r.counts[k]; return o; }, {});
  const year = today.slice(0, 4);
  const leave = await all(env, `SELECT l.type, SUM(l.days) AS days FROM hr_leaves l JOIN hr_employees e ON e.id = l.employee_id WHERE l.account_id = ? AND l.status = 'approved' AND substr(l.start_date,1,4) = ? ${team ? 'AND e.dept = ?' : ''} GROUP BY l.type`, a.id, year, ...(team ? [team] : []));
  const funnel = await all(env, `SELECT ap.stage, COUNT(*) AS n FROM hr_applicants ap JOIN hr_jobs j ON j.id = ap.job_id WHERE ap.account_id = ? ${team ? 'AND j.dept = ?' : ''} GROUP BY ap.stage`, a.id, ...(team ? [team] : []));
  const left12 = flow.reduce((s, x) => s + x.left, 0);
  return { headcount: act.length, by_dept: by(act, e => e.dept), by_type: by(act, e => e.emp_type), by_status: by(act, e => e.status), flow,
    attrition: act.length ? Math.round(left12 / ((act.length + left12) || 1) * 1000) / 10 : 0,
    attendance: { month: today.slice(0, 7), ...tot, rate: tot.employed_workdays ? Math.round((tot.present / tot.employed_workdays) * 1000) / 10 : null },
    leave: leave.map(l => ({ ...l, name: (S.leave_types.find(t => t.key === l.type) || {}).name || l.type })), payroll: runs.map(r => ({ month: r.month, status: r.status, ...J(r.totals, {}) })).reverse(),
    funnel, currency: S.currency, team, teams: teamNames(S, all0),
    people: team ? att.rows.map(r => ({ id: r.employee.id, name: r.employee.name, designation: r.employee.designation, ...r.counts })) : undefined };
}
// Teams are the departments. Each can have a team lead, who approves the team's leave in the app.
export const teamNames = (S, emps) => [...new Set([...S.departments, ...emps.filter(e => ACTIVE.includes(e.status) && e.dept).map(e => e.dept)])];
export async function teams(env, a, S) {
  const today = todayIn(S.timezone), emps = (await listEmployees(env, a.id)).filter(e => ACTIVE.includes(e.status));
  const day = await attendanceDay(env, a.id, S, today), mon = await attendanceMonth(env, a.id, S, today.slice(0, 7));
  const pend = await listLeaves(env, a.id, { status: 'pending' });
  const jobs = await all(env, "SELECT dept, COUNT(*) AS n FROM hr_jobs WHERE account_id = ? AND status = 'open' GROUP BY dept", a.id);
  const last = await one(env, "SELECT id, month FROM hr_runs WHERE account_id = ? AND status IN ('approved','paid') ORDER BY month DESC LIMIT 1", a.id);
  const pay = last ? await all(env, 'SELECT e.dept, SUM(p.net) AS net FROM hr_payslips p JOIN hr_employees e ON e.id = p.employee_id WHERE p.run_id = ? GROUP BY e.dept', last.id) : [];
  const byId = Object.fromEntries(emps.map(e => [e.id, e]));
  return { month: today.slice(0, 7), payroll_month: last ? last.month : null, currency: S.currency, teams: teamNames(S, emps).map(name => {
    const m = emps.filter(e => e.dept === name), ids = new Set(m.map(e => e.id));
    const d = day.rows.filter(r => ids.has(r.employee.id)), c = mon.rows.filter(r => ids.has(r.employee.id)).reduce((o, r) => { for (const k of ['present', 'late', 'absent', 'paid_leave', 'unpaid_leave', 'employed_workdays']) o[k] = (o[k] || 0) + r.counts[k]; return o; }, {});
    const leads = (S.team_leads[name] || []).map(id => byId[id]).filter(Boolean).map(x => ({ id: x.id, name: x.name, designation: x.designation }));
    const roster = S.roster.on && (!S.roster.teams.length || S.roster.teams.includes(name));
    return { name, leads, lead: leads[0] || null, roster, members: m.length,
      today: { checked_in: d.filter(r => ['P', 'L', 'H'].includes(r.code)).length, late: d.filter(r => r.code === 'L').length, absent: d.filter(r => r.code === 'A').length, on_leave: d.filter(r => r.code === 'LV').length },
      month: { ...c, rate: c.employed_workdays ? Math.round(c.present / c.employed_workdays * 1000) / 10 : null },
      pending_leave: pend.filter(l => ids.has(l.employee_id)).length, open_jobs: (jobs.find(j => j.dept === name) || {}).n || 0, payroll_net: (pay.find(p => p.dept === name) || {}).net || 0 };
  }) };
}
// The people a team lead or manager looks after: direct reports + everyone in the teams they lead.
export async function teamOf(env, S, e) {
  const led = Object.entries(S.team_leads).filter(([, v]) => v.includes(e.id)).map(([k]) => k);
  const rows = await all(env, `SELECT id, name, dept, designation FROM hr_employees WHERE account_id = ? AND status != 'exited' AND id != ? AND (manager_id = ?${led.length ? ` OR dept IN (${led.map(() => '?').join(',')})` : ''})`, e.account_id, e.id, e.id, ...led);
  return { led, people: rows };
}
export const toCsv = rows => rows.map(r => r.map(v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?\d+(\.\d+)?$/.test(s)) s = "'" + s; /* never a spreadsheet formula */ return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n');

// ---------------------------------------------------------------- teams: rename / delete
export async function renameTeam(env, aid, S, from, to) {
  to = str(to, 60);
  if (!to) throw err('Write the new team name.');
  if (!S.departments.includes(from)) throw err('Team not found', 404);
  if (from !== to && S.departments.some(d => d.toLowerCase() === to.toLowerCase())) throw err(`There is already a team called ${to}.`);
  const tl = { ...S.team_leads }; if (tl[from]) { tl[to] = tl[from]; delete tl[from]; }
  const od = { ...S.org.depts }; if (od[from]) { od[to] = od[from]; delete od[from]; }
  await saveSettingsRaw(env, aid, { departments: S.departments.map(d => d === from ? to : d), team_leads: tl, org: { ...S.org, depts: od }, roster: { ...S.roster, teams: (S.roster.teams || []).map(t => t === from ? to : t) } });
  await run(env, 'UPDATE hr_employees SET dept = ? WHERE account_id = ? AND dept = ?', to, aid, from);
  await run(env, 'UPDATE hr_jobs SET dept = ? WHERE account_id = ? AND dept = ?', to, aid, from);
  return to;
}
export async function deleteTeam(env, aid, S, name) {
  if (!S.departments.includes(name)) throw err('Team not found', 404);
  const tl = { ...S.team_leads }; delete tl[name];
  const od = { ...S.org.depts }; delete od[name];
  await saveSettingsRaw(env, aid, { departments: S.departments.filter(d => d !== name), team_leads: tl, org: { ...S.org, depts: od }, roster: { ...S.roster, teams: (S.roster.teams || []).filter(t => t !== name) } });
  await run(env, "UPDATE hr_employees SET dept = '' WHERE account_id = ? AND dept = ?", aid, name);
}
export async function wouldLoop(env, aid, empId, managerId) {
  let cur = managerId, guard = 0;
  while (cur && guard++ < 50) { if (cur === empId) return true; const m = await one(env, 'SELECT manager_id FROM hr_employees WHERE id = ? AND account_id = ?', cur, aid); cur = m && m.manager_id; }
  return false;
}
// Management (company dashboard in the app): anyone in a C-level role, or Director level and above.
export function isManagement(S, e) {
  if ((S.org.roles || []).some(r => r.emp === e.id)) return true;
  const L = S.levels || [], i = L.indexOf(e.level), d = L.findIndex(x => /director/i.test(x));
  return i >= 0 && i >= (d >= 0 ? d : L.length - 2);
}
export async function companySummary(env, a, S) {
  const today = todayIn(S.timezone), day = await attendanceDay(env, a.id, S, today);
  const count = rows => { const c = { people: rows.length, in: 0, late: 0, absent: 0, leave: 0, not_in: 0, early: 0 };
    for (const r of rows) { if (r.code === 'LV') c.leave++; else if (r.in_time) { c.in++; if (r.code === 'L') c.late++; if (r.early) c.early++; } else if (r.code === 'A') c.absent++; else if (!['HO', 'WE', '-'].includes(r.code)) c.not_in++; }
    c.rate = c.people - c.leave ? Math.round(c.in / Math.max(1, c.people - c.leave) * 100) : null; return c; };
  const by = key => Object.entries(day.rows.reduce((m, r) => { const k = r.employee[key] || (key === 'branch' ? 'No branch' : 'No team'); (m[k] = m[k] || []).push(r); return m; }, {})).map(([name, rows]) => ({ name, ...count(rows) })).sort((x, y) => y.people - x.people);
  const run0 = await one(env, 'SELECT month, totals, status FROM hr_runs WHERE account_id = ? ORDER BY month DESC LIMIT 1', a.id).catch(() => null), tot = run0 ? J(run0.totals, {}) : {};
  const jobs = await one(env, "SELECT COUNT(*) AS n FROM hr_jobs WHERE account_id = ? AND status = 'open'", a.id).catch(() => ({ n: 0 }));
  const lv = await one(env, "SELECT COUNT(*) AS n FROM hr_leaves WHERE account_id = ? AND status = 'pending'", a.id).catch(() => ({ n: 0 }));
  const m = today.slice(0, 7), mon = await attendanceMonth(env, a.id, S, m).catch(() => null);
  let late = 0, absent = 0; if (mon) for (const x of mon.rows || []) { late += (x.counts && x.counts.late) || 0; absent += (x.counts && x.counts.absent) || 0; }
  const total = count(day.rows); if (day.weekend || day.holiday) total.rate = null;
  return { today, weekend: day.weekend, holiday: day.holiday, total, branches: by('branch'), teams: by('dept'), month: { month: m, late, absent },
    payroll: run0 ? { month: run0.month, net: tot.net || 0, gross: tot.gross || 0, people: tot.people || 0, status: run0.status } : null, open_jobs: jobs ? jobs.n : 0, pending_leave: lv ? lv.n : 0, currency: S.currency };
}
// ---------------------------------------------------------------- attendance machines
export async function punches(env, a, S, list) {
  const emps = await listEmployees(env, a.id), out = { saved: 0, skipped: 0, unknown: [] };
  for (const p of list) {
    const m = String(p.time || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})/);
    const e = emps.find(x => x.status !== 'exited' && ((x.device_id && x.device_id === p.id) || x.code === p.id));
    if (!m || !e) { out.skipped++; if (!e && p.id && out.unknown.length < 20 && !out.unknown.includes(p.id)) out.unknown.push(p.id); continue; }
    if (await applyPunch(env, a.id, S, e, m[1], `${m[2]}:${m[3]}`, p.device)) out.saved++; else out.skipped++;
  }
  return out;
}
