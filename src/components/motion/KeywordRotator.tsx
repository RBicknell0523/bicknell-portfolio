'use client';

import { useEffect, useState } from 'react';
import { useMotionPaused } from '@/lib/motion';
import { cn } from '@/lib/utils';

type KeywordRotatorProps = {
  words: string[];
  /** Milliseconds between swaps. */
  interval?: number;
  /** Classes for each word, for example "text-metal metal-sheen". */
  wordClassName?: string;
};

/**
 * Decorative rotating keyword (spec 4.2 and 5.4).
 * Visual only: the parent must carry the full word list in an sr-only element, because this
 * renders aria-hidden, is excluded from text selection (it repeats that list) and never announces changes. Stops when motion is paused or the tab is hidden.
 */
export function KeywordRotator({ words, interval = 2800, wordClassName }: KeywordRotatorProps) {
  const paused = useMotionPaused();
  const [{ index, leaving }, setState] = useState<{ index: number; leaving: number | null }>({ index: 0, leaving: null });

  useEffect(() => {
    if (paused || words.length < 2) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setState((s) => ({ index: (s.index + 1) % words.length, leaving: s.index }));
    }, interval);
    return () => window.clearInterval(id);
  }, [paused, interval, words.length]);

  return (
    <span className="kw select-none" aria-hidden="true">
      {words.map((word, i) => (
        <span
          key={word}
          className={cn(wordClassName)}
          data-active={i === index ? '' : undefined}
          data-leaving={i === leaving && i !== index ? '' : undefined}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
