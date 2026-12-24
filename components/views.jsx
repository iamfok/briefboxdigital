import { Fragment } from 'react';
import { Shell, Hl, Faqs, Cta, PostCard, Feat, Ring, FLOW, Cover, Tiers, Pic, coverAlt, crumbs, faqLd, bookUrl, domain, latestPosts, CurrencySwitch } from '@/components/site';
import { sortedPosts } from '@/lib/content';

export function HomeView({ C }) {
  const S = C.site, H = S.home, SV = C.services, book = bookUrl(S);
  const ticker = [...H.ticker, ...H.ticker, ...H.ticker, ...H.ticker];
  return (
    <Shell C={C} u="/" ld={[faqLd(C.faqs.home)]}>
      <div className="hs">
        {H.cover ? <Pic className="cvi" src={H.cover} alt={coverAlt(C, H.cover, H.cover_alt, H.title)} width="1600" height="900" fetchPriority="high" /> : null}
        <canvas id="hb" aria-hidden="true" />
        <section className="w hero">
          <div>
            <span className="tag">{H.tag}</span>
            <h1><Hl s={H.title} /></h1>
            <p className="lead">{H.sub}</p>
            <div className="row"><a className="btn" href={book} data-ev="schedule">{H.cta1}</a><a className="btn gh" href="#services">{H.cta2}</a></div>
          </div>
          <div className="orbit" aria-hidden="true">
            <span className="ring r1"><Ring items={H.ring1} /></span>
            <span className="ring r2"><Ring items={H.ring2} /></span>
            <Pic className="core" src="/assets/mark.png" alt="" width="256" height="256" />
          </div>
        </section>
      </div>
      <div className="tk" aria-hidden="true"><div>{ticker.map((t, i) => <span key={i}>{t}</span>)}</div></div>

      <section id="services" className="w sec"><h2><Hl s={H.svc_title} /></h2><p className="mu">{H.svc_sub}</p>
        <div className="grid">{SV.map(s => (
          <article key={s.slug} className="card"><div className="ic">{s.icon}</div><h3><a href={C.p(`/services/${s.slug}`)}>{s.name}</a></h3>
            <p className="mu">{s.short}</p><p className="row"><a className="more" href={C.p(`/services/${s.slug}`)}>{C.t('learn')}</a></p></article>
        ))}</div>
      </section>

      {SV.filter(s => s.group !== 'product').map((s, i) => (
        <section key={s.slug} className={'w sec alt' + (i % 2 ? ' rev' : '')}>
          <div className="sp"><span className="tag">{s.name}</span><h2><Hl s={s.hh} /></h2><p className="mu">{s.short}</p>
            {s.slug === 'ai-automation' ? <div className="flow" aria-hidden="true">{FLOW.map((f, j) => <Fragment key={j}>{j ? <span className="ar">→</span> : null}<span className="node">{f}</span></Fragment>)}</div> : null}
            <a className="btn" href={C.p(`/services/${s.slug}`)}>{C.t('explore')} {s.name}</a></div>
          <div className="fgrid">{s.features.slice(0, 4).map((f, j) => <Feat key={j} f={f} />)}</div>
        </section>
      ))}

      <section className="w sec"><h2><Hl s={H.why_title} /></h2><div className="grid">{H.why.map((f, i) => <Feat key={i} f={f} />)}</div></section>
      <section className="w sec"><h2><Hl s={H.steps_title} /></h2><div className="grid">{H.steps.map((f, i) => <Feat key={i} f={f} />)}</div></section>
      <section className="w sec"><h2><Hl s={H.ex_title} /></h2><p className="mu">{H.ex_sub}</p>
        <div className="grid">{H.examples.map((x, i) => <div key={i} className="card"><div className="th" aria-hidden="true">✦</div><h3>{x.t}</h3><p className="mu">{x.d}</p></div>)}</div></section>
      <Faqs list={C.faqs.home} title={H.faq_title} />
      <section className="w sec"><h2><Hl s={H.blog_title} /></h2><div className="grid">{latestPosts(C, 3).map(p => <PostCard key={p.slug} C={C} p={p} />)}</div></section>
      <Cta C={C} />
    </Shell>
  );
}

