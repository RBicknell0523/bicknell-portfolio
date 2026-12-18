import type { CSSProperties } from 'react';
import { Section } from '@/components/layout/Section';
import { SectionHead } from '@/components/layout/SectionHead';
import { Reveal } from '@/components/motion/Reveal';
import { philosophy } from '@/content/philosophy';

/** Development philosophy: an obsidian band in both themes, with five steps joined by a copper path. Across from 1024px, downwards below that. */
export function Philosophy({ id, lines }: { id: string; lines: string[] }) {
  const { intro, steps } = philosophy;
  return (
    <Section id={id} labelledBy={`${id}-h`} tone="obsidian">
      <SectionHead id={`${id}-h`} lines={lines} intro={intro} />
      {/* role="list": Safari stops announcing a list once its numbers are styled away. */}
      <Reveal as="ol" variant="trace" role="list" className="lg:grid lg:grid-cols-5">
        {steps.map(({ name, description, example }, i) => (
          <li
            key={name}
            className="relative grid grid-cols-[2.5rem_1fr] gap-x-5 pb-10 last:pb-0 lg:block lg:pr-6 lg:pb-0 lg:last:pr-0"
            style={{ '--i': i } as CSSProperties}
          >
            {i < steps.length - 1 ? (
              <span
                data-trace-line
                aria-hidden="true"
                className="absolute top-10 bottom-0 left-[calc(1.25rem-1px)] w-0.5 bg-primary lg:top-[calc(1.25rem-1px)] lg:right-0 lg:bottom-auto lg:left-10 lg:h-0.5 lg:w-auto"
              />
            ) : null}
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full border-2 border-primary font-display text-xl leading-none font-extrabold text-primary"
            >
              {i + 1}
            </span>
            <div className="pt-1.5 lg:pt-6">
              <h3 className="font-display text-2xl font-extrabold uppercase">{name}</h3>
              <p className="mt-2 max-w-[48ch] text-muted-foreground">{description}</p>
              <p className="mt-3 max-w-[48ch] text-sm font-medium">{example}</p>
            </div>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
