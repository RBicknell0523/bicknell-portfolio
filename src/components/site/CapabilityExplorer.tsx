'use client';

import { useState, type CSSProperties } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { capabilities, diagramLabels, type DiagramNode } from '@/content/capabilities';
import { projects } from '@/content/projects';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

const projectTitle = (id: string) => projects.find((project) => project.id === id)?.title;

type Place = readonly [x: number, y: number];
/** Places in percent of the diagram: across the window from 1024px, downwards below that. They match the copper pictures. */
const STOPS: Record<DiagramNode, { wide: Place; tall: Place }> = {
  browser: { wide: [14, 34.5], tall: [15, 9] },
  ui: { wide: [38, 34.5], tall: [15, 34.5] },
  api: { wide: [62, 34.5], tall: [15, 60] },
  database: { wide: [86, 34.5], tall: [15, 85.5] },
  deploy: { wide: [62, 73.5], tall: [80, 34.5] },
  repository: { wide: [86, 73.5], tall: [80, 64] },
};
const NODES = Object.keys(STOPS) as DiagramNode[];
/** Desktop only: phones have no room between the stops. */
const WIRE_LABELS: { text: string; wide: Place }[] = [
  { text: 'request', wide: [26, 13] },
  { text: 'fetch', wide: [50, 13] },
  { text: 'query', wide: [74, 13] },
  { text: 'push', wide: [74, 84.5] },
  { text: 'deploy', wide: [45.5, 73] },
];
const at = ({ wide, tall = wide }: { wide: Place; tall?: Place }) =>
  ({ '--wx': `${wide[0]}%`, '--wy': `${wide[1]}%`, '--tx': `${tall[0]}%`, '--ty': `${tall[1]}%` }) as CSSProperties;

/** The copper rests in shadow. One lit copy per stop shows only around that stop, and fades in when an area covers it. */
function Diagram({ lit }: { lit: readonly DiagramNode[] }) {
  return (
    <div data-diagram role="img" aria-label={capabilities.diagramTitle} aria-describedby="capability-diagram-d">
      <div data-copper />
      {NODES.map((id) => (
        <div key={id} data-copper data-light={lit.includes(id) ? 'on' : 'off'} style={at(STOPS[id])} />
      ))}
      {WIRE_LABELS.map(({ text, wide }) => (
        <span key={text} data-wire style={at({ wide })}>
          {text}
        </span>
      ))}
      {NODES.map((id) => (
        <div key={id} data-node={id} data-on={lit.includes(id) || undefined} style={at(STOPS[id])}>
          <i />
          <p>
            <b className="font-display font-extrabold uppercase">{diagramLabels[id].name}</b>
            <span>{diagramLabels[id].detail}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

function Tools({ area, className }: { area: (typeof capabilities.areas)[number]; className: string }) {
  return (
    <ul aria-label={`${area.name} tools`} className={cn('flex flex-wrap gap-x-4 gap-y-0.5 text-sm font-medium', className)}>
      {area.tools.map((tool) => (
        <li key={tool}>{tool}</li>
      ))}
    </ul>
  );
}

/**
 * Selecting an area lights its parts of the diagram and shows its details. The areas sit above the diagram on phones
 * and below it, with their tools, from 1024px. Without JavaScript every area's details show (capabilities.css).
 */
export function CapabilityExplorer() {
  const [selected, setSelected] = useState(0);
  const { areas } = capabilities;
  const { name, covers } = areas[selected];

  return (
    <div className="flex flex-col">
      <ul aria-label="Areas" className="page-edges mt-4 grid grid-cols-2 gap-2 lg:order-1 lg:mt-5 lg:grid-cols-4 lg:gap-x-6 xl:gap-x-8">
        {areas.map((area, i) => (
          <li key={area.name} data-area data-on={i === selected || undefined} className="relative">
            <button
              type="button"
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              className={cn(
                'size-full min-h-11 cursor-pointer rounded-md border px-3 py-2 text-left text-sm leading-tight font-medium',
                // From 1024px the ::after covers the whole column, so a click on its tools counts too.
                'lg:h-auto lg:min-h-0 lg:rounded-none lg:border-0 lg:p-0 lg:font-display lg:text-xl lg:leading-[1.1] xl:text-2xl lg:font-extrabold lg:uppercase lg:after:absolute lg:after:inset-0',
                colorTransition,
                i === selected ? 'border-primary text-primary' : 'border-input hover:border-primary hover:text-primary',
              )}
            >
              {area.name}
            </button>
            <Tools area={area} className="mt-2 max-lg:hidden lg:max-xl:gap-x-3" />
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="sr-only">
        {`${name}: ${covers.map((id) => diagramLabels[id].name).join(' and ')}`}
      </p>

      <div className="relative mt-2 lg:-mt-6">
        <Reveal variant="light">
          <Diagram lit={covers} />
        </Reveal>
        <p id="capability-diagram-d" className="sr-only">
          {capabilities.diagramDescription}
        </p>
        <div data-panels className="page-edges">
          {areas.map((area, i) => (
            <div key={area.name} data-panel data-on={i === selected || undefined}>
              <h3 className="mb-1.5 text-base leading-snug font-semibold">{area.name}</h3>
              <p className="text-base leading-normal text-muted-foreground">{area.description}</p>
              <Tools area={area} className="mt-3 lg:hidden" />
              <h4 className="mt-3 text-sm font-semibold text-primary">{capabilities.examplesTitle}</h4>
              <ul aria-label={`${area.name} examples`} className="grid grid-cols-2 gap-x-5 text-sm leading-snug">
                {area.examples.map(({ project, detail }) => (
                  <li key={project}>
                    <a
                      href={`#${project}`}
                      className={cn('inline-flex min-h-11 items-center font-medium underline underline-offset-4 hover:text-primary', colorTransition)}
                    >
                      {projectTitle(project)}
                    </a>
                    <span className="-mt-1.5 block text-muted-foreground">{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <p className="page-edges mt-3 text-sm text-muted-foreground lg:order-2 lg:mt-4">{capabilities.diagramNote}</p>
    </div>
  );
}
