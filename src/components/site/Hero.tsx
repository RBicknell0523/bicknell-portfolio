import { ArrowUpRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/button';
import { PauseMotionButton } from '@/components/ui/pause-motion-button';
import { hero } from '@/content/hero';
import { site } from '@/content/site';
import { HeroHeadline } from './HeroHeadline';
import { IdentityText } from './IdentityText';
import { HeroRibbons } from './HeroRibbons';

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

/**
 * Homepage hero. The ribbons are its environment, not a column: they run behind the header and the headline,
 * across 82% of the width from 1024px and the whole hero below that, where they have their own composition.
 * The negative margin pulls the hero up under the 5rem header.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-h"
      data-hero
      className="relative -mt-20 short:-mt-14 flex flex-col overflow-hidden lg:min-h-[min(100svh,61rem)] lg:justify-center"
    >
      <HeroRibbons className="absolute inset-0 lg:left-[18%]" />
      <Container data-hero-body className="relative z-10 pb-28 pt-24 sm:pb-56 sm:pt-28 lg:pb-10 lg:pt-28">
        <div data-hero-main>
        <div data-enter data-hero-id className="mb-5" style={delay(220)}>
          <p className="text-lg font-semibold">{site.name}</p>
          <p className="mt-1 font-mono text-meta uppercase text-muted-foreground"><IdentityText /></p>
        </div>
        <HeroHeadline id="hero-h" />
        </div>
        <div data-hero-side>
        <p data-enter data-clearing className="mt-6 max-w-[46ch] lg:mt-8 text-muted-foreground lg:max-w-[36ch] xl:max-w-[46ch]" style={delay(700)}>
          {hero.intro}
        </p>
        <div data-enter data-hero-actions className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:mt-8" style={delay(850)}>
          <Button asChild variant="metal" size="lg">
            <a href={hero.primary.href}>
              {hero.primary.label}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href={hero.secondary.href} download={hero.secondary.fileName}>
              {hero.secondary.label}
            </a>
          </Button>
        </div>
        </div>
      </Container>
      {/* The row is as wide as the page, so only its button takes presses: on a short window it lies over the buttons above. */}
      <Container className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-end pb-4 lg:pb-6">
        <PauseMotionButton className="pointer-events-auto" />
      </Container>
    </section>
  );
}
