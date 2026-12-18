import Image from 'next/image';
import { Section } from '@/components/layout/Section';
import { MaskLines } from '@/components/motion/MaskLines';
import { Reveal } from '@/components/motion/Reveal';
import { about } from '@/content/about';

/** About (Concept D): monochrome portrait left, heading and story right. Phones read heading, portrait, story. */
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
          <div data-portrait className="relative aspect-4/5 overflow-hidden rounded-md bg-muted">
            <Image
              data-reveal-inner
              src={about.portrait.src}
              alt={about.portrait.alt}
              width={about.portrait.width}
              height={about.portrait.height}
              sizes="(min-width: 90rem) 36rem, (min-width: 64rem) 41vw, (min-width: 48rem) 62vw, 100vw"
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
    </Section>
  );
}
