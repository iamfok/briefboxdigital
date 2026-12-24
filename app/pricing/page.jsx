import { getPage } from '@/lib/i18n';
import { pageMeta } from '@/components/site';
import { PricingView } from '@/components/views';

export const dynamic = 'force-dynamic';
const LANG = 'en';

export async function generateMetadata() {
  const C = await getPage(LANG), p = C.site.pg.pricing;
  return pageMeta(C.site, { u: '/pricing', title: p.title, desc: p.desc, img: p.cover });
}
export default async function Page() {
  return <PricingView C={await getPage(LANG)} />;
}
