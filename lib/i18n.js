// Language (English at /..., Bangla at /bn/...) and currency (USD $ or Bangladeshi taka ৳) for the public website.
// Bangla text lives in the "bn" content file (Admin → Bangla). It has the same shape as the English files and holds
// text only; anything left empty there falls back to English. Prices always come from the English Pricing section.
import { headers } from 'next/headers';
import { getContent } from './content.js';

export const LANGS = ['en', 'bn'];

// Words used by the page templates (not editable content).
const UI = {
  en: {
    skip: 'Skip to content', menu: 'Menu', home: 'Home', services: 'Services', pricing: 'Pricing', blog: 'Blog', contact: 'Contact', about: 'About us',
    learn: 'Learn more →', explore: 'Explore', included: 'What is *included*', process: 'How the *process* works', packagesFor: 'Packages for',
    pkgNote: 'Clear packages. Switch between taka and dollars.', viewPricing: 'View pricing', compare: 'Compare packages', faq: 'FAQ',
    related: 'Related *guides*', other: 'Explore other services', packages: 'packages', aboutSvc: 'About this service →', pricingFaq: 'Pricing *FAQ*',
    blogFaq: 'Blog *FAQ*', relSvc: 'Related service:', more: 'More *guides*', contactDetails: 'Contact details', email: 'Email', phone: 'Phone', address: 'Address',
    nf: 'Page not found', nfSub: 'That page does not exist.', back: 'Back to home', popular: 'Most popular', start: 'Get started', buy: 'Buy now',
    cookie: 'We use cookies for analytics and advertising (GDPR, UK GDPR, CCPA). Accept to enable tracking.', accept: 'Accept', decline: 'Decline', cookieSet: 'Cookie settings',
    book: 'Book a free call', bookNow: 'Book instantly on Google Calendar', orReq: 'Or request a time below.', name: 'Name', mail: 'Email', service: 'Service',
    tz: 'Your time zone', date: 'Preferred date', time: 'Preferred time', reqBook: 'Request booking', send: 'Send a message', msg: 'Message', sendBtn: 'Send message',
    notSure: 'Not sure yet', else: 'Something else', theme: 'Switch light or dark mode', lang: 'বাংলা', langLabel: 'বাংলায় দেখুন', cur: 'Show prices in',
    curBdt: 'Bangladeshi taka', curUsd: 'US dollars',
    thanks: 'Thank you!', thanksSub: 'We received your request and will reply within one business day.', pickTime: 'Please choose a time', enOnly: '',
    wa: 'WhatsApp (optional)', aiProducts: 'Ready-made AI products', allPosts: 'All articles', moreAbout: 'More about',
    human: 'Please complete the check that you are human, then send again. You can also email us at',
    chat: { open: 'Chat with us', close: 'Close chat', title: 'Briefbox assistant', sub: 'AI assistant. Our team can join any time.', hi: 'Hi! I am the Briefbox AI assistant. What would you like to improve in your business?', chips: ['I want to automate my work', 'What does it cost?', 'I need a website', 'Talk to a person'], type: 'Write a message', send: 'Send', fail: 'The chat is not available right now. Please email us at', wait: 'The assistant is typing', you: 'You', us: 'Briefbox', team: 'Briefbox team' },
    pause: 'Pause animation', play: 'Play animation', aboutFaq: 'About us: *common questions*',
    facts: [['Based in', 'Dhaka, Bangladesh'], ['Serving', 'Bangladesh, USA, UK and Europe'], ['Languages', 'English and Bangla'], ['Reply time', 'Within one business day']],
    know: 'Good to *know*', seePrices: 'See packages and prices', priceNote: 'Every package, what it includes and what it costs is on the pricing page.', extras: 'Setup and add-ons',
    toc: 'On this page', min: 'min read', upd: 'Updated', top: 'Back to top', about4: 'One team, *four disciplines*', insideSvc: 'See what is inside',
    nextT: 'What happens *next*', next: [{ t: 'Pick a time or write to us', d: 'Choose a slot in the calendar or send a message. We reply within one business day.' }, { t: 'A free strategy call', d: 'We look at your goals, tools and customers together. There is no obligation.' }, { t: 'Your written plan', d: 'You get a clear plan with scope and price, so you can decide in your own time.' }],
    fitT: 'How the four services *work together*', fitSub: 'Each one works alone. Together they cover the whole path from first click to booked customer.',
    fit: [{ k: 'content', t: 'Content marketing earns attention', d: 'Articles, posts and emails answer the questions people ask before they buy.' }, { k: 'digital-marketing', t: 'Ads bring the right people', d: 'Google and Meta campaigns put your offer in front of buyers, with tracking in place first.' }, { k: 'web-development', t: 'Your website converts', d: 'Fast, clear pages turn that traffic into enquiries, bookings and sales.' }, { k: 'ai-automation', t: 'AI follows up', d: 'Every lead gets an instant reply, a score and a next step, day or night.' }],
    tzList: ['Dhaka (GMT+6)', 'London (GMT/BST)', 'Central Europe (CET)', 'Eastern Europe (EET)', 'New York (ET)', 'Chicago (CT)', 'Los Angeles (PT)', 'Other'],
  },
  bn: {
    skip: 'মূল লেখায় যান', menu: 'মেনু', home: 'হোম', services: 'সার্ভিস', pricing: 'প্রাইসিং', blog: 'ব্লগ', contact: 'যোগাযোগ', about: 'আমাদের সম্পর্কে',
    learn: 'বিস্তারিত দেখুন →', explore: 'দেখুন:', included: 'যা যা *থাকছে*', process: 'কাজের *ধাপ*', packagesFor: 'প্যাকেজ:',
    pkgNote: 'পরিষ্কার প্যাকেজ, টাকা বা ডলারে দেখুন।', viewPricing: 'দাম দেখুন', compare: 'প্যাকেজ তুলনা করুন', faq: 'প্রশ্নোত্তর',
    related: 'সংশ্লিষ্ট *গাইড*', other: 'অন্য সার্ভিস দেখুন', packages: 'প্যাকেজ', aboutSvc: 'এই সার্ভিস সম্পর্কে →', pricingFaq: 'দাম নিয়ে *প্রশ্নোত্তর*',
    blogFaq: 'ব্লগ নিয়ে *প্রশ্নোত্তর*', relSvc: 'সংশ্লিষ্ট সার্ভিস:', more: 'আরও *গাইড*', contactDetails: 'যোগাযোগের তথ্য', email: 'ইমেইল', phone: 'ফোন', address: 'ঠিকানা',
    nf: 'পেজটি পাওয়া যায়নি', nfSub: 'এই পেজটি নেই।', back: 'হোমে ফিরে যান', popular: 'সবচেয়ে জনপ্রিয়', start: 'শুরু করুন', buy: 'এখনই কিনুন',
    cookie: 'অ্যানালিটিক্স ও বিজ্ঞাপনের জন্য আমরা কুকি ব্যবহার করি। ট্র্যাকিং চালু করতে সম্মতি দিন।', accept: 'সম্মতি দিন', decline: 'না', cookieSet: 'কুকি সেটিংস',
    book: 'ফ্রি কল বুক করুন', bookNow: 'গুগল ক্যালেন্ডারে এখনই বুক করুন', orReq: 'অথবা নিচে সময় চেয়ে অনুরোধ পাঠান।', name: 'নাম', mail: 'ইমেইল', service: 'সার্ভিস',
    tz: 'আপনার টাইম জোন', date: 'পছন্দের তারিখ', time: 'পছন্দের সময়', reqBook: 'বুকিংয়ের অনুরোধ পাঠান', send: 'মেসেজ পাঠান', msg: 'মেসেজ', sendBtn: 'মেসেজ পাঠান',
    notSure: 'এখনো ঠিক করিনি', else: 'অন্য কিছু', theme: 'লাইট বা ডার্ক মোড বদলান', lang: 'EN', langLabel: 'View in English', cur: 'দাম দেখুন',
    curBdt: 'দাম বাংলাদেশি টাকায় (৳)। ডলারে দেখতে $ বেছে নিন।', curUsd: 'দাম মার্কিন ডলারে ($)। টাকায় দেখতে ৳ বেছে নিন।',
    thanks: 'ধন্যবাদ!', thanksSub: 'আপনার অনুরোধ পেয়েছি, এক কর্মদিবসের মধ্যে উত্তর দেব।', pickTime: 'একটি সময় বেছে নিন', enOnly: 'এই পেজটি এখন শুধু ইংরেজিতে আছে।',
    wa: 'হোয়াটসঅ্যাপ (ঐচ্ছিক)', aiProducts: 'রেডিমেড এআই প্রোডাক্ট', allPosts: 'সব লেখা', moreAbout: 'বিস্তারিত:',
    human: 'আপনি মানুষ কিনা সেই চেকটি শেষ করে আবার পাঠান। চাইলে ইমেইল করুন:',
    chat: { open: 'আমাদের সাথে চ্যাট করুন', close: 'চ্যাট বন্ধ করুন', title: 'Briefbox সহকারী', sub: 'এআই সহকারী। দরকারে আমাদের টিমও যোগ দেয়।', hi: 'হ্যালো! আমি Briefbox-এর এআই সহকারী। আপনার ব্যবসার কোন কাজটা সহজ করতে চান?', chips: ['কাজ অটোমেট করতে চাই', 'খরচ কত?', 'ওয়েবসাইট লাগবে', 'মানুষের সাথে কথা বলব'], type: 'মেসেজ লিখুন', send: 'পাঠান', fail: 'চ্যাট এখন কাজ করছে না। ইমেইল করুন:', wait: 'সহকারী লিখছে', you: 'আপনি', us: 'Briefbox', team: 'Briefbox টিম' },
    pause: 'অ্যানিমেশন থামান', play: 'অ্যানিমেশন চালান', aboutFaq: 'আমাদের নিয়ে *সাধারণ প্রশ্ন*',
    facts: [['অবস্থান', 'ঢাকা, বাংলাদেশ'], ['যাদের জন্য কাজ করি', 'বাংলাদেশ, যুক্তরাষ্ট্র, যুক্তরাজ্য ও ইউরোপ'], ['ভাষা', 'বাংলা ও ইংরেজি'], ['উত্তরের সময়', 'এক কর্মদিবসের মধ্যে']],
    know: 'জেনে *রাখুন*', seePrices: 'প্যাকেজ ও দাম দেখুন', priceNote: 'সব প্যাকেজ, কী কী থাকছে আর দাম, সব এক জায়গায়: প্রাইসিং পেজে।', extras: 'সেটআপ ও অ্যাড-অন',
    toc: 'এই পেজে যা আছে', min: 'মিনিটের লেখা', upd: 'আপডেট', top: 'উপরে যান', about4: 'এক টিম, *চার দক্ষতা*', insideSvc: 'ভেতরে কী আছে দেখুন',
    nextT: 'এরপর কী *হবে*', next: [{ t: 'সময় বেছে নিন বা লিখুন', d: 'ক্যালেন্ডারে সময় বেছে নিন অথবা মেসেজ পাঠান। এক কর্মদিবসের মধ্যে উত্তর দিই।' }, { t: 'একটি ফ্রি স্ট্র্যাটেজি কল', d: 'আপনার লক্ষ্য, টুল আর কাস্টমার নিয়ে একসাথে কথা বলি। কোনো বাধ্যবাধকতা নেই।' }, { t: 'লিখিত প্ল্যান', d: 'কাজের স্কোপ ও দামসহ পরিষ্কার প্ল্যান পাবেন, সময় নিয়ে সিদ্ধান্ত নিন।' }],
    fitT: 'চারটি সার্ভিস যেভাবে *একসাথে কাজ করে*', fitSub: 'প্রতিটি আলাদাভাবেও কাজ করে। একসাথে প্রথম ক্লিক থেকে বুকিং পর্যন্ত পুরো পথটা সামলায়।',
    fit: [{ k: 'content', t: 'কনটেন্ট মার্কেটিং মনোযোগ আনে', d: 'আর্টিকেল, পোস্ট আর ইমেইল কেনার আগের প্রশ্নগুলোর উত্তর দেয়।' }, { k: 'digital-marketing', t: 'অ্যাডস সঠিক মানুষ আনে', d: 'আগে ট্র্যাকিং ঠিক করে গুগল ও মেটা ক্যাম্পেইন আপনার অফার ক্রেতার সামনে নেয়।' }, { k: 'web-development', t: 'ওয়েবসাইট কাস্টমার বানায়', d: 'দ্রুত ও পরিষ্কার পেজ ভিজিটরকে মেসেজ, বুকিং আর বিক্রিতে বদলায়।' }, { k: 'ai-automation', t: 'এআই ফলো-আপ করে', d: 'প্রতিটি লিড দিন-রাত সাথে সাথে উত্তর, স্কোর আর পরের ধাপ পায়।' }],
    tzList: ['ঢাকা (GMT+6)', 'লন্ডন (GMT/BST)', 'মধ্য ইউরোপ (CET)', 'পূর্ব ইউরোপ (EET)', 'নিউ ইয়র্ক (ET)', 'শিকাগো (CT)', 'লস অ্যাঞ্জেলেস (PT)', 'অন্যান্য'],
  },
};

