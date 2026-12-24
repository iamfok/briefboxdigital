// Bangla version of /blog/[slug]/page.jsx (same page, Bangla text)
import { notFound } from 'next/navigation';
import { sortedPosts } from '@/lib/content';
import { getPage } from '@/lib/i18n';
import { pageMeta } from '@/components/site';
import { PostView, postTitle } from '@/components/views';

export const dynamic = 'force-dynamic';
const LANG = 'bn';

const find = (C, slug) => sortedPosts(C).find(p => p.slug === slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const C = await getPage(LANG), p = find(C, slug);
  if (!p) return {};
  return pageMeta(C.site, { u: '/blog/' + p.slug, type: 'article', title: postTitle(C.site, p), desc: p.desc, img: p.cover, enOnly: true });
}
export default async function Page({ params }) {
  const { slug } = await params;
  const C = await getPage(LANG), p = find(C, slug);
  if (!p) notFound();
  return <PostView C={C} p={p} />;
}
