// Bangla version of /blog/page.jsx (same page, Bangla text)
import { getPage } from '@/lib/i18n';
import { pageMeta } from '@/components/site';
import { BlogView } from '@/components/views';

export const dynamic = 'force-dynamic';
const LANG = 'bn';

export async function generateMetadata() {
  const C = await getPage(LANG), b = C.site.pg.blog;
  return pageMeta(C.site, { u: '/blog', title: b.title, desc: b.desc, img: b.cover });
}
export default async function Page() {
  return <BlogView C={await getPage(LANG)} />;
}
