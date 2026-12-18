import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';
import { Section } from '@/components/layout/Section';
import { SectionHead } from '@/components/layout/SectionHead';
import { About } from '@/components/site/About';
import { Capabilities } from '@/components/site/Capabilities';
import { Hero } from '@/components/site/Hero';
import { Philosophy } from '@/components/site/Philosophy';
import { SelectedWork } from '@/components/site/SelectedWork';
import { SiteHeader, SkipLink } from '@/components/site/SiteHeader';
import { sections, site } from '@/content/site';

// robots noindex comes from the (preview) layout.
export const metadata: Metadata = { title: site.title, description: site.description };

const built: Partial<Record<(typeof sections)[number]['id'], ComponentType<{ id: string; lines: string[] }>>> = {
  projects: SelectedWork,
  capabilities: Capabilities,
  about: About,
  philosophy: Philosophy,
};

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
        {/* Unbuilt sections have headings only, so the navigation has real destinations (docs/portfolio-2/phase-03a.md). */}
        {sections.map(({ id, lines }) => {
          const Built = built[id];
          return Built ? (
            <Built key={id} id={id} lines={[...lines]} />
          ) : (
            <Section key={id} id={id} labelledBy={`${id}-h`}>
              <SectionHead id={`${id}-h`} lines={[...lines]} />
              <p className="text-muted-foreground">Preview only: this section hasn&apos;t been built yet.</p>
            </Section>
          );
        })}
      </main>
    </>
  );
}
