/** @type {import('next').NextConfig} */
const nextConfig = {
  // 90 is for project screenshots (Shot.tsx); everything else uses 75.
  images: { qualities: [75, 90] },
  experimental: {
    // Puts the CSS inside the page, so a first visit paints without waiting for a second request.
    // Trade-off: repeat visits download the CSS again, 14-17 KB with Brotli (report section 25).
    inlineCss: true,
  },
};

module.exports = nextConfig;
