// Building blocks of the public website. Same markup and classes as the old static build,
// so /assets/style.css and /assets/app.js work unchanged.
import { sortedPosts } from '@/lib/content';
import { withLang, stripLang } from '@/lib/i18n';

export const ASSET_V = '20261224';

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

function NavLink({ n, act, C }) {
  return <a href={C.p(n.u)} aria-current={act(n.u) ? 'page' : undefined}>{n.t}</a>;
}
const SUN = <svg className="sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
const MOON = <svg className="moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>;
// Runs before the page paints: light or dark (visitor's choice, else their device), language and currency.
const boot = (lang, cur) => `(function(){var d=document.documentElement,t;try{t=localStorage.getItem('bb_theme')}catch(e){}if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';d.setAttribute('data-theme',t);d.setAttribute('lang','${lang === 'bn' ? 'bn' : 'en'}');d.setAttribute('data-cur','${cur === 'bdt' ? 'bdt' : 'usd'}')})()`;

// Switch between $ and ৳ (remembered for a year).
export function CurrencySwitch({ C }) {
  return (
    <div className="curbar"><span className="mu sm">{C.t('cur')}</span>
      <div className="cur" role="group" aria-label={C.t('cur')}>
        <button type="button" data-cur="bdt" aria-pressed={C.cur === 'bdt'}>৳ BDT</button>
        <button type="button" data-cur="usd" aria-pressed={C.cur !== 'bdt'}>$ USD</button>
      </div>
      <span className="mu sm"><span className="p-bdt">{C.t('curBdt')}</span><span className="p-usd">{C.t('curUsd')}</span></span>
    </div>
  );
}

// Header, footer, cookie banner, tracking. Every page is wrapped in this.
export function Shell({ C, u, ld = [], children }) {
  const S = C.site, D = domain(S), T = S.theme, L = S.logo, book = bookUrl(S), t = C.t;
  const act = x => u === x || (x !== '/' && u.startsWith(x + '/'));
  const headDark = darkOf(L.head, L.head_dark, '/assets/logo-h.png', '/assets/logo-h-dark.png');
  const fullDark = darkOf(L.full, L.full_dark, '/assets/logo.png', '/assets/logo-dark.png');
  const other = C.lang === 'bn' ? stripLang(withLang('bn', u)) : withLang('bn', u === '/404' ? '/' : u);
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: S.brand, url: D, ...(C.lang === 'bn' ? { inLanguage: 'bn' } : {}), logo: D + L.full, email: S.email, sameAs: (S.social || []).map(s => s.u) };
  if (S.phone) org.telephone = S.phone;
  if (S.address) org.address = { '@type': 'PostalAddress', streetAddress: S.address, ...(S.city ? { addressLocality: S.city } : {}), ...(S.country ? { addressCountry: S.country } : {}) };
  const graph = [org, ...(u === '/' ? [{ '@context': 'https://schema.org', '@type': 'WebSite', name: S.brand, url: D }] : []), ...ld].filter(Boolean);
  const vars = `:root{--bg:${T.bg};--c1:${T.c1};--c2:${T.c2};--c3:${T.c3}}`.replace(/</g, '');
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: boot(C.lang, C.cur) }} />
      <link rel="stylesheet" href={`/assets/style.css?v=${ASSET_V}`} precedence="default" />
      <style dangerouslySetInnerHTML={{ __html: vars }} />
      <JsonLd data={graph} />
      <a className="skip" href="#main">{t('skip')}</a>
      <header className="nav"><div className="w nv">
        <a className="logo" href={C.p('/')}><Pic className="lg-l" src={L.head} alt={`${S.brand} logo`} width={L.hw} height={L.hh} fetchPriority="high" /><Pic className="lg-d" src={headDark} alt={`${S.brand} logo`} width={L.hw} height={L.hh} /></a>
        <input type="checkbox" id="mt" hidden />
        <nav className="nl" aria-label="Main">
          {(S.nav || []).map((n, i) => n.children && n.children.length
            ? <div className="dd" key={i}><NavLink C={C} n={n} act={x => u === x || n.children.some(c => act(c.u))} /><span className="car" aria-hidden="true">▾</span>
                <div className="dm">{n.children.map((c, j) => <NavLink C={C} key={j} n={c} act={act} />)}</div></div>
            : <NavLink C={C} key={i} n={n} act={act} />)}
        </nav>
        <div className="tg">
          <a className="tb" href={other} hrefLang={C.lang === 'bn' ? 'en' : 'bn'} lang={C.lang === 'bn' ? 'en' : 'bn'} title={t('langLabel')} aria-label={t('langLabel')}>{t('lang')}</a>
          <button type="button" className="tb" data-theme-tg="" title={t('theme')} aria-label={t('theme')}>{MOON}{SUN}</button>
        </div>
        <label className="bur" htmlFor="mt" aria-label={t('menu')}>☰</label>
        <a className="btn sm" href={book} data-ev="schedule">{S.cta}</a>
      </div></header>
      <main id="main">{children}</main>
      <footer className="ft"><div className="w">
        <div className="fg">
          <div>
            <a href={C.p('/')} aria-label={`${S.brand} home`}><Pic className="lg-l" src={L.full} alt={S.brand} width={L.fw} height={L.fh} loading="lazy" style={{ width: 190, height: 'auto' }} /><Pic className="lg-d" src={fullDark} alt={S.brand} width={L.fw} height={L.fh} loading="lazy" style={{ width: 190, height: 'auto' }} /></a>
            <p className="mu">{S.footer.about}</p>
            <p className="mu sm">
              <a href={`mailto:${S.email}`}>{S.email}</a>
              {S.phone ? <> · <a href={`tel:${String(S.phone).replace(/[^+\d]/g, '')}`}>{S.phone}</a></> : null}
              {S.address ? <><br />{S.address}</> : null}
            </p>
            <div className="so">{(S.social || []).map((s, i) =>
              <a key={i} href={s.u} target="_blank" rel="noopener noreferrer me" aria-label={s.n} style={{ background: s.c }}>{s.i}</a>)}</div>
          </div>
          {S.footer.cols.map((c, i) => <div key={i}><h3>{c.title}</h3>{(c.links || []).map((l, j) => <NavLink C={C} key={j} n={l} act={act} />)}</div>)}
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

