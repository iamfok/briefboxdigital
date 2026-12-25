// Turns away junk traffic before a page is built: vulnerability scanners and scraping tools.
// Search engines, AI assistants (ChatGPT, Claude, Perplexity, Gemini) and link previews are welcome.
import { NextResponse } from 'next/server';

const PROBE = /(^\/(wp-|wordpress|xmlrpc|cgi-bin|phpmyadmin|pma|vendor\/|boaform|actuator|solr|hnap1|telescope|_ignition|owa\/|autodiscover))|\.(php\d?|aspx?|jsp|cgi|env|sql|bak|ini|ya?ml|log|git|zip|tar|gz|rar)$|\/\.(env|git|svn|aws|ssh|vscode|ds_store)/i;
const JUNK = /sqlmap|nikto|nmap|masscan|zgrab|nuclei|wpscan|dirbuster|gobuster|acunetix|scrapy|python-requests|python-urllib|aiohttp|libwww-perl|httrack|mj12bot|dotbot|blexbot|petalbot|bytespider|dataforseobot|megaindex|serpstatbot|zoominfobot/i;

export function middleware(req) {
  if (PROBE.test(req.nextUrl.pathname)) return new NextResponse('Not found', { status: 404 });
  if (JUNK.test(req.headers.get('user-agent') || '')) return new NextResponse('Forbidden', { status: 403 });
  return NextResponse.next();
}
// Forms, payments and connected tools use /api; files are served without this step.
export const config = { matcher: ['/((?!api/|_next/|assets/|panel/|media/|iclock/|\\.well-known/).*)'] };
