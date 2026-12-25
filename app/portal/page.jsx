// Client portal (brand look: portal-brand.css): overview, automations, invoices, company info.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Client portal | Briefbox Digital', robots: 'noindex,nofollow', icons: { icon: '/assets/mark.png' } };
export const viewport = { themeColor: '#0a0816', colorScheme: 'light' };

const V = '20270111';
export default function Portal() {
  return (
    <>
      <link rel="stylesheet" href={`/panel/portal.css?v=${V}`} precedence="default" />
      <link rel="stylesheet" href={`/panel/portal-app.css?v=${V}`} precedence="high" />
      <link rel="stylesheet" href={`/panel/hr.css?v=${V}`} precedence="high" />
      <link rel="stylesheet" href={`/panel/portal-brand.css?v=${V}`} precedence="high" />
      <div id="app" className="pl" aria-live="polite" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
      <div id="toast" role="status" hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
      <script src={`/panel/ui.js?v=${V}`} defer />
      <script src={`/panel/hr.js?v=${V}`} defer />
      <script src={`/panel/portal.js?v=${V}`} defer />
      <noscript>The client portal needs JavaScript.</noscript>
    </>
  );
}
