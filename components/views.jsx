import { Fragment } from 'react';
import { Shell, Hl, Faqs, Cta, PostCard, Feat, PageHead, Tiers, Price, Pic, Art, Arrow, iconOf, SKETCH, coverAlt, crumbs, faqLd, bookUrl, domain, latestPosts, CurrencySwitch } from '@/components/site';
import { sortedPosts } from '@/lib/content';

const bnNum = (C, n) => C.lang === 'bn' ? String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(n);
const two = n => (n < 10 ? '0' : '') + n;
const MAIN = s => s.group !== 'product';
// Starting price of a service in both currencies (hidden one is switched by the ৳/$ buttons).
const From = ({ s }) => <><span className="p-usd">{s.from}</span><span className="p-bdt">{s.from_bd || s.from}</span></>;

export function HomeView({ C }) {
  const S = C.site, H = S.home, SV = C.services, book = bookUrl(S), t = C.t;
  const main = SV.filter(MAIN), prod = SV.filter(x => !MAIN(x));
  const ring = [...(H.ring1 || []), ...(H.ring2 || [])].slice(0, 5);
  const hp = <input className="hp" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />;
  return (
    <Shell C={C} u="/" ld={[faqLd(C.faqs.home)]}>
      <section className="nite">
        <div className="stars" aria-hidden="true" />
        <div className="w hero2">
          <div className="hx">
            {H.label ? <span className="pill"><i />{H.label}</span> : null}
            <h1><Hl s={H.title} /></h1>
            <p className="lead">{H.sub}</p>
            <div className="row"><a className="btn lg" href={book} data-ev="schedule">{H.cta1} <Arrow /></a><a className="btn lg ghl" href="#services">{H.cta2}</a></div>
          </div>
          <div className="hr">
            <div className="orb" aria-hidden="true">
              <span className="ov o1" /><span className="ov o2" /><span className="ov o3" />
              <span className="star0" />
              {ring.map((x, i) => <span key={i} className={'pl p' + (i + 1)}><b /><em>{x}</em></span>)}
            </div>
            <form className="gl" data-form="" data-kind="Growth plan request" data-mail={S.email} method="post" action={S.forms.endpoint || ''}>
              <p className="glh"><span className="ic sm">{iconOf({ slug: 'ai-automation' })}</span>{H.form_title}</p>
              {hp}<input type="hidden" name="_subject" defaultValue="Growth plan request" />
              <label>{t('service')}<select name="service">{main.concat(prod).map(x => <option key={x.slug}>{x.name}</option>)}<option>{t('notSure')}</option></select></label>
              <div className="g2"><label>{t('name')}<input name="name" required autoComplete="name" /></label>
                <label>{t('mail')}<input name="email" type="email" required autoComplete="email" /></label></div>
              <label>{t('wa')}<input name="phone" type="tel" autoComplete="tel" placeholder="+880" /></label>
              <button className="btn lav" type="submit" data-ev="generate_lead">{H.form_btn}</button>
              <p className="gln">{H.form_note}</p>
            </form>
          </div>
        </div>
      </section>

      {H.stats && H.stats.length ? <div className="w stats">{H.stats.slice(0, 4).map((x, i) => (
        <div key={i} className={'st' + (i === 3 ? ' dk' : '')}><span className="ic sm">{STAT_IC[i]}</span>{SKETCH['stat' + i]}<b>{x.n}</b><span>{x.l}</span></div>
      ))}</div> : null}

      {H.paths && H.paths.length ? <section className="w sec">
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
        <div className="sh ctr"><p className="ey2">{H.svc_label}</p><h2><Hl s={H.svc_title} /></h2><p>{H.svc_sub}</p></div>
        <div className="scs">{main.map(s => (
          <a key={s.slug} className="sc" href={C.p(`/services/${s.slug}`)}>{SKETCH[s.slug]}
            <h3>{s.name}</h3><p>{s.short}</p>
            <span className="sf"><span className="mu sm"><From s={s} /></span><Arrow /></span>
          </a>
        ))}</div>
      </section>

      <section className="w sec">
        <div className="sh"><p className="ey2">{H.steps_label}</p><h2><Hl s={H.steps_title} /></h2></div>
        <ol className="steps">{H.steps.map((f, i) => <li key={i}><span className="no">{bnNum(C, two(i + 1))}</span><h3>{String(f.t).replace(/^[\d০-৯]+\.\s*/, '')}</h3><p>{f.d}</p></li>)}</ol>
      </section>

      <section className="w sec">
        <div className="sh"><p className="ey2">{H.ex_label}</p><h2><Hl s={H.ex_title} /></h2>{H.ex_sub ? <p>{H.ex_sub}</p> : null}</div>
        <div className="exs">{H.examples.map((x, i) => <article key={i} className="ex"><Art k={main[i % main.length] ? main[i % main.length].slug : ''} /><h3>{x.t}</h3><p>{x.d}</p></article>)}</div>
      </section>

      <section className="w sec">
        <div className="sh"><h2><Hl s={H.why_title} /></h2></div>
        <div className="why">{H.why.map((f, i) => <div key={i} className="wy"><span className="dot" aria-hidden="true" /><h3>{f.t}</h3><p>{f.d}</p></div>)}</div>
      </section>

      {latestPosts(C, 3).length ? <section className="w sec">
        <div className="sh row2"><div><p className="ey2">{H.blog_label}</p><h2><Hl s={H.blog_title} /></h2></div><a className="more" href={C.p('/blog')}>{t('allPosts')} <Arrow /></a></div>
        <div className="posts">{latestPosts(C, 3).map(p => <PostCard key={p.slug} C={C} p={p} />)}</div>
      </section> : null}
      <Faqs list={C.faqs.home} title={H.faq_title} />
      <Cta C={C} />
    </Shell>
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
    <Shell C={C} u="/services" ld={[crumbs(D, [[t('home'), C.p('/')], [t('services'), C.p('/services')]])]}>
      <PageHead C={C} h1={hub.h1} intro={hub.intro} img={hub.cover} alt={hub.cover_alt} />
      <section className="w sec tight">
        <div className="scs">{main.map(s => (
          <a key={s.slug} className="sc" href={C.p(`/services/${s.slug}`)}>{SKETCH[s.slug]}<h2 className="h3">{s.name}</h2><p>{s.short}</p>
            <span className="sf"><span className="mu sm"><From s={s} /></span><Arrow /></span></a>
        ))}</div>
        {prod.length ? <div className="prods"><h2 className="ey">{t('aiProducts')}</h2><div className="pl">{prod.map(s => (
          <a key={s.slug} className="pd" href={C.p(`/services/${s.slug}`)}><span className="ic sm">{iconOf(s)}</span><span><b>{s.name}</b><small className="mu"><From s={s} /></small></span><Arrow /></a>
        ))}</div></div> : null}
      </section>
      <Cta C={C} />
    </Shell>
  );
}

// Numbers from "$1,190" or "৳1,49,000"; Bangla pages describe taka prices, English pages dollar prices.
const num = v => Number(String(v || '').replace(/[^\d.]/g, ''));
const curOf = C => C.lang === 'bn' ? 'BDT' : 'USD';
const tierPrice = (C, t) => num(C.lang === 'bn' ? t.price_bd || '' : t.price);
const prices = (C, s) => s.tiers.map(t => tierPrice(C, t)).filter(n => n > 0);
export const serviceLd = (C, s) => {
  const S = C.site, D = domain(S), u = C.p('/services/' + s.slug), ps = prices(C, s);
  return [crumbs(D, [[C.t('home'), C.p('/')], [C.t('services'), C.p('/services')], [s.name, u]]),
    { '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.meta, url: D + u, provider: { '@type': 'Organization', name: S.brand, url: D }, areaServed: C.lang === 'bn' ? ['Bangladesh'] : ['Bangladesh', 'United States', 'United Kingdom', 'Europe'],
      ...(ps.length ? { offers: { '@type': 'AggregateOffer', priceCurrency: curOf(C), lowPrice: Math.min(...ps), highPrice: Math.max(...ps), offerCount: ps.length } } : {}) },
    faqLd(s.faq)];
};

export function ServiceView({ C, s }) {
  const S = C.site, u = '/services/' + s.slug, book = bookUrl(S), t = C.t;
  const rel = sortedPosts(C).filter(p => p.service === s.slug);
  const art = MAIN(s) ? s.slug : 'ai-automation';
  return (
    <Shell C={C} u={u} ld={serviceLd(C, s)}>
      <PageHead C={C} h1={s.h1} intro={s.short} img={s.cover} alt={s.cover_alt} side={<div className="sart"><Art k={art} /></div>}>
        <div className="row"><a className="btn" href={book} data-ev="schedule">{S.cta} <Arrow /></a><a className="btn gh" href="#packages">{t('viewPricing')}</a></div>
      </PageHead>
      <section className="w sec tight"><p className="big">{s.intro}</p></section>
      <section className="w sec">
        <div className="sh"><h2><Hl s={t('included')} /></h2></div>
        <div className="feats">{s.features.map((f, i) => <Feat key={i} f={f} />)}</div>
      </section>
      <section className="w sec">
        <div className="sh"><h2><Hl s={t('process')} /></h2></div>
        <ol className="steps">{s.process.map((x, i) => <li key={i}><span className="no">{bnNum(C, two(i + 1))}</span><h3>{x.t}</h3><p>{x.d}</p></li>)}</ol>
      </section>
      <section id="packages" className="w sec">
        <div className="sh row2"><div><h2>{s.name} <span className="g">{t('packages')}</span></h2><p>{t('pkgNote')}</p></div><CurrencySwitch C={C} /></div>
        <Tiers C={C} sv={s} />
      </section>
      {s.sections && s.sections.length ? <section className="w sec">
        <div className="sh"><h2>{t('moreAbout')} {s.name}</h2></div>
        <div className="fq">{s.sections.map((x, i) => <details key={i}><summary>{x.h}</summary><p>{x.p}</p></details>)}</div>
      </section> : null}
      <Faqs list={s.faq} title={s.name + ' *' + t('faq') + '*'} />
      {rel.length ? <section className="w sec"><div className="sh"><h2><Hl s={t('related')} /></h2></div><div className="posts">{rel.map(p => <PostCard key={p.slug} C={C} p={p} />)}</div></section> : null}
      <section className="w sec tight"><p className="ey">{t('other')}</p>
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
    <Shell C={C} u="/pricing" ld={ld}>
      <PageHead C={C} h1={pr.h1} side={<div className="curbox"><span className="mu sm">{t('cur')}</span><CurrencySwitch C={C} /></div>} />
      <div className="tabs w" role="tablist" aria-label={t('pricing')} data-tabs="">
        {tabs.map((g, i) => <button key={g.slug} type="button" role="tab" id={'tab-' + g.slug} aria-controls={'grp-' + g.slug} aria-selected={i === 0} data-tab={g.slug}>
          <span className="ic sm">{iconOf(g)}</span>{g.name}</button>)}
      </div>
      {tabs.map(g => (
        <div key={g.slug} className="grp" role="tabpanel" id={'grp-' + g.slug} aria-labelledby={'tab-' + g.slug} data-grp={g.slug}>
          {SV.filter(s => groupOf(s) === g.slug).map(s => (
            <section key={s.slug} id={s.slug} className="w sec tight psec">
              <div className="sh row2"><div><h2>{s.name}</h2><p>{s.short}</p></div><a className="more" href={C.p(`/services/${s.slug}`)}>{t('aboutSvc')}</a></div>
              <Tiers C={C} sv={s} />
            </section>
          ))}
        </div>
      ))}
      <section className="w sec tight"><div className="terms"><p>{pr.intro}</p><p>{pr.note}</p></div></section>
      <Faqs list={C.faqs.pricing} title={t('pricingFaq')} />
      <Cta C={C} />
    </Shell>
  );
}

export function BlogView({ C }) {
  const S = C.site, bl = S.pg.blog, D = domain(S), t = C.t, all = sortedPosts(C);
  return (
    <Shell C={C} u="/blog" ld={[crumbs(D, [[t('home'), C.p('/')], [t('blog'), C.p('/blog')]]), faqLd(C.faqs.blog)]}>
      <PageHead C={C} h1={bl.h1} intro={bl.intro} />
      <section className="w sec tight">
        {all[0] ? <PostCard C={C} p={all[0]} big /> : null}
        <div className="posts">{all.slice(1).map(p => <PostCard key={p.slug} C={C} p={p} />)}</div>
      </section>
      <Faqs list={C.faqs.blog} title={t('blogFaq')} />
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

export function PostView({ C, p }) {
  const S = C.site, D = domain(S), u = '/blog/' + p.slug, t = C.t;
  const sv = C.services.find(x => x.slug === p.service);
  const more = sortedPosts(C).filter(x => x.slug !== p.slug).slice(0, 3);
  const ld = [crumbs(D, [[t('home'), C.p('/')], [t('blog'), C.p('/blog')], [p.title, C.p(u)]]),
    { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.updated || p.date,
      image: D + (p.cover && p.cover.startsWith('/') ? p.cover : '/assets/og.png'), mainEntityOfPage: D + u, author: { '@type': 'Organization', name: S.brand },
      publisher: { '@type': 'Organization', name: S.brand, logo: { '@type': 'ImageObject', url: D + S.logo.full } } }];
  return (
    <Shell C={C} u={u} ld={ld}>
      <article className="post" lang={C.lang === 'bn' ? 'en' : undefined}>
        <header className="w nar pth">
          <p className="meta"><a href={C.p('/blog')}>{t('blog')}</a>{p.tag ? <span>{p.tag}</span> : null}<time dateTime={p.date}>{p.date}</time></p>
          <h1>{p.title}</h1>
          {p.desc ? <p className="lead">{p.desc}</p> : null}
        </header>
        {p.cover ? <figure className="w pcov"><Pic src={p.cover} alt={coverAlt(C, p.cover, p.cover_alt, p.title)} width="1600" height="900" fetchPriority="high" /></figure> : null}
        <div className="w nar prose" dangerouslySetInnerHTML={{ __html: bodyHtml(C, p.body) }} />
        {sv ? <p className="w nar rel">{t('relSvc')} <a href={C.p(`/services/${sv.slug}`)}>{sv.name}</a> · <a href={C.p('/pricing') + `#${sv.slug}`}>{t('pricing')}</a></p> : null}
      </article>
      {more.length ? <section className="w sec"><div className="sh"><h2><Hl s={t('more')} /></h2></div><div className="posts">{more.map(x => <PostCard key={x.slug} C={C} p={x} />)}</div></section> : null}
      <Cta C={C} />
    </Shell>
  );
}

export function PageView({ C, p }) {
  const S = C.site, D = domain(S), u = '/' + p.slug, about = p.slug === 'about', t = C.t, en = C.lang === 'bn' && p.en_only;
  return (
    <Shell C={C} u={u} ld={[crumbs(D, [[t('home'), C.p('/')], [p.title, C.p(u)]])]}>
      <PageHead C={C} h1={p.title} intro={p.desc} img={p.cover} alt={p.cover_alt} />
      <article className="w nar sec tight prose">
        {en ? <p className="rel">{t('enOnly')}</p> : null}
        <div lang={en ? 'en' : undefined} dangerouslySetInnerHTML={{ __html: bodyHtml(C, p.body) }} />
        {about ? <><h2>{t('contactDetails')}</h2><p>{t('email')}: <a href={`mailto:${S.email}`}>{S.email}</a>{S.phone ? <><br />{t('phone')}: {S.phone}</> : null}{S.address ? <><br />{t('address')}: {S.address}</> : null}</p></> : null}
      </article>
      {about ? <Cta C={C} /> : null}
    </Shell>
  );
}

const Opts = ({ list }) => <>{list.map(x => <option key={x}>{x}</option>)}</>;

export function ContactView({ C }) {
  const S = C.site, ct = S.pg.contact, D = domain(S), ep = S.forms.endpoint || '', t = C.t;
  const names = C.services.map(s => s.name);
  const hp = <input className="hp" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />;
  return (
    <Shell C={C} u="/contact" ld={[crumbs(D, [[t('home'), C.p('/')], [t('contact'), C.p('/contact')]])]}>
      <PageHead C={C} h1={ct.h1} intro={ct.intro} img={ct.cover} alt={ct.cover_alt} />
      <section className="w sec tight"><div className="two">
        <form className="card" id="bk" data-form="" data-kind="Booking request" data-mail={S.email} method="post" action={ep}>
          <h2 className="h3">{t('book')}</h2>
          {S.book.url ? <><p><a className="btn" href={S.book.url} target="_blank" rel="noopener" data-ev="schedule">{t('bookNow')}</a></p><p className="mu sm">{t('orReq')}</p></> : null}
          {hp}<input type="hidden" name="_subject" defaultValue="Booking request" />
          <label>{t('name')}<input name="name" required autoComplete="name" /></label>
          <label>{t('mail')}<input name="email" type="email" required autoComplete="email" /></label>
          <label>{t('service')}<select name="service"><Opts list={[...names, t('notSure')]} /></select></label>
          <label>{t('tz')}<select name="timezone"><Opts list={t('tzList')} /></select></label>
          <label>{t('date')}<input name="date" type="date" required data-today="" /></label>
          <label>{t('time')}<span className="slots" data-slots="" /><input type="hidden" name="time" /></label>
          <button className="btn" type="submit">{t('reqBook')}</button>
        </form>
        <form className="card" id="cf" data-form="" data-kind="Message" data-mail={S.email} method="post" action={ep}>
          <h2 className="h3">{t('send')}</h2>
          {hp}<input type="hidden" name="_subject" defaultValue="New website message" />
          <label>{t('name')}<input name="name" required autoComplete="name" /></label>
          <label>{t('mail')}<input name="email" type="email" required autoComplete="email" /></label>
          <label>{t('service')}<select name="service"><Opts list={[...names, t('else')]} /></select></label>
          <label>{t('msg')}<textarea name="message" rows={6} required /></label>
          <button className="btn" type="submit" data-ev="generate_lead">{t('sendBtn')}</button>
        </form>
      </div></section>
    </Shell>
  );
}

export function NotFoundView({ C }) {
  return (
    <Shell C={C} u="/404">
      <section className="w sec nf"><h1>{C.t('nf')}</h1><p className="lead mu">{C.t('nfSub')}</p><a className="btn" href={C.p('/')}>{C.t('back')}</a></section>
    </Shell>
  );
}
