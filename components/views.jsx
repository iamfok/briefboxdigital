import { Fragment } from 'react';
import { Shell, Hl, Faqs, Cta, PostCard, Feat, PageHead, Tiers, Price, Pic, Art, Arrow, iconOf, SKETCH, coverAlt, crumbs, faqLd, bookUrl, domain, latestPosts, CurrencySwitch, ContactTiles, withBrand, noPrice, onlyPrice } from '@/components/site';
import { Scene, Deco, hasScene } from '@/components/art';
import { sortedPosts } from '@/lib/content';

const bnNum = (C, n) => C.lang === 'bn' ? String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(n);
const two = n => (n < 10 ? '0' : '') + n;
const MAIN = s => s.group !== 'product';
// Drawing for a service; services added later in the admin get the general one.
const sceneOf = s => hasScene(s.slug) ? s.slug : 'ai-automation';
const Products = ({ C, list }) => list.length ? <div className="pl">{list.map(s => (
  <a key={s.slug} className="pd" href={C.p(`/services/${s.slug}`)}><span className="ic sm">{iconOf(s)}</span><span><b>{s.name}</b><small className="mu">{s.short}</small></span><Arrow /></a>))}</div> : null;

export function HomeView({ C }) {
  const S = C.site, H = S.home, SV = C.services, book = bookUrl(S), t = C.t;
  const main = SV.filter(MAIN);
  return (
    <Shell C={C} u="/" k="home" name={H.meta} ld={[faqLd(C.faqs.home)]}>
      <section className="hero3 w"><canvas className="net" data-net="" aria-hidden="true" /><span className="orb o1" /><span className="orb o2" /><button type="button" className="mob-m" data-motion="" data-on={t('pause')} data-off={t('play')} aria-label={t('pause')} title={t('pause')}><i /></button>
        <div className="hx">
          <h1><HeroTitle s={H.title} /></h1>
          <p className="lead">{H.sub}</p>
          <div className="row"><a className="btn lg" href={book} data-ev="schedule">{H.cta1} {UPRIGHT}</a><a className="btn lg gh" href="#services">{H.cta2} {DOWN}</a></div>
        </div>
        <HeroVisual C={C} main={main} />
      </section>

      {(H.ticker || []).length ? <div className="tk" aria-hidden="true"><div>{[0, 1].map(k => <p key={k}>{[...H.ticker, ...H.ticker].map((x, i) => <span key={i}>{x}</span>)}</p>)}</div></div> : null}

      {H.stats && H.stats.length ? <div className="w stats">{H.stats.slice(0, 4).map((x, i) => (
        <div key={i} className={'st' + (i === 3 ? ' dk' : '')}><span className="ic sm">{STAT_IC[i]}</span>{SKETCH['stat' + i]}<b>{x.n}</b><span>{x.l}</span></div>
      ))}</div> : null}

      {H.paths && H.paths.length ? <section className="w sec alt">
        <div className="sh"><p className="ey2">{H.path_label}</p><h2><Hl s={H.path_title} /></h2>{H.path_sub ? <p>{H.path_sub}</p> : null}</div>
        <div className="paths">{H.paths.slice(0, 2).map((x, i) => (
          <article key={i} className={'path' + (i === 0 ? ' dk' : '')}>{SKETCH['path' + i]}
            <h3>{x.t}</h3><p>{x.d}</p>
            <ul>{(x.items || []).map((it, j) => <li key={j}>{it}</li>)}</ul>
            {x.u ? <a className={'btn' + (i === 0 ? ' lav' : '')} href={C.p(x.u.split('#')[0]) + (x.u.includes('#') ? '#' + x.u.split('#')[1] : '')}>{x.cta} <Arrow /></a> : null}
          </article>
        ))}</div>
      </section> : null}

      <section id="services" className="w sec">
        <div className="sh"><p className="ey2">{H.svc_label}</p><h2><Hl s={H.svc_title} /></h2><p>{H.svc_sub}</p></div>
        <div className="srows">{main.map((s, i) => (
          <article key={s.slug} className={'srow r-' + sceneOf(s)}>
            <Scene k={sceneOf(s)} />
            <div><p className="tagl"><span className="ic sm">{iconOf(s)}</span>{s.name}</p>
              <h3><Hl s={s.hh || s.name} /></h3><p className="mu">{s.short}</p>
              <ul className="ticks">{(s.features || []).slice(0, 4).map((f, j) => <li key={j}><b>{f.t}</b><span>{f.d}</span></li>)}</ul>
              <a className="btn gh" href={C.p(`/services/${s.slug}`)}>{t('explore')} {s.name} <Arrow /></a></div>
          </article>
        ))}</div>
        {SV.some(x => !MAIN(x)) ? <div className="prods"><h3 className="ey">{t('aiProducts')}</h3><Products C={C} list={SV.filter(x => !MAIN(x))} /></div> : null}
      </section>

      <section className="w sec alt"><Deco l="arrow" r="box" />
        <div className="sh"><p className="ey2">{H.steps_label}</p><h2><Hl s={H.steps_title} /></h2></div>
        <ol className="steps">{H.steps.map((f, i) => <li key={i}><span className="no">{bnNum(C, two(i + 1))}</span><h3>{String(f.t).replace(/^[\d০-৯]+\.\s*/, '')}</h3><p>{f.d}</p></li>)}</ol>
      </section>

      <section className="w sec"><Deco l="dots" r="wave" />
        <div className="sh"><p className="ey2">{H.ex_label}</p><h2><Hl s={H.ex_title} /></h2>{H.ex_sub ? <p>{H.ex_sub}</p> : null}</div>
        <div className="exs">{H.examples.map((x, i) => <article key={i} className="ex"><Art k={main[i % main.length] ? main[i % main.length].slug : ''} /><h3>{x.t}</h3><p>{x.d}</p></article>)}</div>
      </section>

      <section className="w sec alt">
        <div className="sh"><h2><Hl s={H.why_title} /></h2></div>
        <div className="why">{H.why.map((f, i) => <div key={i} className="wy"><span className="dot" aria-hidden="true" /><h3>{f.t}</h3><p>{f.d}</p></div>)}</div>
      </section>

      {latestPosts(C, 3).length ? <section className="w sec">
        <div className="sh"><p className="ey2">{H.blog_label}</p><h2><Hl s={H.blog_title} /></h2><a className="more" href={C.p('/blog')}>{t('allPosts')} <Arrow /></a></div>
        <div className="posts">{latestPosts(C, 3).map(p => <PostCard key={p.slug} C={C} p={p} />)}</div>
      </section> : null}
      <Faqs list={C.faqs.home} title={H.faq_title} alt />
      <Cta C={C} />
    </Shell>
  );
}

