import '@/styles/design-system.css';

import type { Metadata, Viewport } from 'next';
import { Big_Shoulders, IBM_Plex_Mono, Inter } from 'next/font/google';
import { EntranceController } from '@/components/motion/EntranceController';
import { CopperTideEdge } from '@/components/motion/CopperTideEdge';
import { caseStudyPath, HOME_PATH, site } from '@/content/site';
import { themeScript } from '@/lib/theme-script';
import { revealScript } from '@/lib/reveal-script';
import { travelScript } from '@/lib/travel-script';

/*
  Root layout for Portfolio 2.0 preview routes (Phase 02).
  A separate root layout keeps the new design system, fonts and theme script away from the
  live site, which still uses (site)/layout.tsx until Phase 03.
*/
// No metric overrides exist for Big Shoulders, so the fallback stack in design-system.css is used as-is.
const display = Big_Shoulders({ subsets: ['latin'], axes: ['opsz'], display: 'swap', variable: '--font-big-shoulders', adjustFontFallback: false, fallback: ['Arial Narrow', 'sans-serif'] });
const sans = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-plex-mono' });

/*
  Fetches a case study when its link is pointed at or pressed, so the travel between pages starts sooner (Phase 05).
  Only the page itself, not run ahead of time. Browsers without speculation rules ignore it.
*/
const prefetchRules = JSON.stringify({ prefetch: [{ where: { href_matches: `${caseStudyPath('')}*` }, eagerness: 'moderate' }] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  // Search engines stay out while the site is hidden. Setting HOME_PATH to '' at release lets them in.
  ...(HOME_PATH && { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#060608' },
    { media: '(prefers-color-scheme: light)', color: '#f5f2ed' },
  ],
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    // No server data-theme: the head script sets it before paint, and without JavaScript the
    // CSS follows prefers-color-scheme. Only <html> attributes differ between server and client.
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: travelScript }} />
        <script dangerouslySetInnerHTML={{ __html: revealScript }} />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: prefetchRules }} />
      </head>
      <body className="min-h-dvh antialiased">
        <EntranceController />
        <CopperTideEdge />
        {children}
      </body>
    </html>
  );
}
