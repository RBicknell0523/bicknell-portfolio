import { Container } from '@/components/layout/Container';
import { fromPage, navigation, site } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { BrandMark } from './BrandMark';
import { IdentityText } from './IdentityText';

const linkClass = cn('inline-flex min-h-11 min-w-11 items-center text-sm font-medium hover:text-primary', colorTransition);

/** Site footer: the same brand mark and links as the header. The year is set when the site is built. */
export function SiteFooter({ home }: { home?: string }) {
  return (
    <footer className="border-t border-border surface-glass py-10">
      <Container className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <BrandMark className="size-9 shrink-0" />
          <div>
            <p className="font-semibold">{site.name}</p>
            <p className="text-sm text-muted-foreground"><IdentityText /></p>
          </div>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6">
            {/* Back to top stays on the current page. */}
            {[...navigation.map(({ label, href }) => ({ label, href: fromPage(href, home) })), { label: 'Back to top', href: '#top' }].map(({ label, href }) => (
              <li key={href}>
                <a href={href} className={linkClass}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} {site.name}
        </p>
      </Container>
    </footer>
  );
}