// Hero heading: the *highlighted* words get the gradient and a hand-drawn underline that draws itself.
function HeroTitle({ s }) {
  const parts = String(s ?? '').split(/\*(.+?)\*/g);
  return <>{parts.map((p, i) => i % 2 ? <span key={i} className="g hl">{p}<svg className="ul" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 15 C 80 4, 200 2, 296 9" /></svg></span> : p)}</>;
}
const UPRIGHT = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>;
const DOWN = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>;
const HI = {
  pen: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.6z" /><path d="M14 6.5l3 3" /></svg>,
  layers: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l9 4.5-9 4.5-9-4.5z" /><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5" /></svg>,
  mega: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10v4h4l7 5V5L7 10z" /><path d="M18 9a4 4 0 0 1 0 6" /><path d="M6 14l1.5 5h3L9 14" /></svg>,
  code: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></svg>,
  mail: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></svg>,
  check: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  arrow: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
  cursor: <svg viewBox="0 0 24 24"><path d="M4 2l16 8-7 2-3 8z" fill="currentColor" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" /></svg>,
};
// The open AI box, drawn as SVG so it stays sharp and has its own colours in light and dark mode.
const AiBox = () => (
  <svg className="aibox" viewBox="0 0 330 395" aria-hidden="true">
    <defs>
      <linearGradient id="bxL" x1="0" y1="0" x2="1" y2="1"><stop className="bl1" /><stop offset="1" className="bl2" /></linearGradient>
      <linearGradient id="bxR" x1="0" y1="1" x2="1" y2="0"><stop className="br1" /><stop offset="1" className="br2" /></linearGradient>
      <linearGradient id="bxT" x1="0" y1="0" x2="1" y2=".6"><stop className="bt1" /><stop offset="1" className="bt2" /></linearGradient>
      <linearGradient id="bxE" x1="0" y1="0" x2="1" y2="0"><stop className="be1" /><stop offset=".55" className="be2" /><stop offset="1" className="be3" /></linearGradient>
      <radialGradient id="bxG" cx=".5" cy=".62" r=".6"><stop className="bg1" /><stop offset=".45" className="bg2" /><stop offset="1" className="bg3" /></radialGradient>
      <linearGradient id="bxB" x1="0" y1="1" x2="0" y2="0"><stop className="bb1" /><stop offset="1" className="bb2" /></linearGradient>
      <clipPath id="bxF"><path d="M165 226 285 171V277L165 332Z" /></clipPath>
    </defs>
    <g className="bx-pl"><path d="M165 278 285 333 165 388 45 333Z" /><path d="M165 252 285 307 165 362 45 307Z" /></g>
    <path className="bx-in" d="M165 116 285 171 165 226 45 171Z" fill="url(#bxG)" />
    <path className="bx-wall" d="M165 116V200" />
    <path className="bx-beam" d="M58 171 165 220 272 171 300 40H30Z" fill="url(#bxB)" />
    <path d="M45 171 165 226V332L45 277Z" fill="url(#bxL)" /><path d="M165 226 285 171V277L165 332Z" fill="url(#bxR)" />
    <g clipPath="url(#bxF)"><path className="bx-shine" d="M150 160h34v220h-34z" /></g>
    <path className="bx-ed" d="M45 171 165 226 285 171M165 226V332M45 171V277L165 332 285 277V171" stroke="url(#bxE)" />
    <path className="bx-ed thin" d="M45 171 165 116 285 171" stroke="url(#bxE)" />
    <text className="bx-t" transform="translate(225 273) skewY(-24.6)" textAnchor="middle">AI</text>
    <g className="bx-lid"><path d="M165 24 285 79V91L165 146 45 91V79Z" fill="url(#bxL)" /><path d="M165 24 285 79 165 134 45 79Z" fill="url(#bxT)" />
      <path className="bx-ed" d="M165 24 285 79 165 134 45 79ZM45 79V91L165 146 285 91V79M165 134V146" stroke="url(#bxE)" /></g>
  </svg>);
// The four service cards around the AI box, joined by lines that carry little pulses into the box.
// Each card links to its service; hovering one lights up its line.
const WIRES = ['M118 152 C118 222 160 250 214 250', 'M502 168 C502 228 452 252 404 252', 'M112 300 C112 262 160 252 214 266', 'M506 300 C506 262 458 252 404 266'];
function HeroVisual({ C, main }) {
  const card = (slug, k, icon, body) => {
    const nm = (main.find(x => x.slug === slug) || {}).name || '';
    return <a className={'hc ' + k} href={C.p('/services/' + slug)} aria-label={nm}>
      <span className="ht" aria-hidden="true"><i className="hic">{icon}</i>{nm}</span>{body}<span className="pin" /></a>;
  };
  return (
    <div className="hv" data-par="">
      <div className="hvi">
        <span className="dots" /><span className="halo" />
        <svg className="wires" viewBox="0 0 620 520" aria-hidden="true">
          {WIRES.map((d, i) => <g key={i} className={'wi' + (i + 1)}><path id={'w' + i} d={d} /><circle r="4" className="pulse"><animateMotion dur="2.6s" begin={-i * 0.65 + 's'} repeatCount="indefinite"><mpath href={'#w' + i} /></animateMotion></circle></g>)}
        </svg>
        <AiBox />
        <span className="spark s1" /><span className="spark s2" /><span className="spark s3" />
        {card('ai-automation', 'c1', HI.layers, <span className="flow2" aria-hidden="true"><img src="/assets/hero/avatar.webp" alt="" className="av" /><i className="ar">{HI.arrow}</i><i className="ml">{HI.mail}</i><i className="ar a2">{HI.arrow}</i><i className="ok">{HI.check}</i></span>)}
        {card('digital-marketing', 'c2', HI.mega, <span aria-hidden="true"><span className="roas"><b>4.2×</b> ROAS</span>
          <span className="bars2">{[18, 30, 42, 58, 76, 96].map((h, i) => <i key={i} style={{ '--h': h + '%', animationDelay: i * 0.12 + 's' }} />)}</span></span>)}
        {card('content', 'c3', HI.pen, <span className="fan" aria-hidden="true"><span className="pt f1"><img src="/assets/hero/shoe.webp" alt="" /></span><span className="pt f3" /><span className="pt f2"><img src="/assets/hero/model.webp" alt="" /></span></span>)}
        {card('web-development', 'c4', HI.code, <span className="brw" aria-hidden="true"><span className="bd"><i /><i /><i /></span><span className="scr"><img src="/assets/hero/site.webp" alt="" /></span><i className="ptr">{HI.cursor}</i></span>)}
      </div>
    </div>
  );
}

const STAT_IC = [
  <svg key="0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l9 4.5-9 4.5-9-4.5z" /><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5" /></svg>,
  <svg key="1" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></svg>,
  <svg key="2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M8 3v4M16 3v4M3.5 10h17" /></svg>,
  <svg key="3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" /></svg>,
];

export function ServicesHubView({ C }) {
  const S = C.site, hub = S.pg.hub, D = domain(S), t = C.t;
  const main = C.services.filter(MAIN), prod = C.services.filter(x => !MAIN(x));
  return (
    <Shell C={C} u="/services" k="hub" kind="CollectionPage" name={hub.h1} ld={[crumbs(D, [[t('home'), C.p('/')], [t('services'), C.p('/services')]]),
      { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: C.services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: D + C.p('/services/' + s.slug) })) }]}>
      <PageHead C={C} h1={hub.h1} intro={hub.intro} img={hub.cover} alt={hub.cover_alt} />
      <section className="w sec"><Deco l="box" r="plus" />
        <div className="hubs">{main.map((s, i) => (
          <a key={s.slug} className="hub" href={C.p(`/services/${s.slug}`)}><Scene k={sceneOf(s)} />
            <div><h2 className="h3">{s.name}</h2><p>{s.short}</p>
              <p className="tags">{(s.features || []).slice(0, 3).map((f, j) => <span key={j}>{f.t}</span>)}</p>
              <span className="more">{t('insideSvc')} <Arrow /></span></div></a>
        ))}</div>
      </section>
      <section className="w sec alt">
        <div className="sh"><h2><Hl s={t('fitT')} /></h2><p>{t('fitSub')}</p></div>
        <ol className="path4">{t('fit').map((x, i) => { const sv = C.services.find(q => q.slug === x.k); return <li key={i}><span className="no">{bnNum(C, i + 1)}</span><h3>{x.t}</h3><p>{x.d}</p>{sv ? <a className="more" href={C.p('/services/' + sv.slug)}>{sv.name} <Arrow /></a> : null}</li>; })}</ol>
      </section>
      {prod.length ? <section className="w sec"><Deco l="dots" r="ring" /><div className="sh"><h2>{t('aiProducts')}</h2></div><Products C={C} list={prod} /></section> : null}
      <Cta C={C} />
    </Shell>
  );
}