export function Cover({ S, C, tag, h1, intro, img, alt, children }) {
  const own = !!img;
  img = img || S.cover || '';
  return (
    <header className={'cv' + (img ? ' has' : '')}>
      {img ? <Pic className="cvi" src={img} alt={coverAlt(C, img, own ? alt : S.cover_alt, h1)} width="1600" height="900" fetchPriority="high" /> : null}
      <div className="w cvt">
        {tag ? <span className="tag">{tag}</span> : null}
        <h1><Hl s={h1} /></h1>
        {intro ? <p className="lead mu">{intro}</p> : null}
        {children}
      </div>
    </header>
  );
}

export function Faqs({ list, title }) {
  if (!list || !list.length) return null;
  return (
    <section className="w sec faq"><h2><Hl s={title} /></h2>
      <div className="fq">{list.map((x, i) => <details key={i}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div></section>
  );
}

export function Cta({ C }) {
  const S = C.site, H = S.home;
  return (
    <section className="w sec"><div className="cta"><h2><Hl s={H.cta_title} /></h2><p className="mu">{H.cta_sub}</p>
      <a className="btn" href={bookUrl(S)} data-ev="schedule">{S.cta}</a></div></section>
  );
}

export function PostCard({ C, p }) {
  return (
    <article className="card"><span className="tag">{p.tag}</span><h3><a href={C.p(`/blog/${p.slug}`)} hrefLang="en">{p.title}</a></h3>
      <p className="mu">{p.desc}</p><time className="mu sm" dateTime={p.date}>{p.date}</time></article>
  );
}

export const Feat = ({ f }) => <div className="card"><h3>{f.t}</h3><p className="mu">{f.d}</p></div>;

export function Tiers({ C, sv }) {
  return (
    <div className="tiers">{sv.tiers.map((t, i) => {
      const n = sv.name + ' - ' + t.name, bd = String(t.price_bd || '').trim();
      return (
        <article key={i} className={'tier' + (t.pop ? ' pop' : '')}>
          {t.pop ? <span className="bdg">{C.t('popular')}</span> : null}
          <h3>{t.name}</h3><p className="mu">{t.desc}</p>
          <p className="pr"><span className="p-usd">{t.price}<small>{t.per}</small></span><span className="p-bdt">{bd || t.price}<small>{bd ? t.per_bd || t.per : t.per}</small></span></p>
          <ul>{t.features.map((f, j) => <li key={j}>{f}</li>)}</ul>
          <a className={'btn' + (t.pop ? '' : ' gh')} href={t.pay || C.p('/contact') + '?plan=' + encodeURIComponent(n)} data-ev="begin_checkout" data-p={n}
             {...(t.pay ? { target: '_blank', rel: 'noopener' } : {})}>{t.pay ? C.t('buy') : C.t('start')}</a>
        </article>
      );
    })}</div>
  );
}

export function Ring({ items }) {
  return <>{(items || []).map((t, i) => {
    const g = i / items.length * 6.2832 + .6;
    return <span key={i} className="a" style={{ left: (50 + 50 * Math.cos(g)).toFixed(1) + '%', top: (50 + 50 * Math.sin(g)).toFixed(1) + '%' }}><span className="ch">{t}</span></span>;
  })}</>;
}

export const FLOW = ['Lead', 'AI qualify', 'CRM', 'Follow-up', 'Booking'];
export const latestPosts = (C, n) => sortedPosts(C).slice(0, n);
