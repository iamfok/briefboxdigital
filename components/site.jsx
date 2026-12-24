// Building blocks of the public website (design v2: calm, minimal, light and dark).
// Styles live in /assets/style.css, behaviour in /assets/app.js.
import { sortedPosts } from '@/lib/content';
import { withLang, stripLang } from '@/lib/i18n';

export const ASSET_V = '20261228';

// Images shipped in /public/assets that also have a smaller .webp copy next to them.
const WEBP = /^\/assets\/(uploads\/[\w-]+\.jpg|logo-h\.png|logo-h-dark\.png|logo\.png|logo-dark\.png|mark\.png)$/;
export const webpOf = src => WEBP.test(String(src || '')) ? String(src).replace(/\.(jpg|png)$/, '.webp') : '';
// <img> with a WebP source when one exists. Keeps the original as a fallback for old browsers.
export function Pic({ src, ...rest }) {
  const w = webpOf(src);
  const img = <img src={src} decoding="async" {...rest} />;
  return w ? <picture><source srcSet={w} type="image/webp" />{img}</picture> : img;
}
const plain = s => String(s ?? '').replace(/\*/g, '').trim();
// Alt text for a cover: the one typed in the admin, then the Media Library one, then the page heading.
export const coverAlt = (C, img, alt, h1) => plain(alt) || (C && C.mediaAlt && C.mediaAlt[img]) || plain(h1);
export const domain = S => String(S.domain || 'https://briefboxdigital.com').replace(/\/$/, '');
export const bookUrl = S => (S.book && S.book.url) || withLang(S._lang, '/contact');
// Logo for light mode: the admin's own, else the dark-text version of the built-in logo.
const darkOf = (src, own, def, alt) => own || (src === def ? alt : src);

// "*word*" in a heading becomes the gradient text span
export function Hl({ s }) {
  const parts = String(s ?? '').split(/\*(.+?)\*/g);
  return <>{parts.map((p, i) => i % 2 ? <span key={i} className="g">{p}</span> : p)}</>;
}
export function JsonLd({ data }) {
  const list = (Array.isArray(data) ? data : [data]).filter(Boolean);
  return <>{list.map((x, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(x).replace(/</g, '\\u003c') }} />)}</>;
}
export const crumbs = (D, l) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: l.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: D + c[1] })) });
export const faqLd = l => l && l.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: l.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) } : null;

// Next.js metadata for a page (title, description, canonical, robots, Open Graph, Twitter, icons)
// enOnly: the page body is English on the Bangla site too (blog posts, legal pages), so Google indexes the English one.
export function pageMeta(S, { u, title, desc, type = 'website', ni = false, img = '', enOnly = false }) {
  const D = domain(S), lang = S._lang || 'en', full = x => D + (x === '/' ? '' : x), url = full(enOnly ? u : withLang(lang, u));
  const languages = u === '/404' || enOnly ? undefined : { en: full(u), bn: full(withLang('bn', u)), 'x-default': full(u) };
  const image = img && img.startsWith('/') ? D + img : /^https:\/\//.test(img) ? img : D + '/assets/og.png';
  return {
    metadataBase: new URL(D),
    title, description: desc,
    alternates: { canonical: url, ...(languages ? { languages } : {}) },
    robots: ni ? 'noindex,follow' : 'index,follow,max-image-preview:large',
    openGraph: { siteName: S.brand, type, title, description: desc, url, locale: lang === 'bn' ? 'bn_BD' : 'en_GB', images: [{ url: image, alt: title }] },
    twitter: { card: 'summary_large_image', title, description: desc, images: [image] },
    icons: { icon: '/assets/mark.png', apple: '/assets/mark.png' },
  };
}

