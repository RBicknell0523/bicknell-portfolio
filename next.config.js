/*
  Security headers (Phase 07, stage 7E). Everything the site loads is its own: fonts are self-hosted by next/font,
  pictures and scripts come from this site. The content policy is report-only for now: browsers log what it would
  block, nothing is blocked. 'unsafe-inline' scripts are needed by the theme and travel scripts in the page head and by
  Next.js's own inline page data; replacing it with nonces would make every page render on request (slower, no static
  pages). Enforce it after a week of clean logs ([csp-report] lines) (docs/portfolio-2/deferred.md).
*/
const contentPolicy = [
  "default-src 'self'",
  // React uses eval in development only.
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  // The copper worker is a script file from this site; blob: covers browsers that start bundled workers from one.
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Without somewhere to send reports, Safari ignores a report-only policy and logs an error on every page.
  'report-uri /api/csp-report',
  'report-to csp',
].join('; ');

const securityHeaders = [
  { key: 'Reporting-Endpoints', value: 'csp="/api/csp-report"' },
  { key: 'Content-Security-Policy-Report-Only', value: contentPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  // Pages opened from this site, or that open it, get no handle on its window (Phase 8E). HSTS is added by Vercel.
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // Phase 8E: the redesign was previewed under /preview. Links shared from then still arrive.
  async redirects() {
    return [
      { source: '/preview', destination: '/', permanent: true },
      { source: '/preview/work/:slug', destination: '/work/:slug', permanent: true },
    ];
  },
  // 90 is for project screenshots (Shot.tsx); everything else uses 75.
  images: { qualities: [75, 90] },
  experimental: {
    // Puts the CSS inside the page, so a first visit paints without waiting for a second request.
    // Trade-off: repeat visits download the CSS again, 14-17 KB with Brotli (report section 25).
    // Phase 07 compared it off, three runs each: homepage phone 0.1 s sooner, but case studies 0.3 s later (1.9 s
    // against 1.6 s). Mixed, so it stays on (docs/portfolio-2/phase-07.md, F5). Recheck at Next.js upgrades.
    inlineCss: true,
  },
};

module.exports = nextConfig;
