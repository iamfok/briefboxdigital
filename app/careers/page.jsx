// Public careers page for a company using the HR automation: /careers#/<company code>
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Careers | Briefbox Digital', description: 'Open positions and applications for companies using Briefbox HR automation.', robots: 'noindex,follow', icons: { icon: '/assets/mark.png' } };
export const viewport = { themeColor: '#f6f5fb', colorScheme: 'light' };

const V = '20270103a';
export default function Careers() {
  return (
    <>
      <link rel="stylesheet" href={`/panel/portal.css?v=${V}`} precedence="default" />
      <link rel="stylesheet" href={`/panel/portal-app.css?v=${V}`} precedence="high" />
      <link rel="stylesheet" href={`/panel/hr.css?v=${V}`} precedence="high" />
      <div id="app" className="pl" aria-live="polite" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
      <div id="toast" role="status" hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
      <script src={`/panel/ui.js?v=${V}`} defer />
      <script src={`/panel/careers.js?v=${V}`} defer />
      <noscript>This page needs JavaScript.</noscript>
    </>
  );
}
