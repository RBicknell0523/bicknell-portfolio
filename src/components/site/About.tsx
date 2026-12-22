import Image from 'next/image';
import { Container } from '@/components/layout/Container';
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
  { label: 'Dates', value: current.since ?? current.dates },
  { label: 'Clearance', value: about.clearance },
];

/** About: the portrait fills the left side and fades into the page, with the story on the right and the current role across the foot. Phones read portrait, heading, story, role. Portrait styles in site.css. */
export function About({ id, lines }: { id: string; lines: string[] }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      className="relative overflow-clip pb-12 lg:flex lg:min-h-svh lg:scroll-mt-[calc(-1*var(--sticky-offset,0px))] lg:flex-col lg:justify-end lg:pt-28"
    >
      <div data-portrait className="relative h-[min(112vw,74svh)] overflow-hidden lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[52%]">
        <Image
          src={about.portrait.src}
          alt={about.portrait.alt}
          width={about.portrait.width}
          height={about.portrait.height}
          sizes="(min-width: 64rem) max(52vw, 75vh), 100vw"
          className="size-full object-cover object-[50%_11%]"
        />
      </div>
      <Container className="relative max-lg:-mt-14">
        <div className="grid-site">
          <div className="col-span-4 text-base leading-relaxed md:col-span-8 lg:col-span-6 lg:col-start-7">
            <Reveal as="h2" id={`${id}-h`} variant="mask" className="font-display text-section font-extrabold uppercase">
              <MaskLines lines={lines} />
            </Reveal>
            <p className="mt-6 text-lead font-medium">{about.lead}</p>
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-muted-foreground">
                {paragraph}
              </p>
            ))}
            <p className="mt-7 border-l-2 border-primary pl-5 font-medium">{about.closing}</p>
          </div>
        </div>
        <div className="rule-metal mt-10 pt-6 text-base lg:mt-14 min-[90rem]:flex min-[90rem]:items-end min-[90rem]:justify-between min-[90rem]:gap-10">
          <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3 min-[90rem]:flex min-[90rem]:gap-x-14">
            {currentFacts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <a
            href="#experience"
            className={cn('mt-3 inline-flex min-h-11 shrink-0 items-center font-medium underline underline-offset-4 hover:text-primary lg:mt-5 lg:min-h-8 min-[90rem]:mt-0', colorTransition)}
          >
            See my experience
          </a>
        </div>
      </Container>
    </section>
  );
}