// Numbers from "$1,190" or "৳1,49,000"; Bangla pages describe taka prices, English pages dollar prices.
const num = v => Number(String(v || '').replace(/[^\d.]/g, ''));
const curOf = C => C.lang === 'bn' ? 'BDT' : 'USD';
const tierPrice = (C, t) => num(C.lang === 'bn' ? t.price_bd || '' : t.price);
export const serviceLd = (C, s) => {
  const S = C.site, D = domain(S), u = C.p('/services/' + s.slug);
  return [crumbs(D, [[C.t('home'), C.p('/')], [C.t('services'), C.p('/services')], [s.name, u]]),
    { '@context': 'https://schema.org', '@type': 'Service', '@id': D + u + '#service', name: s.name, serviceType: s.name, description: noPrice(s.meta) || s.short, url: D + u, provider: { '@id': D + '/#organization' }, areaServed: C.lang === 'bn' ? ['Bangladesh'] : ['Bangladesh', 'United States', 'United Kingdom', 'Europe'],
      hasOfferCatalog: { '@type': 'OfferCatalog', name: s.name, itemListElement: s.features.map(f => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: f.t, description: f.d } })) } },
    faqLd(s.faq)];
};

// How each service page lays out its features, so the pages do not look alike.
const LOOK = { 'ai-automation': 'flow', 'digital-marketing': 'board', content: 'rule', 'web-development': 'bento', 'ai-lead-qualifier': 'board', 'ai-appointment-booking': 'flow', 'ai-hr-automation': 'rule', 'social-media-automation': 'bento' };
const DECO = { 'ai-automation': ['plus', 'box'], 'digital-marketing': ['arrow', 'ring'], content: ['wave', 'star'], 'web-development': ['box', 'dots'], 'ai-lead-qualifier': ['ring', 'arrow'], 'ai-appointment-booking': ['dots', 'plus'], 'ai-hr-automation': ['star', 'wave'], 'social-media-automation': ['star', 'ring'] };

