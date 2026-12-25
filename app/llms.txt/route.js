import { getContent, sortedPosts } from '@/lib/content';
import { noPrice } from '@/components/site';

export const dynamic = 'force-dynamic';

// A plain-text summary of the website for AI assistants (llmstxt.org), always built from the current content.
export async function GET() {
  const C = await getContent(), S = C.site, D = String(S.domain || '').replace(/\/$/, '');
  const line = x => String(x || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  const svc = s => `- [${line(s.name)}](${D}/services/${s.slug}): ${line(noPrice(s.meta) || s.short)}`;
  const main = C.services.filter(s => s.group !== 'product'), prod = C.services.filter(s => s.group === 'product');
  const body = [`# ${line(S.brand)}`, '', `> ${line(S.description)}`, '',
    `Contact: ${S.email}${S.phone ? ', ' + S.phone : ''}${S.address ? '. Based in ' + [S.address, S.city].filter(Boolean).join(', ') + (S.country === 'BD' ? ', Bangladesh' : '') : ''}. Languages: English (${D}) and Bangla (${D}/bn).`, '',
    '## Services', ...main.map(svc), '', ...(prod.length ? ['## Ready-made AI products', ...prod.map(svc), ''] : []),
    '## Key pages', `- [Pricing](${D}/pricing): all packages and prices, in US dollars and Bangladeshi taka`, `- [About](${D}/about): who we are and how we work`, `- [Contact](${D}/contact): book a free strategy call`, '',
    '## Guides', ...sortedPosts(C).map(p => `- [${line(p.title)}](${D}/blog/${p.slug}): ${line(p.desc)}`), '',
    '## Common questions', ...(C.faqs.home || []).flatMap(q => [`### ${line(q.q)}`, line(q.a), ''])].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
