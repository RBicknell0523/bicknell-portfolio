import type { CSSProperties } from 'react';
import { Section } from '@/components/layout/Section';
import type { CaseSection } from '@/content/projects';
import { cn } from '@/lib/utils';
import { CameraWalk } from './CameraWalk';
import { Compare } from './Compare';
import { PhoneStates } from './PhoneStates';
import { Shot } from './Shot';
import { StepNumber } from './StepParts';
import { TwoPhones } from './TwoPhones';
import { Walkthrough } from './Walkthrough';

type Kind<K extends CaseSection['kind']> = Extract<CaseSection, { kind: K }>;
const partTitle = 'font-display text-project font-extrabold text-balance uppercase';

/** Numbered steps on one line, which fills with copper as it scrolls into view (site.css). */
function Line({ steps }: Kind<'line'>) {
  return (
    <ol data-line className="mt-12 grid gap-9 lg:grid-cols-4 lg:gap-8">
      {steps.map(({ title, text }, i) => (
        <li key={title} className="relative max-lg:pl-15">
          <StepNumber n={i + 1} className="bg-background max-lg:absolute max-lg:left-0 lg:mb-5" />
          <h3 className={partTitle}>{title}</h3>
          <p className="mt-2 max-w-[22rem] text-muted-foreground">{text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Cards that stay at the top of the window, so each one slides over the last. */
function Deck({ cards }: Kind<'deck'>) {
  return (
    <ol data-deck className="mt-10">
      {cards.map(({ title, text, mark, image }, i) => (
        <li key={title} style={{ '--i': i } as CSSProperties}>
          <div className="overflow-hidden rounded-xl border bg-background">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 px-5 py-4">
              <h3 className={partTitle}>{title}</h3>
              <p className="text-muted-foreground">{text}</p>
              {mark ? <p className="font-semibold text-primary">{mark}</p> : null}
            </div>
            <Shot image={image} sizes="(min-width: 90rem) calc(83rem + (100vw - 90rem) * 0.45), 100vw" className="h-auto w-full" />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Points({ items }: Kind<'points'>) {
  return (
    <dl className="mt-10 grid gap-x-20 gap-y-10 lg:mt-14 lg:grid-cols-2 lg:gap-y-14">
      {items.map(({ title, text, list }) => (
        <div key={title} className="border-t-2 border-primary pt-4">
          <dt className={partTitle}>{title}</dt>
          <dd className="mt-3 max-w-[34rem]">
            <p className="text-pretty text-muted-foreground lg:text-lg">{text}</p>
            {list ? (
              <ul className="mt-3 font-medium">
                {list.map((item) => (
                  <li key={item} className="border-b border-border py-2.5">
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A real problem and what came of it. The two sides of it are shown large beside the story. */
function Challenge({ facts, parts }: Kind<'challenge'>) {
  return (
    <div className={cn('mt-10 grid gap-x-28 gap-y-12 lg:mt-14', facts && 'lg:grid-cols-[5fr_7fr]')}>
      {facts ? (
        <dl className="grid content-start gap-y-8">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-display text-section leading-[.95] font-extrabold text-balance text-primary uppercase">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <dl className={facts ? undefined : 'grid gap-x-12 lg:grid-cols-3'}>
        {parts.map(({ label, text }) => (
          <div key={label} className={cn('border-t border-border py-5', facts && 'sm:grid sm:grid-cols-[7.5rem_1fr] sm:gap-x-4')}>
            <dt className="text-lg font-semibold">{label}</dt>
            <dd className={cn('mt-1.5 max-w-[34rem] text-pretty text-muted-foreground lg:text-lg', facts && 'sm:mt-0')}>{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Body({ section }: { section: CaseSection }) {
  switch (section.kind) {
    case 'walkthrough':
      return <Walkthrough {...section} />;
    case 'sides':
      return <TwoPhones {...section} />;
    case 'camera':
      return <CameraWalk {...section} />;
    case 'compare':
      return <Compare {...section} />;
    case 'line':
      return <Line {...section} />;
    case 'deck':
      return <Deck {...section} />;
    case 'points':
      return <Points {...section} />;
    case 'challenge':
      return <Challenge {...section} />;
  }
}

/** The parts of a case study that are its own, in order. Every other one sits on the raised tone. */
export function CaseSections({ sections }: { sections: readonly CaseSection[] }) {
  return sections.map((section, i) => {
    const id = `part-${i + 1}-h`;
    return (
      <Section key={section.title} labelledBy={id} tone={i % 2 ? 'base' : 'surface'} className={i % 2 ? undefined : 'border-y border-border'}>
        {section.kind === 'states' ? (
          <PhoneStates id={id} {...section} />
        ) : (
          <>
            <h2 id={id} className="max-w-[11em] font-display text-section font-extrabold text-balance uppercase">
              {section.title}
            </h2>
            {'text' in section && section.text ? <p className="mt-5 max-w-[38rem] text-pretty text-muted-foreground lg:text-lg">{section.text}</p> : null}
            <Body section={section} />
            {'note' in section && section.note ? <p className="mt-10 max-w-[40rem] text-sm text-muted-foreground">{section.note}</p> : null}
          </>
        )}
      </Section>
    );
  });
}