export function ServiceView({ C, s }) {
  const S = C.site, u = '/services/' + s.slug, book = bookUrl(S), t = C.t;
  const rel = sortedPosts(C).filter(p => p.service === s.slug);
  const notes = (s.sections || []).map(x => ({ h: x.h, p: noPrice(x.p) })).filter(x => x.p), lead = notes.slice(0, notes.length === 2 ? 2 : 1), rest = notes.slice(lead.length);
  const [dl, dr] = DECO[s.slug] || ['ring', 'plus'];
  return (
    <Shell C={C} u={u} k={s.slug} name={s.h1} ld={serviceLd(C, s)}>
      <PageHead C={C} h1={s.h1} intro={s.intro || s.short} img={s.cover} alt={s.cover_alt}>
        <div className="row"><a className="btn" href={book} data-ev="schedule">{S.cta} <Arrow /></a><a className="btn gh" href="#included">{t('insideSvc')}</a></div>
      </PageHead>
      <section className="w sec split">
        <Scene k={sceneOf(s)} />
        <div><p className="tagl"><span className="ic sm">{iconOf(s)}</span>{s.name}</p><h2><Hl s={s.hh || s.name} /></h2>
          {lead.length ? lead.map((x, i) => <Fragment key={i}><h3>{x.h}</h3><p className="mu">{x.p}</p></Fragment>) : <p className="mu">{s.short}</p>}</div>
      </section>
      <section id="included" className="w sec alt"><Deco l={dl} r={dr} />
        <div className="sh"><h2><Hl s={t('included')} /></h2></div>
        <div className={'feats fx-' + (LOOK[s.slug] || 'flow')}>{s.features.map((f, i) => <Feat key={i} f={f} />)}</div>
      </section>
      <section className="w sec">
        <div className="sh"><h2><Hl s={t('process')} /></h2></div>
        <ol className="steps line">{s.process.map((x, i) => <li key={i}><span className="no">{bnNum(C, two(i + 1))}</span><h3>{x.t}</h3><p>{x.d}</p></li>)}</ol>
      </section>
      {rest.length ? <section className="w sec alt"><Deco l={dr} r={dl} />
        <div className="sh"><h2><Hl s={t('know')} /></h2></div>
        <div className="notes">{rest.map((x, i) => <div key={i} className="note1"><h3>{x.h}</h3><p>{x.p}</p></div>)}</div>
      </section> : null}
      <Faqs list={s.faq} title={s.name + ' *' + t('faq') + '*'} alt={!rest.length} />
      <section className="w sec tight"><div className="nudge"><p>{t('priceNote')}</p><a className="btn gh" href={C.p('/pricing') + '#' + s.slug}>{t('seePrices')} <Arrow /></a></div></section>
      {rel.length ? <section className="w sec alt"><div className="sh"><h2><Hl s={t('related')} /></h2></div><div className="posts">{rel.map(p => <PostCard key={p.slug} C={C} p={p} />)}</div></section> : null}
      <section className="w sec tight others"><h2 className="ey">{t('other')}</h2>
        <div className="chips">{C.services.filter(x => x.slug !== s.slug).map(x => <a key={x.slug} className="chip" href={C.p(`/services/${x.slug}`)}>{x.name}</a>)}</div></section>
      <Cta C={C} />
    </Shell>
  );
}

