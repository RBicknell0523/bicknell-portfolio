'use client';

import { useState } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { capabilities, diagramLabels, type DiagramNode } from '@/content/capabilities';
import { projects } from '@/content/projects';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

const BOX = { width: 160, height: 66 };
const projectTitle = (id: string) => projects.find((project) => project.id === id)?.title;
const POSITIONS: Record<DiagramNode, { x: number; y: number }> = {
  browser: { x: 0, y: 0 },
  ui: { x: 0, y: 112 },
  api: { x: 0, y: 224 },
  database: { x: 0, y: 336 },
  deploy: { x: 234, y: 112 },
  repository: { x: 234, y: 336 },
};
const REQUEST_PATH = 'M80 66V112M80 178V224M80 290V336';
const RELEASE_PATH = 'M314 336V178M234 145H160';
const WIRE_LABELS = [
  { text: 'request', x: 90, y: 94 },
  { text: 'fetch', x: 90, y: 206 },
  { text: 'query', x: 90, y: 318 },
  { text: 'push', x: 324, y: 262 },
  { text: 'deploy', x: 172, y: 136 },
];

function Diagram({ highlighted }: { highlighted: readonly DiagramNode[] }) {
  return (
    <svg viewBox="-1 -1 396 404" role="img" aria-labelledby="capability-diagram-t" aria-describedby="capability-diagram-d" className="h-auto w-full">
      <title id="capability-diagram-t">{capabilities.diagramTitle}</title>
      <desc id="capability-diagram-d">{capabilities.diagramDescription}</desc>
      <path d={`${REQUEST_PATH}${RELEASE_PATH}`} className="fill-none stroke-input" />
      <path data-trace d={REQUEST_PATH} pathLength={1} className="fill-none stroke-primary stroke-2" />
      {WIRE_LABELS.map(({ text, x, y }) => (
        <text key={text} x={x} y={y} className="fill-muted-foreground font-mono text-[14px]">
          {text}
        </text>
      ))}
      {(Object.keys(POSITIONS) as DiagramNode[]).map((id) => {
        const { x, y } = POSITIONS[id];
        const on = highlighted.includes(id);
        return (
          <g key={id} data-node={id} data-on={on || undefined}>
            <rect x={x} y={y} {...BOX} rx={6} className={cn('fill-background stroke-input', colorTransition, on && 'fill-[color-mix(in_srgb,var(--primary)_16%,var(--background))] stroke-primary stroke-2')} />
            <text x={x + 12} y={y + 29} className="fill-foreground text-[16px] font-semibold">
              {diagramLabels[id].name}
            </text>
            <text x={x + 12} y={y + 50} className="fill-muted-foreground font-mono text-[14px]">
              {diagramLabels[id].detail}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Four areas and a diagram of a web application: selecting an area highlights its parts.
 * From 1024px the list itself is the control, beside the diagram. Below that the diagram comes first with
 * its own buttons directly above it, so the result is always in view, and the list names are plain headings.
 */
export function CapabilityExplorer() {
  const [selected, setSelected] = useState(0);
  const { areas } = capabilities;
  const covers = areas[selected].covers;
  const summary = `${areas[selected].name}: ${covers.map((id) => diagramLabels[id].name).join(' and ')}`;

  return (
    <div className="grid-site items-start gap-y-12">
      <div className="col-span-4 md:col-span-8 lg:col-span-6">
        <p className="mb-4 hidden text-sm font-medium lg:block">{capabilities.hint}</p>
        <ul className="border-b border-border">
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
                    'hidden w-full cursor-pointer items-baseline justify-between gap-4 text-left uppercase after:absolute after:inset-0 group-hover:text-primary lg:flex',
                    colorTransition,
                    i === selected && 'text-primary',
                  )}
                >
                  {area.name}
                  {/* Visual cue only: aria-pressed already says which area is selected. */}
                  <span aria-hidden="true" className={cn('shrink-0 font-sans text-sm font-medium normal-case', i === selected ? 'text-primary' : 'text-muted-foreground underline underline-offset-4 group-hover:text-primary')}>
                    {i === selected ? capabilities.shown : capabilities.show}
                  </span>
                </button>
              </h3>
              <p className="mt-2 max-w-[58ch] text-muted-foreground">{area.description}</p>
              <ul aria-label={`${area.name} tools`} className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
                {area.tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
              <h4 className="mt-4 text-sm font-semibold text-primary">{capabilities.examplesTitle}</h4>
              <ul aria-label={`${area.name} examples`} className="text-sm">
                {area.examples.map(({ project, detail }) => (
                  <li key={project} className="lg:flex lg:items-baseline lg:gap-x-3">
                    {/* Above the row button's click area. */}
                    <a
                      href={`#${project}`}
                      className={cn('relative z-10 inline-flex min-h-11 items-center font-medium underline underline-offset-4 hover:text-primary lg:min-h-8', colorTransition)}
                    >
                      {projectTitle(project)}
                    </a>
                    <span className="-mt-2 block pb-2 text-muted-foreground lg:mt-0 lg:pb-0">{detail}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <figure className="order-first col-span-4 w-full max-w-md md:col-span-6 lg:order-none lg:max-w-none lg:sticky lg:top-[calc(var(--sticky-offset,5rem)+2rem)] lg:col-span-5 lg:col-start-8">
        <p className="mb-3 text-sm font-medium lg:hidden">{capabilities.hint}</p>
        <div role="group" aria-label="Areas" className="mb-5 grid grid-cols-2 gap-2 lg:hidden">
          {areas.map((area, i) => (
            <button
              key={area.name}
              type="button"
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              className={cn(
                'min-h-11 cursor-pointer rounded-md border px-3 py-2 text-left text-sm leading-tight font-medium',
                colorTransition,
                i === selected ? 'border-primary bg-background text-primary' : 'border-input hover:border-primary',
              )}
            >
              {area.name}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mb-4 text-sm font-medium">
          {summary}
        </p>
        <Reveal variant="trace">
          <Diagram highlighted={covers} />
        </Reveal>
        <figcaption className="mt-5 text-sm text-muted-foreground">
          {capabilities.diagramNote}
        </figcaption>
      </figure>
    </div>
  );
}