// ------------------------------------------------------------------ icons and art
const I = (d, extra) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}{extra}</svg>;
export const ICON = {
  'ai-automation': I(<><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="12" cy="18" r="2.5" /><path d="M8.2 7.3 10.6 16M15.8 7.3 13.4 16M8.5 6h7" /></>),
  'ai-lead-qualifier': I(<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></>),
  'ai-appointment-booking': I(<><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M8 3v4M16 3v4M3.5 10h17M9 15l2 2 4-4" /></>),
  'ai-hr-automation': I(<><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5" /><path d="M16 6.5h5M16 10h5M18 13.5h3" /></>),
  'social-media-automation': I(<><rect x="4" y="3.5" width="16" height="17" rx="4" /><circle cx="12" cy="12" r="3.5" /><circle cx="16.6" cy="7.4" r=".8" /></>),
  'digital-marketing': I(<><path d="M4 19V11M10 19V7M16 19v-5M22 19H2" /><path d="M4 8l6-4 6 5 5-4" /></>),
  content: I(<><path d="M5 4h10l4 4v12H5z" /><path d="M15 4v4h4M8.5 12.5h7M8.5 16h5" /></>),
  'web-development': I(<><rect x="2.5" y="4" width="19" height="16" rx="3" /><path d="M2.5 8.5h19M9 13l-2 2 2 2M15 13l2 2-2 2" /></>),
};
export const iconOf = s => ICON[s.slug] || ICON['ai-automation'];
const ARROW = <svg className="arw" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const Arrow = () => ARROW;
const CHECK = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;

// Small drawings, one per discipline: used in the home hero and on service cards. Pure CSS, no images to load.
export function Art({ k }) {
  if (k === 'ai-automation') return (
    <div className="art art-flow" aria-hidden="true">
      <span className="nd n1">Lead</span><span className="nd n2">AI</span><span className="nd n3">CRM</span><span className="nd n4">Booked</span>
      <svg viewBox="0 0 200 120" preserveAspectRatio="none"><path d="M30 30 C80 30 70 60 100 60 S130 30 170 30" /><path d="M100 60 C100 85 120 95 170 95" /></svg>
    </div>);
  if (k === 'digital-marketing') return (
    <div className="art art-bars" aria-hidden="true">
      <div className="kpi"><b>ROAS</b><span>4.2×</span></div>
      <div className="bars">{[34, 48, 42, 63, 58, 80, 92].map((h, i) => <i key={i} style={{ height: h + '%' }} />)}</div>
    </div>);
  if (k === 'content') return (
    <div className="art art-posts" aria-hidden="true">
      <span className="pc p1"><i /><b /><b className="s" /></span><span className="pc p2"><i /><b /><b className="s" /></span><span className="pc p3"><i /><b /><b className="s" /></span>
    </div>);
  return (
    <div className="art art-web" aria-hidden="true">
      <div className="bw"><span className="dots"><i /><i /><i /></span><div className="hero-l"><b /><b className="s" /><em /></div><div className="blk"><i /><i /><i /></div></div>
    </div>);
}

// ------------------------------------------------------------------ header and footer
function NavLink({ n, act, C }) {
  return <a href={C.p(n.u)} aria-current={act(n.u) ? 'page' : undefined}>{n.t}</a>;
}
const SUN = <svg className="sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
const MOON = <svg className="moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>;
// Runs before the page paints: light or dark (visitor's choice, else their device), language and currency.
const boot = (lang, cur) => `(function(){var d=document.documentElement,t;try{t=localStorage.getItem('bb_theme')}catch(e){}if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';d.setAttribute('data-theme',t);d.setAttribute('lang','${lang === 'bn' ? 'bn' : 'en'}');d.setAttribute('data-cur','${cur === 'bdt' ? 'bdt' : 'usd'}')})()`;

// Switch between $ and ৳ (remembered for a year).
export function CurrencySwitch({ C }) {
  return (
    <div className="cur" role="group" aria-label={C.t('cur')}>
      <button type="button" data-cur="bdt" aria-pressed={C.cur === 'bdt'}>৳ BDT</button>
      <button type="button" data-cur="usd" aria-pressed={C.cur !== 'bdt'}>$ USD</button>
    </div>
  );
}
// Pages that live in the footer, not in the top menu.
const FOOT_ONLY = ['/blog', '/about', '/contact'];
const isProduct = (C, u) => C.services.some(s => s.group === 'product' && '/services/' + s.slug === u);

// Header, footer, cookie banner, tracking. Every page is wrapped in this.
export function Shell({ C, u, ld = [], children }) {
  const S = C.site, D = domain(S), T = S.theme, L = S.logo, book = bookUrl(S), t = C.t;
  const act = x => u === x || (x !== '/' && u.startsWith(x + '/'));
  const headDark = darkOf(L.head, L.head_dark, '/assets/logo-h.png', '/assets/logo-h-dark.png');
  const fullDark = darkOf(L.full, L.full_dark, '/assets/logo.png', '/assets/logo-dark.png');
  const other = C.lang === 'bn' ? u : withLang('bn', u === '/404' ? '/' : u);
  const nav = (S.nav || []).filter(n => !FOOT_ONLY.includes(n.u));
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: S.brand, url: D, ...(C.lang === 'bn' ? { inLanguage: 'bn' } : {}), logo: D + L.full, email: S.email, sameAs: (S.social || []).map(s => s.u) };
  if (S.phone) org.telephone = S.phone;
  if (S.address) org.address = { '@type': 'PostalAddress', streetAddress: S.address, ...(S.city ? { addressLocality: S.city } : {}), ...(S.country ? { addressCountry: S.country } : {}) };
  const graph = [org, ...(u === '/' ? [{ '@context': 'https://schema.org', '@type': 'WebSite', name: S.brand, url: D }] : []), ...ld].filter(Boolean);
  const vars = `:root{--night:${T.bg};--c1:${T.c1};--c2:${T.c2};--c3:${T.c3}}`.replace(/</g, '');
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: boot(C.lang, C.cur) }} />
      <link rel="stylesheet" href={`/assets/style.css?v=${ASSET_V}`} precedence="default" />
      <style dangerouslySetInnerHTML={{ __html: vars }} />
      <JsonLd data={graph} />
      <a className="skip" href="#main">{t('skip')}</a>
      <header className="hd"><div className="w hdi">
        <a className="logo" href={C.p('/')}><Pic className="lg-l" src={L.head} alt={`${S.brand} logo`} width={L.hw} height={L.hh} fetchPriority="high" /><Pic className="lg-d" src={headDark} alt={`${S.brand} logo`} width={L.hw} height={L.hh} /></a>
        <input type="checkbox" id="mt" hidden />
        <nav className="nl" aria-label="Main">
          {nav.map((n, i) => n.children && n.children.length
            ? <div className="dd" key={i}><NavLink C={C} n={n} act={x => u === x || n.children.some(c => act(c.u))} /><span className="car" aria-hidden="true" />
                <div className="dm">{n.children.map((c, j) => <NavLink C={C} key={j} n={c} act={act} />)}</div></div>
            : <NavLink C={C} key={i} n={n} act={act} />)}
          <span className="mob">{FOOT_ONLY.map(x => { const f = (S.nav || []).find(n => n.u === x); return f ? <NavLink C={C} key={x} n={f} act={act} /> : null; })}<a className="btn" href={book} data-ev="schedule">{S.cta}</a></span>
        </nav>
        <div className="tg">
          <a className="tb lang" href={other} hrefLang={C.lang === 'bn' ? 'en' : 'bn'} title={t('langLabel')} aria-label={t('langLabel')}>{C.lang === 'bn' ? 'EN' : 'BN'}</a>
          <button type="button" className="tb" data-theme-tg="" title={t('theme')} aria-label={t('theme')}>{MOON}{SUN}</button>
        </div>
        <a className="btn sm hcta" href={book} data-ev="schedule">{S.cta}</a>
        <label className="bur" htmlFor="mt" aria-label={t('menu')}><i /><i /></label>
      </div></header>
      <main id="main">{children}</main>
      <footer className="ft"><div className="w">
        <div className="fg">
          <div className="fa">
            <a href={C.p('/')} aria-label={`${S.brand} home`}><Pic className="lg-l" src={L.full} alt={S.brand} width={L.fw} height={L.fh} loading="lazy" style={{ width: 150, height: 'auto' }} /><Pic className="lg-d" src={fullDark} alt={S.brand} width={L.fw} height={L.fh} loading="lazy" style={{ width: 150, height: 'auto' }} /></a>
            <p className="mu">{S.footer.about}</p>
            <p className="mu sm">
              <a href={`mailto:${S.email}`}>{S.email}</a>
              {S.phone ? <><br /><a href={`tel:${String(S.phone).replace(/[^+\d]/g, '')}`}>{S.phone}</a></> : null}
              {S.address ? <><br />{S.address}</> : null}
            </p>
            <div className="so">{(S.social || []).map((s, i) =>
              <a key={i} href={s.u} target="_blank" rel="noopener noreferrer me" aria-label={s.n}>{s.i}</a>)}</div>
          </div>
          {S.footer.cols.map((c, i) => <div key={i}><h3>{c.title}</h3>{(c.links || []).filter(l => !isProduct(C, l.u)).map((l, j) => <NavLink C={C} key={j} n={l} act={act} />)}</div>)}
        </div>
        <div className="fb"><span>{S.footer.copy}</span><button className="lk" data-cc="">{t('cookieSet')}</button></div>
      </div></footer>
      <div id="cc" hidden><p>{t('cookie')}</p>
        <div className="row"><button className="btn sm" data-cy="">{t('accept')}</button><button className="btn sm gh" data-cn="">{t('decline')}</button></div></div>
      <script dangerouslySetInnerHTML={{ __html: 'window.BB=' + JSON.stringify(S.track || {}).replace(/</g, '\\u003c') + ';window.BBT=' + JSON.stringify({ thanks: t('thanks'), sub: t('thanksSub'), pick: t('pickTime') }).replace(/</g, '\\u003c') }} />
      <script src={`/assets/app.js?v=${ASSET_V}`} defer />
    </>
  );
}

