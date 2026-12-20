import { Container } from '@/components/layout/Container';
import { StickyHeaderOffset } from '@/components/layout/StickyHeaderOffset';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { fromPage, navigation, site } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { BrandMark } from './BrandMark';
import { HeaderScrollState } from './HeaderScrollState';
import { MobileMenu } from './MobileMenu';
import { SectionMarker } from './SectionMarker';

/** First keyboard stop on the page (Phase 03 S3). */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-3 focus:font-medium"
    >
      Skip to main content
    </a>
  );
}

/** Site header: sticky only where it fits (Phase 03 H1). Links collapse into a menu below 1024px. Pages other than the homepage pass its address as home. */
export function SiteHeader({ home }: { home?: string }) {
  return (
    <>
      <StickyHeaderOffset />
      <HeaderScrollState />
      {home ? null : <SectionMarker />}
      <header
        data-sticky-header
        data-at-top=""
        className="relative z-20 md:[@media(min-height:32rem)]:sticky md:[@media(min-height:32rem)]:top-0"
      >
        <Container className="relative">
          <div
            data-header-surface
            aria-hidden="true"
            className="absolute inset-x-[calc(var(--spacing-gutter)-1rem)] inset-y-2 rounded-lg border border-border bg-card shadow-xl"
          />
          <div className="relative flex min-h-20 items-center justify-between gap-3 py-3 short:min-h-14 short:py-1">
            <a
              href={fromPage('#top', home)}
              data-enter
              data-brand
              className={cn('inline-flex min-h-11 items-center gap-3 font-semibold hover:text-primary', colorTransition)}
            >
              <BrandMark className="size-9 shrink-0" />
              {site.name}
            </a>
            <div className="flex items-center gap-2 lg:gap-4">
              <nav aria-label="Primary" className="hidden lg:block">
                <ul className="flex items-center gap-1">
                  {navigation.map(({ label, href }) => (
                    <li key={href}>
                      <a
                        href={fromPage(href, home)}
                        data-nav-link
                        className={cn(
                          'inline-flex min-h-11 items-center px-3 text-[.9375rem] font-medium hover:text-primary',
                          colorTransition,
                        )}
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <ThemeToggle className="hidden sm:inline-flex" />
              <MobileMenu home={home} className="lg:hidden" />
            </div>
          </div>
        </Container>
      </header>
    </>
  );
}
