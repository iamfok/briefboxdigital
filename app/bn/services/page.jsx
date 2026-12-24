// Bangla version of /services/page.jsx (same page, Bangla text)
import { getPage } from '@/lib/i18n';
import { pageMeta } from '@/components/site';
import { ServicesHubView } from '@/components/views';

export const dynamic = 'force-dynamic';
const LANG = 'bn';

export async function generateMetadata() {
  const C = await getPage(LANG), h = C.site.pg.hub;
  return pageMeta(C.site, { u: '/services', title: h.title, desc: h.desc, img: h.cover });
}
export default async function Page() {
  return <ServicesHubView C={await getPage(LANG)} />;
}