// Paths that only exist in English (apps, files, legal agreements): never get the /bn prefix.
const KEEP = /^\/(api|assets|media|panel|portal|admin|team|careers|legal|iclock|_next|bn)(\/|$)|^\/(sitemap\.xml|robots\.txt|llms\.txt)$/;
export const withLang = (lang, u) => {
  const s = String(u ?? '');
  if (lang !== 'bn' || !s.startsWith('/') || s.startsWith('//') || KEEP.test(s)) return s;
  return s === '/' ? '/bn' : '/bn' + s;
};
// The same page in the other language.
export const stripLang = u => String(u || '/').replace(/^\/bn(?=\/|$)/, '') || '/';

// Overlay Bangla text onto the English content. Lists merge by position (services and pages by slug).
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
function merge(base, over) {
  if (over === undefined || over === null) return base;
  if (typeof base === 'string') return typeof over === 'string' && over.trim() ? over : base;
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) return base;
    // plain lists of words (ticker, ring) use the Bangla list as a whole when it has items
    if (base.every(x => typeof x === 'string')) return over.length ? over.map((x, i) => typeof x === 'string' && x.trim() ? x : base[i] ?? x) : base;
    return base.map((x, i) => merge(x, over[i]));
  }
  if (isObj(base)) {
    if (!isObj(over)) return base;
    const out = { ...base };
    for (const k of Object.keys(base)) out[k] = merge(base[k], over[k]);
    return out;
  }
  return base;
}
const bySlug = (list, over) => list.map(x => merge(x, (over || []).find(o => o && o.slug === x.slug)));

