// Bangla version of /page.jsx (same page, Bangla text)
import { getPage } from '@/lib/i18n';
import { pageMeta } from '@/components/site';
import { HomeView } from '@/components/views';

export const dynamic = 'force-dynamic';
const LANG = 'bn';

export async function generateMetadata() {
  const C = await getPage(LANG);
  return pageMeta(C.site, { u: '/', title: C.site.home.meta, desc: C.site.description, img: C.site.home.cover || C.site.cover });
}

export default async function Home() {
  const C = await getPage(LANG);
  return <HomeView C={C} />;
}
