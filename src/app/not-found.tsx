import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader, SkipLink } from '@/components/site/SiteHeader';
import { Button } from '@/components/ui/button';
import { HOME, site } from '@/content/site';

export const metadata: Metadata = { title: `Page not found | ${site.name}` };

/** Any address that isn't a page (Phase 8E: the redesign's own 404, inside its layout, header and footer). */
export default function NotFound() {
  return (
    // A column as tall as the screen, so the footer sits at the bottom of this short page.
    <div className="flex min-h-svh flex-col">
      <span id="top" className="absolute top-0" />
      <SkipLink />
      <SiteHeader home={HOME} />
      <main id="main" tabIndex={-1} className="flex-1 py-section">
        <Container className="grid-site">
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <h1 className="font-display text-section font-extrabold uppercase">Page not found</h1>
            <p className="mt-6 max-w-[32rem] text-lead font-medium">This address doesn&apos;t match a page on this site.</p>
            <Button asChild variant="metal" size="lg" className="mt-9">
              <Link href={HOME}>Go to the homepage</Link>
            </Button>
          </div>
        </Container>
      </main>
      <SiteFooter home={HOME} />
    </div>
  );
}