// Pricing: four tabs (AI automation with the AI products, marketing, content, web). Without JavaScript every tab shows.
const groupOf = s => MAIN(s) ? s.slug : 'ai-automation';
export function PricingView({ C }) {
  const S = C.site, pr = S.pg.pricing, D = domain(S), SV = C.services, t = C.t;
  const offers = SV.flatMap(s => s.tiers.filter(x => tierPrice(C, x) > 0).map(x => ({ '@type': 'Offer', name: s.name + ' - ' + x.name, price: String(tierPrice(C, x)), priceCurrency: curOf(C), description: x.features.join(', ') })));
  const ld = [crumbs(D, [[t('home'), C.p('/')], [t('pricing'), C.p('/pricing')]]), faqLd(C.faqs.pricing),
    { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: offers.map((o, i) => ({ '@type': 'ListItem', position: i + 1, item: o })) }];
  const tabs = SV.filter(MAIN);
  return (
    <Shell C={C} u="/pricing" k="pricing" name={pr.h1} ld={ld}>
      <PageHead C={C} h1={pr.h1} intro={t('pkgNote')} img={pr.cover} alt={pr.cover_alt}><div className="curbox"><span className="mu">{t('cur')}</span><CurrencySwitch C={C} /></div></PageHead>
      <div className="tabs w" role="tablist" aria-label={t('pricing')} data-tabs="">
        {tabs.map((g, i) => <button key={g.slug} type="button" role="tab" id={'tab-' + g.slug} aria-controls={'grp-' + g.slug} aria-selected={i === 0} data-tab={g.slug}>
          <span className="ic sm">{iconOf(g)}</span>{g.name}</button>)}
      </div>
      {tabs.map(g => (
        <div key={g.slug} className="grp" role="tabpanel" id={'grp-' + g.slug} aria-labelledby={'tab-' + g.slug} data-grp={g.slug}>
          {SV.filter(s => groupOf(s) === g.slug).map(s => (
            <section key={s.slug} id={s.slug} className="w sec tight psec">
              <div className="sh"><h2>{s.name}</h2><p>{s.short}</p><a className="more" href={C.p(`/services/${s.slug}`)}>{t('aboutSvc')}</a></div>
              <Tiers C={C} sv={s} />
              {(x => x ? <p className="extra"><b>{t('extras')}:</b> {x}</p> : null)((s.sections || []).map(x => onlyPrice(x.p)).filter(Boolean).join(' '))}
            </section>
          ))}
        </div>
      ))}
      <section className="w sec tight"><div className="terms"><p>{pr.intro}</p><p>{pr.note}</p></div></section>
      <Faqs list={C.faqs.pricing} title={t('pricingFaq')} alt />
      <Cta C={C} />
    </Shell>
  );
}

