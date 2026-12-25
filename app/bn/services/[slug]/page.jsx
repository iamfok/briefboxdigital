// Bangla version of /services/[slug]/page.jsx (same page, Bangla text)
import { notFound } from 'next/navigation';
import { getPage } from '@/lib/i18n';
import { pageMeta, noPrice } from '@/components/site';
import { ServiceView } from '@/components/views';

export const dynamic = 'force-dynamic';
const LANG = 'bn';

const find = (C, slug) => C.services.find(s => s.slug === slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const C = await getPage(LANG), s = find(C, slug);
  if (!s) return {};
  return pageMeta(C.site, { u: '/services/' + s.slug, title: s.seo_title, desc: noPrice(s.meta) || s.short, img: s.cover });
}
export default async function Page({ params }) {
  const { slug } = await params;
  const C = await getPage(LANG), s = find(C, slug);
  if (!s) notFound();
  return <ServiceView C={C} s={s} />;
}