export function ServicesHubView({ C }) {
  const S = C.site, hub = S.pg.hub, D = domain(S), t = C.t;
  return (
    <Shell C={C} u="/services" ld={[crumbs(D, [[t('home'), C.p('/')], [t('services'), C.p('/services')]])]}>
      <Cover S={S} tag={t('services')} h1={hub.h1} intro={hub.intro} img={hub.cover} alt={hub.cover_alt} C={C} />
      <section className="w sec"><div className="grid">{C.services.map(s => (
        <article key={s.slug} className="card"><div className="ic">{s.icon}</div><h2 className="h3"><a href={C.p(`/services/${s.slug}`)}>{s.name}</a></h2>
          <p className="mu">{s.short}</p><p className="row"><a className="more" href={C.p(`/services/${s.slug}`)}>{t('learn')}</a><a className="more" href={C.p('/pricing') + `#${s.slug}`}>{t('pricing')}</a></p></article>
      ))}</div></section>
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
  return (
    <Shell C={C} u={u} ld={serviceLd(C, s)}>
      <Cover S={S} tag={s.name} h1={s.h1} intro={s.intro} img={s.cover} alt={s.cover_alt} C={C}>
        <div className="row"><a className="btn" href={book} data-ev="schedule">{S.cta}</a><a className="btn gh" href={C.p('/pricing') + `#${s.slug}`}>{t('viewPricing')}</a></div>
      </Cover>
      <section className="w sec"><h2><Hl s={t('included')} /></h2><div className="grid">{s.features.map((f, i) => <Feat key={i} f={f} />)}</div></section>
      <section className="w sec prose wide">{s.sections.map((x, i) => <Fragment key={i}><h2>{x.h}</h2><p>{x.p}</p></Fragment>)}</section>
      <section className="w sec"><h2><Hl s={t('process')} /></h2>
        <div className="grid">{s.process.map((x, i) => <div key={i} className="card"><h3>{C.lang === 'bn' ? String(i + 1).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : i + 1}. {x.t}</h3><p className="mu">{x.d}</p></div>)}</div></section>
      <section className="w sec"><div className="cta"><h2>{t('packagesFor')} <span className="g">{s.name}</span></h2>
        <p className="mu">{t('pkgNote')} <span className="p-usd">{s.from}</span><span className="p-bdt">{s.from_bd || s.from}</span></p><a className="btn" href={C.p('/pricing') + `#${s.slug}`}>{t('compare')}</a></div></section>
      <Faqs list={s.faq} title={s.name + ' *' + t('faq') + '*'} />
      {rel.length ? <section className="w sec"><h2><Hl s={t('related')} /></h2><div className="grid">{rel.map(p => <PostCard key={p.slug} C={C} p={p} />)}</div></section> : null}
      <section className="w sec"><h2>{t('other')}</h2>
        <div className="row">{C.services.filter(x => x.slug !== s.slug).map(x => <a key={x.slug} className="btn gh sm" href={C.p(`/services/${x.slug}`)}>{x.name}</a>)}</div></section>
      <Cta C={C} />
    </Shell>
  );
}

export function PricingView({ C }) {
  const S = C.site, pr = S.pg.pricing, D = domain(S), SV = C.services, t = C.t;
  const offers = SV.flatMap(s => s.tiers.filter(x => tierPrice(C, x) > 0).map(x => ({ '@type': 'Offer', name: s.name + ' - ' + x.name, price: String(tierPrice(C, x)), priceCurrency: curOf(C), description: x.features.join(', ') })));
  const ld = [crumbs(D, [[t('home'), C.p('/')], [t('pricing'), C.p('/pricing')]]), faqLd(C.faqs.pricing),
    { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: offers.map((o, i) => ({ '@type': 'ListItem', position: i + 1, item: o })) }];
  return (
    <Shell C={C} u="/pricing" ld={ld}>
      <Cover S={S} tag={t('pricing')} h1={pr.h1} intro={pr.intro} img={pr.cover} alt={pr.cover_alt} C={C}>
        <CurrencySwitch C={C} />
        <div className="row chips">{SV.map(s => <a key={s.slug} className="btn gh sm" href={`#${s.slug}`}>{s.name}</a>)}</div>
      </Cover>
      {SV.map(s => (
        <section key={s.slug} id={s.slug} className="w sec"><h2>{s.name} <span className="g">{t('packages')}</span></h2>
          <p className="mu">{s.short} <a className="more" href={C.p(`/services/${s.slug}`)}>{t('aboutSvc')}</a></p><Tiers C={C} sv={s} /></section>
      ))}
      <section className="w sec"><p className="mu sm">{pr.note}</p></section>
      <Faqs list={C.faqs.pricing} title={t('pricingFaq')} />
      <Cta C={C} />
    </Shell>
  );
}

export function BlogView({ C }) {
  const S = C.site, bl = S.pg.blog, D = domain(S), t = C.t;
  return (
    <Shell C={C} u="/blog" ld={[crumbs(D, [[t('home'), C.p('/')], [t('blog'), C.p('/blog')]]), faqLd(C.faqs.blog)]}>
      <Cover S={S} tag={t('blog')} h1={bl.h1} intro={bl.intro} img={bl.cover} alt={bl.cover_alt} C={C} />
      <section className="w sec"><div className="grid">{sortedPosts(C).map(p => <PostCard key={p.slug} C={C} p={p} />)}</div></section>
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
  });
}

