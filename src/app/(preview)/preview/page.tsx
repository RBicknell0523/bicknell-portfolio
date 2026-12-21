import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';
import { About } from '@/components/site/About';
import { Capabilities } from '@/components/site/Capabilities';
import { Contact } from '@/components/site/Contact';
import { CopperReveal } from '@/components/site/CopperReveal';
import { Experience } from '@/components/site/Experience';
import { Hero } from '@/components/site/Hero';
import { Philosophy } from '@/components/site/Philosophy';
import { SelectedWork } from '@/components/site/SelectedWork';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader, SkipLink } from '@/components/site/SiteHeader';
import { HOME_PATH, sections, site } from '@/content/site';
import { pageMetadata } from '@/lib/page-metadata';

// robots noindex comes from the (preview) layout.
export const metadata: Metadata = pageMetadata({
  title: site.title,
  description: site.description,
  path: HOME_PATH || '/',
  picture: 'home',
  pictureAlt: 'Robert Bicknell, full-stack developer and U.S. Army veteran, beside wide copper ribbons.',
});

const components: Record<(typeof sections)[number]['id'], ComponentType<{ id: string; lines: string[] }>> = {
  projects: SelectedWork,
  capabilities: Capabilities,
  about: About,
  experience: Experience,
  philosophy: Philosophy,
  contact: Contact,
};

/** Portfolio 2.0 homepage, built section by section (Phase 03). Replaces (site)/page.tsx at release. */
export default function HomePreviewPage() {
  // Same release safeguard as /design-system: a static 404 unless built with ENABLE_DESIGN_PREVIEW=1.
  if (process.env.ENABLE_DESIGN_PREVIEW !== '1') notFound();
  return (
    <>
      <span id="top" className="absolute top-0" />
      <SkipLink />
      <CopperReveal />
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        {sections.map(({ id, lines }) => {
          const SectionComponent = components[id];
          return <SectionComponent key={id} id={id} lines={[...lines]} />;
        })}
      </main>
      <SiteFooter />
    </>
  );
}
