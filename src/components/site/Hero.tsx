import { ArrowUpRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/button';
import { PauseMotionButton } from '@/components/ui/pause-motion-button';
import { hero } from '@/content/hero';
import { site } from '@/content/site';
import { HeroHeadline } from './HeroHeadline';
import { HeroRibbons } from './HeroRibbons';

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

/** Homepage hero. Below 1024px the ribbons sit under the copy; from 1024px they fill the right side, clear of the text. */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-h"
      className="relative flex flex-col overflow-hidden lg:min-h-[min(calc(100svh-5rem),56rem)] lg:justify-center"
    >
      <Container className="relative z-10 pb-6 pt-8 lg:py-12">
        <div data-enter className="mb-6" style={delay(220)}>
          <p className="text-lg font-semibold">{site.name}</p>
          <p className="mt-1 font-mono text-meta uppercase text-muted-foreground">{hero.identity}</p>
        </div>
        <HeroHeadline id="hero-h" />
        <p data-enter className="mt-8 max-w-[46ch] text-muted-foreground lg:max-w-[36ch] xl:max-w-[46ch]" style={delay(700)}>
          {hero.intro}
        </p>
        <div data-enter className="mt-8 flex flex-col gap-3 sm:flex-row" style={delay(850)}>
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
      </Container>
      <HeroRibbons className="relative h-64 sm:h-80 lg:absolute lg:inset-y-0 lg:left-[44%] lg:right-0 lg:h-auto" />
      <Container className="relative z-10 flex justify-end pb-6 lg:absolute lg:inset-x-0 lg:bottom-0">
        <PauseMotionButton />
      </Container>
    </section>
  );
}
