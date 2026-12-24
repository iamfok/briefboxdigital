// Bangla version of /contact/page.jsx (same page, Bangla text)
import { getPage } from '@/lib/i18n';
import { pageMeta } from '@/components/site';
import { ContactView } from '@/components/views';

export const dynamic = 'force-dynamic';
const LANG = 'bn';

export async function generateMetadata() {
  const C = await getPage(LANG), c = C.site.pg.contact;
  return pageMeta(C.site, { u: '/contact', title: c.title, desc: c.desc, img: c.cover });
}
export default async function Page() {
  return <ContactView C={await getPage(LANG)} />;
}