export function BlogView({ C }) {
  const S = C.site, bl = S.pg.blog, D = domain(S), t = C.t, all = sortedPosts(C);
  return (
    <Shell C={C} u="/blog" k="blog" kind="CollectionPage" name={bl.h1} ld={[{ '@context': 'https://schema.org', '@type': 'Blog', name: bl.title, url: D + C.p('/blog'), publisher: { '@id': D + '/#organization' }, blogPost: all.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: D + '/blog/' + p.slug, datePublished: p.date })) }, crumbs(D, [[t('home'), C.p('/')], [t('blog'), C.p('/blog')]]), faqLd(C.faqs.blog)]}>
      <PageHead C={C} h1={bl.h1} intro={bl.intro} img={bl.cover} alt={bl.cover_alt} />
      <section className="w sec"><Deco l="wave" r="star" />
        {all[0] ? <PostCard C={C} p={all[0]} big h="h2" /> : null}
        <div className="posts">{all.slice(1).map(p => <PostCard key={p.slug} C={C} p={p} h="h2" />)}</div>
      </section>
      <Faqs list={C.faqs.blog} title={t('blogFaq')} alt />
      <Cta C={C} />
    </Shell>
  );
}

export const postTitle = (S, p) => p.seo_title || ((p.title + ' | ' + S.brand).length <= 60 ? p.title + ' | ' + S.brand : p.title);