export function PostView({ C, p }) {
  const S = C.site, D = domain(S), u = '/blog/' + p.slug, t = C.t;
  const sv = C.services.find(x => x.slug === p.service);
  const more = sortedPosts(C).filter(x => x.slug !== p.slug).slice(0, 2);
  const ld = [crumbs(D, [[t('home'), C.p('/')], [t('blog'), C.p('/blog')], [p.title, C.p(u)]]),
    { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.updated || p.date,
      image: D + (p.cover && p.cover.startsWith('/') ? p.cover : '/assets/og.png'), mainEntityOfPage: D + u, author: { '@type': 'Organization', name: S.brand },
      publisher: { '@type': 'Organization', name: S.brand, logo: { '@type': 'ImageObject', url: D + S.logo.full } } }];
  return (
    <Shell C={C} u={u} ld={ld}>
      <Cover S={S} tag={p.tag} h1={p.title} img={p.cover} alt={p.cover_alt} C={C}><time className="mu" dateTime={p.date}>{p.date}</time></Cover>
      <article className="w sec prose" lang={C.lang === 'bn' ? 'en' : undefined}>
        <div dangerouslySetInnerHTML={{ __html: bodyHtml(C, p.body) }} />
        {sv ? <p className="rel">{t('relSvc')} <a href={C.p(`/services/${sv.slug}`)}>{sv.name}</a> · <a href={C.p('/pricing') + `#${sv.slug}`}>{t('pricing')}</a></p> : null}
      </article>
      {more.length ? <section className="w sec"><h2><Hl s={t('more')} /></h2><div className="grid">{more.map(x => <PostCard key={x.slug} C={C} p={x} />)}</div></section> : null}
      <Cta C={C} />
    </Shell>
  );
}

export function PageView({ C, p }) {
  const S = C.site, D = domain(S), u = '/' + p.slug, about = p.slug === 'about', t = C.t, en = C.lang === 'bn' && p.en_only;
  return (
    <Shell C={C} u={u} ld={[crumbs(D, [[t('home'), C.p('/')], [p.title, C.p(u)]])]}>
      <Cover S={S} tag={about ? t('about') : ''} h1={p.title} intro={p.desc} img={p.cover} alt={p.cover_alt} C={C} />
      <article className="w sec prose">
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
      <Cover S={S} tag={t('contact')} h1={ct.h1} intro={ct.intro} img={ct.cover} alt={ct.cover_alt} C={C} />
      <section className="w sec"><div className="two">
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
      <section className="w sec"><h1>{C.t('nf')}</h1><p className="lead mu">{C.t('nfSub')}</p><a className="btn" href={C.p('/')}>{C.t('back')}</a></section>
    </Shell>
  );
}
