// Bot protection for sign-up and sign-in forms.
// 1) a hidden "website" field people never fill, 2) a minimum time on the form, 3) Cloudflare Turnstile when its keys are set (Admin → Connection).
import { decryptJSON } from './auth.js';

export async function botKeys(env) {
  const r = Object.fromEntries((await env.DB.prepare("SELECT key, value FROM config WHERE key IN ('turnstile_site','turnstile_secret_enc')").bind().all()).results.map(x => [x.key, x.value]));
  let secret = ''; if (r.turnstile_secret_enc) { try { secret = (await decryptJSON(env, r.turnstile_secret_enc)).k || ''; } catch (e) { secret = ''; } }
  return { site: r.turnstile_site || '', secret };
}
// Returns an error message, or '' when the request looks human.
export async function botCheck(env, b, ip) {
  if (b && String(b.website || b.hp || '').trim()) return 'Please try again.';
  const ms = Number(b && b.t_ms);
  if (Number.isFinite(ms) && ms > 0 && ms < 1500) return 'That was very fast. Please try again.';
  const k = await botKeys(env);
  if (!k.site || !k.secret) return '';
  const token = String((b && (b.ts_token || b['cf-turnstile-response'])) || '');
  if (!token) return 'Please complete the check that you are human.';
  try {
    const f = new FormData(); f.append('secret', k.secret); f.append('response', token); if (ip) f.append('remoteip', ip);
    const r = await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: f })).json();
    return r.success ? '' : 'The human check failed. Please try again.';
  } catch (e) { return ''; }   // if Cloudflare cannot be reached, do not lock people out
}
// Looks at what a website form or chat says. Returns a reason when it looks like spam, or ''.
// Spam is kept in the Inbox under "Spam" without an alert, so a real person caught by mistake is never lost.
export function spamReason(b, f) {
  if (String(f._gotcha || b.website || '').trim()) return 'hidden field filled';
  const ms = Number(b.t_ms);
  if (!Number.isFinite(ms) || ms <= 0) return 'sent without the website';
  if (ms < 2500) return 'filled in too fast';
  const text = Object.entries(f).filter(([k]) => k !== 'email').map(([, v]) => String(v || '')).join('\n'), name = String(f.name || '');
  if ((text.match(/https?:\/\/|www\./gi) || []).length > 2) return 'many links';
  if (/\[url[=\]]|<a\s+href/i.test(text)) return 'link code';
  if (/https?:\/\/|www\./i.test(name)) return 'link in the name';
  if (/\b(casino|viagra|cialis|porn|sex dating|forex signals?|buy backlinks|crypto (investment|recovery))\b/i.test(text)) return 'spam words';
  // random letters such as "QwXzRtPLmNbVcZ"
  if (/^[A-Za-z]{14,}$/.test(name) && (name.match(/[a-z][A-Z]/g) || []).length >= 3) return 'random name';
  return '';
}