// Blog/page HTML: every <img> gets lazy loading, and alt text from the Media Library when it has none.
export function bodyHtml(C, html) {
  return String(html || '').replace(/<img\b([^>]*)>/gi, (m, a) => {
    const src = (a.match(/\bsrc=["']([^"']+)/i) || [])[1] || '';
    if (!/\balt=/i.test(a)) a += ` alt="${String((C.mediaAlt || {})[src] || '').replace(/"/g, '&quot;')}"`;
    if (!/\bloading=/i.test(a)) a += ' loading="lazy"';
    if (!/\bdecoding=/i.test(a)) a += ' decoding="async"';
    return `<img${a}>`;
  }).replace(/<table\b/gi, '<div class="tbl"><table').replace(/<\/table>/gi, '</table></div>');
}

// Page text cut at its <h2> headings: used for the contents list and for the About page's sections.
const strip = h => String(h || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').trim();
function parts(html) {
  const a = String(html || '').split(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
  const list = [];
  for (let i = 1; i < a.length; i += 2) list.push({ id: 's' + (i + 1) / 2, h: strip(a[i]), html: a[i + 1] || '' });
  return { intro: a[0] || '', list };
}
const anchored = html => { let i = 0; return String(html || '').replace(/<h2\b(?![^>]*\bid=)/gi, () => `<h2 id="s${++i}"`); };
const Toc = ({ C, html }) => { const l = parts(html).list; return l.length > 2 && !/<h2\b[^>]*\bid=/i.test(html) ? <nav className="toc" aria-label={C.t('toc')}><p>{C.t('toc')}</p><ol>{l.map(x => <li key={x.id}><a href={'#' + x.id}>{x.h}</a></li>)}</ol></nav> : null; };

export function PostView({ C, p }) {
  const S = C.site, D = domain(S), u = '/blog/' + p.slug, t = C.t;
  const sv = C.services.find(x => x.slug === p.service), words = strip(p.body).split(/\s+/).length, mins = Math.max(1, Math.round(words / 200));
  const more = sortedPosts(C).filter(x => x.slug !== p.slug).slice(0, 3);
  const ld = [crumbs(D, [[t('home'), C.p('/')], [t('blog'), C.p('/blog')], [p.title, C.p(u)]]),
    { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.updated || p.date, wordCount: words, inLanguage: 'en', articleSection: p.tag || undefined,
      image: D + (p.cover && p.cover.startsWith('/') ? p.cover : '/assets/og.png'), mainEntityOfPage: D + u, author: { '@type': 'Organization', '@id': D + '/#organization', name: S.brand, url: D },
      publisher: { '@type': 'Organization', '@id': D + '/#organization', name: S.brand, logo: { '@type': 'ImageObject', url: D + S.logo.full } }, ...(sv ? { about: { '@type': 'Service', name: sv.name, url: D + '/services/' + sv.slug } } : {}) }];
  const upd = p.updated && p.updated !== p.date;
  return (
    <Shell C={C} u={u} k="post" name={p.title} ld={ld}>
      <article className="post" lang={C.lang === 'bn' ? 'en' : undefined}>
        <PageHead C={C} h1={p.title} intro={p.desc} img={p.cover} alt={p.cover_alt}
          top={<p className="meta"><a href={C.p('/blog')}>{t('blog')}</a>{p.tag ? <span>{p.tag}</span> : null}{upd ? <span>{t('upd')} <time dateTime={p.updated}>{p.updated}</time></span> : <time dateTime={p.date}>{p.date}</time>}<span>{bnNum(C, mins)} {t('min')}</span></p>} />
        <div className="w doc"><Toc C={C} html={p.body} />
          <div><div className="prose" dangerouslySetInnerHTML={{ __html: anchored(bodyHtml(C, p.body)) }} />
            {sv ? <aside className="relsv"><span className="ic">{iconOf(sv)}</span><div><small>{t('relSvc')}</small><h2 className="h3">{sv.name}</h2><p>{sv.short}</p></div><a className="btn" href={C.p(`/services/${sv.slug}`)}>{t('insideSvc')} <Arrow /></a></aside> : null}</div></div>
      </article>
      {more.length ? <section className="w sec alt"><div className="sh"><h2><Hl s={t('more')} /></h2></div><div className="posts">{more.map(x => <PostCard key={x.slug} C={C} p={x} />)}</div></section> : null}
      <Cta C={C} />
    </Shell>
  );
}

export function PageView({ C, p }) {
  const S = C.site, D = domain(S), u = '/' + p.slug, t = C.t, en = C.lang === 'bn' && p.en_only;
  if (p.slug === 'about') return <AboutView C={C} p={p} />;
  return (
    <Shell C={C} u={u} k="doc" name={p.title} ld={[crumbs(D, [[t('home'), C.p('/')], [p.title, C.p(u)]])]}>
      <PageHead C={C} h1={p.title} intro={p.desc} img={p.cover} alt={p.cover_alt} />
      <article className="w doc"><Toc C={C} html={p.body} />
        <div className="prose">{en ? <p className="rel">{t('enOnly')}</p> : null}
          <div lang={en ? 'en' : undefined} dangerouslySetInnerHTML={{ __html: anchored(bodyHtml(C, p.body)) }} /></div>
      </article>
    </Shell>
  );
}

// About: the page text (edited in the admin as one document) laid out as a story. A list with bold words becomes principle cards.
function AboutView({ C, p }) {
  const S = C.site, D = domain(S), t = C.t, { intro, list } = parts(bodyHtml(C, p.body));
  const cards = h => [...h.matchAll(/<li\b[^>]*>\s*<(?:strong|b)>([\s\S]*?)<\/(?:strong|b)>([\s\S]*?)<\/li>/gi)].map(m => ({ t: strip(m[1]).replace(/:$/, ''), d: m[2].replace(/^\s*:?\s*/, '') }));
  const val = list.find(x => cards(x.html).length > 1), story = list.filter(x => x !== val), last = story.length > 1 ? story.pop() : null;
  return (
    <Shell C={C} u="/about" k="about" kind="AboutPage" name={p.title} ld={[crumbs(D, [[t('home'), C.p('/')], [p.title, C.p('/about')]]), faqLd(C.faqs.about)]}>
      <PageHead C={C} h1={p.title} intro={p.desc} img={p.cover} alt={p.cover_alt} />
      <section className="w sec split">
        <Scene k="about" /><div className="statement" dangerouslySetInnerHTML={{ __html: intro }} />
        <dl className="facts">{t('facts').map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      {story.length ? <section className="w sec alt"><Deco l="wave" r="arrow" /><div className="story">{story.map((x, i) => (
        <div key={i}><span className="no">{bnNum(C, two(i + 1))}</span><h2>{x.h}</h2><div className="mu" dangerouslySetInnerHTML={{ __html: x.html }} /></div>))}</div></section> : null}
      {val ? <section className="w sec"><Deco l="star" r="ring" /><div className="sh"><h2>{val.h}</h2></div>
        <div className="vals">{cards(val.html).map((x, i) => <div key={i} className="val"><svg viewBox="0 0 60 60" fill="none" aria-hidden="true">{VAL[i % VAL.length]}</svg><h3>{x.t}</h3><p dangerouslySetInnerHTML={{ __html: x.d }} /></div>)}</div></section> : null}
      <section className="w sec alt"><div className="sh"><h2><Hl s={t('about4')} /></h2></div>
        <div className="scs">{C.services.filter(MAIN).map(s => <a key={s.slug} className="sc" href={C.p('/services/' + s.slug)}>{SKETCH[s.slug]}<h3>{s.name}</h3><p>{s.short}</p><span className="more">{t('insideSvc')} <Arrow /></span></a>)}</div></section>
      {last ? <section className="w sec"><div className="sh"><h2>{last.h}</h2><div className="lk2" dangerouslySetInnerHTML={{ __html: last.html }} /></div><ContactTiles C={C} /></section> : null}
      <Faqs list={C.faqs.about} title={t('aboutFaq')} alt />
      <Cta C={C} />
    </Shell>
  );
}
const VAL = [<Fragment key="0"><path d="M30 8l18 7v14c0 12-8 19-18 23-10-4-18-11-18-23V15z" /><path className="a" d="M22 30l6 6 11-13" /></Fragment>, <Fragment key="1"><circle cx="21" cy="30" r="11" /><path d="M32 30h20v9M44 30v7" /><circle className="a" cx="21" cy="30" r="3" /></Fragment>, <Fragment key="2"><rect x="13" y="26" width="34" height="25" rx="6" /><path d="M20 26v-6a10 10 0 0 1 20 0v6" /><path className="a" d="M30 36v7" /></Fragment>, <Fragment key="3"><path d="M6 30c12-20 36-20 48 0-12 20-36 20-48 0z" /><circle className="a" cx="30" cy="30" r="7" /></Fragment>];

const Opts = ({ list }) => <>{list.map(x => <option key={x}>{x}</option>)}</>;

// Rendered here, not by app.js: React removes elements it did not render itself.
const SLOTS = [9, 10, 11, 12, 13, 14, 15, 16, 17].map(h => two(h) + ':00');
export function ContactView({ C }) {
  const S = C.site, ct = S.pg.contact, D = domain(S), ep = S.forms.endpoint || '', t = C.t;
  const names = C.services.map(s => s.name);
  const hp = <input className="hp" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />;
  return (
    <Shell C={C} u="/contact" k="contact" kind="ContactPage" name={ct.h1} ld={[crumbs(D, [[t('home'), C.p('/')], [t('contact'), C.p('/contact')]])]}>
      <PageHead C={C} h1={ct.h1} intro={ct.intro} img={ct.cover} alt={ct.cover_alt} />
      <section className="w sec"><Deco l="plus" r="wave" /><ContactTiles C={C} /><div className="two">
        <form className="card" id="bk" data-form="" data-kind="Booking request" data-mail={S.email} method="post" action={ep}>
          <h2 className="h3">{t('book')}</h2>
          {S.book.url ? <><p><a className="btn" href={S.book.url} target="_blank" rel="noopener" data-ev="schedule">{t('bookNow')}</a></p><p className="mu sm">{t('orReq')}</p></> : null}
          {hp}<input type="hidden" name="_subject" defaultValue="Booking request" />
          <label>{t('name')}<input name="name" required autoComplete="name" /></label>
          <label>{t('mail')}<input name="email" type="email" required autoComplete="email" /></label>
          <label>{t('service')}<select name="service"><Opts list={[...names, t('notSure')]} /></select></label>
          <label>{t('tz')}<select name="timezone"><Opts list={t('tzList')} /></select></label>
          <label>{t('date')}<input name="date" type="date" required data-today="" /></label>
          <div className="fld" role="group" aria-labelledby="slot-l"><span id="slot-l">{t('time')}</span><span className="slots" data-slots="">{SLOTS.map(v => <button key={v} type="button" aria-pressed="false">{v}</button>)}</span><input type="hidden" name="time" /></div>
          <button className="btn" type="submit">{t('reqBook')}</button>
        </form>
        <form className="card" id="cf" data-form="" data-kind="Message" data-mail={S.email} method="post" action={ep}>
          <h2 className="h3">{t('send')}</h2>
          {hp}<input type="hidden" name="_subject" defaultValue="New website message" />
          <label>{t('name')}<input name="name" required autoComplete="name" /></label>
          <label>{t('mail')}<input name="email" type="email" required autoComplete="email" /></label>
          <label>{t('service')}<select name="service"><Opts list={[...names, t('else')]} /></select></label>
          <label>{t('msg')}<textarea name="message" rows={6} required /></label>
          <button className="btn" type="submit" >{t('sendBtn')}</button>
        </form>
      </div></section>
      <section className="w sec alt split">
        <Scene k="contact" />
        <div><h2><Hl s={t('nextT')} /></h2><ol className="nexts">{t('next').map((x, i) => <li key={i}><span className="no">{bnNum(C, i + 1)}</span><div><h3>{x.t}</h3><p>{x.d}</p></div></li>)}</ol></div>
      </section>
      <Faqs list={C.faqs.home.slice(0, 4)} title={S.home.faq_title} />
    </Shell>
  );
}

export function NotFoundView({ C }) {
  return (
    <Shell C={C} u="/404">
      <section className="w sec nf"><Scene k="lost" /><h1>{C.t('nf')}</h1><p className="lead mu">{C.t('nfSub')}</p><a className="btn" href={C.p('/')}>{C.t('back')}</a></section>
    </Shell>
  );
}
