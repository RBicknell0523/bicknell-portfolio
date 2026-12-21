/** @type {import('next').NextConfig} */
const nextConfig = {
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
