// Bangla version of /[slug]/page.jsx (same page, Bangla text)
// About, Privacy, Terms, Cookies and any page added in the admin.
import { notFound } from 'next/navigation';
import { getPage } from '@/lib/i18n';
import { pageMeta, withBrand } from '@/components/site';
import { PageView } from '@/components/views';

export const dynamic = 'force-dynamic';
const LANG = 'bn';

const find = (C, slug) => C.pages.find(p => p.slug && p.slug === slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const C = await getPage(LANG), p = find(C, slug);
  if (!p) return {};
  return pageMeta(C.site, { u: '/' + p.slug, title: p.seo_title || withBrand(C.site, p.title), desc: p.desc, img: p.cover || C.site.cover, enOnly: !!p.en_only });
}
export default async function Page({ params }) {
  const { slug } = await params;
  const C = await getPage(LANG), p = find(C, slug);
  if (!p) notFound();
  return <PageView C={C} p={p} />;
}
