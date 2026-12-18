import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Section } from '@/components/layout/Section';
import { SectionHead } from '@/components/layout/SectionHead';
import { Hero } from '@/components/site/Hero';
import { SiteHeader, SkipLink } from '@/components/site/SiteHeader';
import { sections, site } from '@/content/site';

// robots noindex comes from the (preview) layout.
export const metadata: Metadata = { title: site.title, description: site.description };

/** Portfolio 2.0 homepage, built section by section (Phase 03). Replaces (site)/page.tsx at release. */
export default function HomePreviewPage() {
  // Same release safeguard as /design-system: a static 404 unless built with ENABLE_DESIGN_PREVIEW=1.
  if (process.env.ENABLE_DESIGN_PREVIEW !== '1') notFound();
  return (
    <>
      <span id="top" className="absolute top-0" />
      <SkipLink />
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        {/* Headings only, so the navigation has real destinations. Registered in docs/portfolio-2/phase-03a.md. */}
        {sections.map(({ id, lines }, i) => (
          <Section key={id} id={id} labelledBy={`${id}-h`} tone={i % 2 ? 'glass' : 'base'}>
            <SectionHead id={`${id}-h`} lines={[...lines]} />
            <p className="text-muted-foreground">Preview only: this section hasn&apos;t been built yet.</p>
          </Section>
        ))}
      </main>
    </>
  );
}
