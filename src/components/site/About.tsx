import Image from 'next/image';
import { Section } from '@/components/layout/Section';
import { MaskLines } from '@/components/motion/MaskLines';
import { Reveal } from '@/components/motion/Reveal';
import { about } from '@/content/about';
import { roles } from '@/content/experience';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

const current = roles[0];
const currentFacts = [
  { label: 'Current role', value: current.title },
  { label: 'Organization', value: current.organization },
  { label: 'Program', value: current.program },
  { label: 'Dates', value: current.dates },
];

/** About (Concept D): monochrome portrait left, heading and story right, current role across the foot. Phones read heading, portrait, story, role. */
export function About({ id, lines }: { id: string; lines: string[] }) {
  return (
    <Section id={id} labelledBy={`${id}-h`}>
      <div className="grid-site items-start gap-y-8 lg:grid-rows-[auto_1fr]">
        <Reveal
          as="h2"
          id={`${id}-h`}
          variant="mask"
          className="col-span-4 font-display text-section font-extrabold uppercase md:col-span-8 lg:col-span-6 lg:col-start-7 lg:pt-8"
        >
          <MaskLines lines={lines} />
        </Reveal>
        <Reveal variant="clip" className="col-span-4 md:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div data-portrait className="relative aspect-4/5 overflow-hidden rounded-md bg-muted elevate">
            <Image
              data-reveal-inner
              src={about.portrait.src}
              alt={about.portrait.alt}
              width={about.portrait.width}
              height={about.portrait.height}
              sizes="(min-width: 90rem) calc(36rem + (100vw - 90rem) * 0.19), (min-width: 64rem) 41vw, (min-width: 48rem) 62vw, 100vw"
              className="size-full object-cover object-[50%_15%]"
            />
          </div>
        </Reveal>
        <div className="col-span-4 max-w-[58ch] space-y-4 text-muted-foreground md:col-span-8 lg:col-span-6 lg:col-start-7">
          <p className="text-xl leading-normal text-foreground">{about.lead}</p>
          {about.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p className="mt-8 border-t border-border pt-6 font-medium text-foreground">{about.closing}</p>
        </div>
      </div>
      <div className="mt-12 border-y border-input py-6 lg:mt-16 lg:flex lg:items-end lg:justify-between lg:gap-10">
        <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:flex lg:gap-x-14">
          {currentFacts.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <a
          href="#experience"
          className={cn('mt-4 inline-flex min-h-11 shrink-0 items-center font-medium underline underline-offset-4 hover:text-primary lg:mt-0 lg:min-h-8', colorTransition)}
        >
          See my experience
        </a>
      </div>
    </Section>
  );
}
