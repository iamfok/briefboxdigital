// Security headers carried over from the old vercel.json, plus admin/portal rules.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net https://challenges.cloudflare.com https://static.cloudflareinsights.com https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://googleads.g.doubleclick.net https://www.googleadservices.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com https://cdn.jsdelivr.net https://challenges.cloudflare.com https://formspree.io https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.doubleclick.net https://www.google.com https://www.facebook.com https://connect.facebook.net",
  "frame-src 'self' https://challenges.cloudflare.com https://www.openstreetmap.org https://www.googletagmanager.com https://td.doubleclick.net https://calendar.google.com",
  "form-action 'self' https://formspree.io",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join('; ');

const security = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(self), payment=()' },
  ...(process.env.NODE_ENV === 'production' ? [{ key: 'Content-Security-Policy', value: csp }] : []),
];
const privateArea = [
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
  { key: 'Cache-Control', value: 'no-store' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  async rewrites() {
    // Play Store app (Trusted Web Activity) proof of ownership; values are set in Admin → Connection
    // The employee app has its own address: hr.<your domain>/<company code> (any host starting with "hr.").
    // The same Worker answers it; these rules show the app instead of the website there.
    const app = [{ type: 'host', value: 'hr\\..+' }];
    return {
      beforeFiles: [
        { source: '/', has: app, destination: '/team' },
        { source: '/:code((?!(?:api|panel|_next|assets|media|team|admin|portal|careers|iclock)$)[a-zA-Z0-9_-]+)', has: app, destination: '/team/:code' },
      ],
      afterFiles: [{ source: '/.well-known/assetlinks.json', destination: '/api/assetlinks' }, { source: '/iclock/:path*', destination: '/api/iclock/:path*' }],
    };
  },
  async headers() {
    return [
      { source: '/:path*', headers: security },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }] },
      // panel scripts/styles are loaded with ?v=<version>, so the browser can keep them; a new version changes the address
      { source: '/panel/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }] },
      { source: '/admin', headers: privateArea },
      { source: '/admin/:path*', headers: privateArea },
      { source: '/portal', headers: privateArea },
      { source: '/portal/:path*', headers: privateArea },
      { source: '/team', headers: privateArea },
      { source: '/team/:path*', headers: privateArea },
      { source: '/team-sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }, { key: 'Service-Worker-Allowed', value: '/' }] },
      { source: '/api/:path*', headers: privateArea },
      { source: '/:path*', has: [{ type: 'host', value: 'hr\\..+' }], headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};

export default nextConfig;

if (process.env.NODE_ENV === 'development') {
  try {
    const { initOpenNextCloudflareForDev } = await import('@opennextjs/cloudflare');
    initOpenNextCloudflareForDev();
  } catch (e) { /* not needed outside Cloudflare */ }
}