// ------------------------------------------------------------------ sections
// Top of every inner page: heading, one short line, and an optional right side (switch, buttons, picture).
export function PageHead({ C, h1, intro, img, alt, side, children }) {
  return (
    <header className={'ph w' + (img ? ' has' : '')}>
      <div className="pht">
        <h1><Hl s={h1} /></h1>
        {intro ? <p className="lead">{intro}</p> : null}
        {children}
      </div>
      {img ? <figure className="phm"><Pic src={img} alt={coverAlt(C, img, alt, h1)} width="1200" height="800" fetchPriority="high" /></figure> : side ? <div className="phs">{side}</div> : null}
    </header>
  );
}
// Old name kept for pages that still use it.
export const Cover = ({ S, C, h1, intro, img, alt, children }) => <PageHead C={C} h1={h1} intro={intro} img={img} alt={alt}>{children}</PageHead>;

export function Faqs({ list, title }) {
  if (!list || !list.length) return null;
  return (
    <section className="w sec faq"><div className="fqh"><h2><Hl s={title} /></h2></div>
      <div className="fq">{list.map((x, i) => <details key={i}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div></section>
  );
}

export function Cta({ C }) {
  const S = C.site, H = S.home;
  return (
    <section className="w sec"><div className="cta"><div><h2><Hl s={H.cta_title} /></h2><p>{H.cta_sub}</p></div>
      <a className="btn lg inv" href={bookUrl(S)} data-ev="schedule">{S.cta} {ARROW}</a></div></section>
  );
}

export function PostCard({ C, p, big }) {
  const img = p.cover || C.site.cover;
  return (
    <article className={'pcard' + (big ? ' big' : '')}>
      <a className="pim" href={C.p(`/blog/${p.slug}`)} tabIndex={-1} aria-hidden="true">{img ? <Pic src={img} alt="" width="800" height="500" loading="lazy" /> : <span className="pph" />}</a>
      <div className="pcb"><p className="meta"><span>{p.tag}</span><time dateTime={p.date}>{p.date}</time></p>
        <h3><a href={C.p(`/blog/${p.slug}`)} hrefLang="en">{p.title}</a></h3>
        {big ? <p className="mu">{p.desc}</p> : null}</div>
    </article>
  );
}

export const Feat = ({ f }) => <div className="feat"><h3>{f.t}</h3><p>{f.d}</p></div>;

export function Price({ t }) {
  const bd = String(t.price_bd || '').trim();
  return <p className="pr"><span className="p-usd">{t.price}<small>{t.per}</small></span><span className="p-bdt">{bd || t.price}<small>{bd ? t.per_bd || t.per : t.per}</small></span></p>;
}

export function Tiers({ C, sv }) {
  return (
    <div className="tiers">{sv.tiers.map((t, i) => {
      const n = sv.name + ' - ' + t.name;
      return (
        <article key={i} className={'tier' + (t.pop ? ' pop' : '')}>
          <div className="tt"><h3>{t.name}</h3>{t.pop ? <span className="bdg">{C.t('popular')}</span> : null}</div>
          <p className="mu">{t.desc}</p>
          <Price t={t} />
          <a className={'btn' + (t.pop ? '' : ' gh')} href={t.pay || C.p('/contact') + '?plan=' + encodeURIComponent(n)} data-ev="begin_checkout" data-p={n}
             {...(t.pay ? { target: '_blank', rel: 'noopener' } : {})}>{t.pay ? C.t('buy') : C.t('start')}</a>
          <ul>{t.features.map((f, j) => <li key={j}>{CHECK}<span>{f}</span></li>)}</ul>
        </article>
      );
    })}</div>
  );
}

export const latestPosts = (C, n) => sortedPosts(C).slice(0, n);
