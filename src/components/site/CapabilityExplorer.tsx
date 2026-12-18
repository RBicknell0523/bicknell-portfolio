'use client';

import { useState } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { capabilities, diagramLabels, type DiagramNode } from '@/content/capabilities';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

const BOX = { width: 140, height: 60 };
const POSITIONS: Record<DiagramNode, { x: number; y: number }> = {
  browser: { x: 0, y: 0 },
  ui: { x: 0, y: 110 },
  api: { x: 0, y: 220 },
  database: { x: 0, y: 330 },
  deploy: { x: 210, y: 110 },
  repository: { x: 210, y: 330 },
};
const REQUEST_PATH = 'M70 60V110M70 170V220M70 280V330';
const RELEASE_PATH = 'M280 330V170M210 140H140';
const WIRE_LABELS = [
  { text: 'request', x: 80, y: 89 },
  { text: 'fetch', x: 80, y: 199 },
  { text: 'query', x: 80, y: 309 },
  { text: 'push', x: 290, y: 254 },
  { text: 'deploy', x: 153, y: 131 },
];

function Diagram({ highlighted }: { highlighted: readonly DiagramNode[] }) {
  return (
    <svg viewBox="-1 -1 352 392" role="img" aria-labelledby="capability-diagram-t" aria-describedby="capability-diagram-d" className="h-auto w-full">
      <title id="capability-diagram-t">{capabilities.diagramTitle}</title>
      <desc id="capability-diagram-d">{capabilities.diagramDescription}</desc>
      <path d={`${REQUEST_PATH}${RELEASE_PATH}`} className="fill-none stroke-input" />
      <path data-trace d={REQUEST_PATH} pathLength={1} className="fill-none stroke-primary stroke-2" />
      {WIRE_LABELS.map(({ text, x, y }) => (
        <text key={text} x={x} y={y} className="fill-muted-foreground font-mono text-[12px]">
          {text}
        </text>
      ))}
      {(Object.keys(POSITIONS) as DiagramNode[]).map((id) => {
        const { x, y } = POSITIONS[id];
        const on = highlighted.includes(id);
        return (
          <g key={id} data-node={id} data-on={on || undefined}>
            {/* Highlighting needs the list beside the diagram, so it only shows from 1024px. */}
            <rect x={x} y={y} {...BOX} rx={6} className={cn('fill-background stroke-input', on && 'lg:stroke-primary lg:stroke-2')} />
            <text x={x + 12} y={y + 27} className="fill-foreground text-[15px] font-semibold">
              {diagramLabels[id].name}
            </text>
            <text x={x + 12} y={y + 46} className="fill-muted-foreground font-mono text-[12px]">
              {diagramLabels[id].detail}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Four areas beside a diagram of a web application. From 1024px, selecting an area highlights its parts.
 * Below that the diagram is under the list, out of sight of any selection, so the names are plain headings.
 */
export function CapabilityExplorer() {
  const [selected, setSelected] = useState(0);
  const { areas } = capabilities;
  const covers = areas[selected].covers;

  return (
    <div className="grid-site items-start gap-y-12">
      <ul className="col-span-4 border-b border-border md:col-span-8 lg:col-span-6">
        {areas.map((area, i) => (
          <li key={area.name} className="group relative border-t border-border py-6 lg:pl-5">
            <span
              aria-hidden="true"
              className={cn(
                'absolute inset-y-6 left-0 hidden w-0.5 origin-top bg-primary transition-transform duration-[var(--dur-component)] ease-[var(--ease-arrive)] lg:block',
                i !== selected && 'scale-y-0',
              )}
            />
            <h3 className="font-display text-2xl font-extrabold uppercase">
              <span className="lg:hidden">{area.name}</span>
              {/* The button's ::after covers the whole row, so a click anywhere on it selects the area. */}
              <button
                type="button"
                aria-pressed={i === selected}
                onClick={() => setSelected(i)}
                className={cn(
                  'hidden cursor-pointer text-left uppercase after:absolute after:inset-0 group-hover:text-primary lg:block',
                  colorTransition,
                  i === selected && 'text-primary',
                )}
              >
                {area.name}
              </button>
            </h3>
            <p className="mt-2 max-w-[58ch] text-muted-foreground">{area.description}</p>
            <ul aria-label={`${area.name} tools`} className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
              {area.tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <figure className="col-span-4 w-full max-w-md md:col-span-6 lg:sticky lg:top-[calc(var(--sticky-offset,5rem)+2rem)] lg:col-span-5 lg:col-start-8">
        <p className="mb-6 hidden text-sm text-muted-foreground lg:block">{capabilities.hint}</p>
        <Reveal variant="trace">
          <Diagram highlighted={covers} />
        </Reveal>
        <figcaption className="mt-5 text-sm text-muted-foreground">
          <span aria-live="polite" className="mb-1 hidden font-medium text-foreground lg:block">
            {areas[selected].name}: {covers.map((id) => diagramLabels[id].name).join(' and ')}
          </span>
          {capabilities.diagramNote}
        </figcaption>
      </figure>
    </div>
  );
}
