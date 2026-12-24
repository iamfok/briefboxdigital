import { getPage } from '@/lib/i18n';
import { NotFoundView } from '@/components/views';

export default async function NotFound() {
  const C = await getPage('en');
  return (
    <>
      <title>{`Page not found | ${C.site.brand}`}</title>
      <meta name="robots" content="noindex,follow" />
      <NotFoundView C={C} />
    </>
  );
}
