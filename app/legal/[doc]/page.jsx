import { LEGAL } from '@/lib/legal.js';
import { notFound } from 'next/navigation';
// The agreements shown in the sign-up popup, as readable pages: /legal/client and /legal/employee.
export function generateMetadata({ params }) { const d = LEGAL[params.doc]; return { title: d ? d.title : 'Not found', robots: 'noindex' }; }
export default function Legal({ params }) {
  const d = LEGAL[params.doc];
  if (!d) notFound();
  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '48px 22px 80px', fontFamily: 'Inter, system-ui, sans-serif', color: '#18171f', lineHeight: 1.6 }}>
      <p style={{ color: '#6b6978', fontSize: 14, margin: 0 }}>Version {d.version}</p>
      <h1 style={{ fontSize: 34, margin: '6px 0 18px' }}>{d.title}</h1>
      <h2 style={{ fontSize: 20 }}>In short</h2>
      <ul>{d.summary.map((x, i) => <li key={i}>{x}</li>)}</ul>
      <div dangerouslySetInnerHTML={{ __html: d.body }} />
    </main>
  );
}