export function localize(C, lang = 'en', cur = 'usd') {
  const L = LANGS.includes(lang) ? lang : 'en';
  let site = C.site, services = C.services, pages = C.pages, faqs = C.faqs;
  if (L === 'bn' && C.bn) {
    const B = C.bn;
    site = merge(site, B.site);
    services = bySlug(services, B.services);
    pages = bySlug(pages, B.pages).map(p => {
      const o = (B.pages || []).find(x => x && x.slug === p.slug);
      return { ...p, en_only: !(o && String(o.body || '').trim()) };
    });
    faqs = merge(faqs, B.faqs);
  }
  site = { ...site, _lang: L };
  const t = k => (UI[L][k] ?? UI.en[k] ?? k);
  return { ...C, site, services, pages, faqs, lang: L, cur: cur === 'bdt' ? 'bdt' : 'usd', t, p: u => withLang(L, u) };
}

// Currency for this visitor: their choice (cookie) → Bangla pages and visitors in Bangladesh get ৳ → everyone else $.
export async function visitorCurrency(lang) {
  try {
    const h = await headers();
    const m = (h.get('cookie') || '').match(/(?:^|;\s*)bb_cur=(usd|bdt)/);
    if (m) return m[1];
    if (lang === 'bn') return 'bdt';
    return String(h.get('cf-ipcountry') || '').toUpperCase() === 'BD' ? 'bdt' : 'usd';
  } catch (e) { return lang === 'bn' ? 'bdt' : 'usd'; }
}

export async function getPage(lang = 'en') {
  const C = await getContent();
  return localize(C, lang, await visitorCurrency(lang));
}
