'use client';

import { ChevronsLeftRight } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import type { CaseSection } from '@/content/projects';
import { Shot } from './Shot';
import { Switch } from './Switch';

const SIZES = '(min-width: 90rem) calc(83rem + (100vw - 90rem) * 0.45), 100vw';

/** Two pictures in one frame. Dragging the line, or the arrow keys, shows more of one or the other. */
export function Compare({ sliderLabel, ends, switchLabel, pairs }: Extract<CaseSection, { kind: 'compare' }>) {
  const [pair, setPair] = useState(0);
  const [at, setAt] = useState(50);
  const [left, right] = pairs[pair].images;
  return (
    <>
      {pairs.length > 1 ? <Switch label={switchLabel} options={pairs.map(({ label }) => label)} value={pair} onChange={setPair} /> : null}
      <div data-compare className="mt-8 elevate" style={{ '--at': `${at}%` } as CSSProperties}>
        <Shot key={right.src} image={right} sizes={SIZES} />
        <Shot key={left.src} image={left} sizes={SIZES} data-over />
        <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label={sliderLabel} aria-valuetext={`${at}% ${ends[0]}`} />
        <span data-compare-line aria-hidden="true">
          <span>
            <ChevronsLeftRight className="size-6" strokeWidth={2.5} />
          </span>
        </span>
      </div>
      <p data-compare-ends className="mt-3.5 flex justify-between font-semibold">
        {ends.map((end) => (
          <span key={end}>{end}</span>
        ))}
      </p>
    </>
  );
}
