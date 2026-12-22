import type { CSSProperties } from 'react';
import { KeywordRotator } from '@/components/motion/KeywordRotator';
import { hero } from '@/content/hero';

const words = hero.headline.keywords.map((word) => `${word}.`);

/** The page's h1. One real copy of the text: only the rotating word is decorative, and repeats the sr-only list. */
export function HeroHeadline({ id }: { id: string }) {
  return (
    <h1
      id={id}
      data-enter="rise"
      className="font-display text-hero-stacked font-extrabold uppercase"
      style={{ '--d': '340ms' } as CSSProperties}
    >
      {hero.headline.lines.map((line) => (
        <span key={line} className="whitespace-nowrap">
          {line} <br />
        </span>
      ))}
      <span className="whitespace-nowrap">
        <span data-lead>{hero.headline.lead}</span> <span className="sr-only">{hero.headline.keywordsText}</span>
        <KeywordRotator words={words} wordClassName="text-metal metal-sheen" />
      </span>
    </h1>
  );
}
