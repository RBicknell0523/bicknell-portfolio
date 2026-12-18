import { MaskLines } from '@/components/motion/MaskLines';
import { Reveal } from '@/components/motion/Reveal';

type SectionHeadProps = {
  /** Heading id, referenced by Section labelledBy. */
  id: string;
  /** One entry per visual line. */
  lines: string[];
  intro?: string;
};

/** Concept D section head: copper rule, condensed title left, short intro right. */
export function SectionHead({ id, lines, intro }: SectionHeadProps) {
  return (
    <div className="grid-site rule-metal mb-[clamp(2.5rem,5vw,4rem)] pt-5">
      <Reveal
        as="h2"
        id={id}
        variant="mask"
        className="col-span-4 font-display text-section font-extrabold uppercase md:col-span-8 lg:col-span-7"
      >
        <MaskLines lines={lines} />
      </Reveal>
      {intro ? (
        <p className="col-span-4 mt-4 max-w-[46ch] self-end text-muted-foreground md:col-span-8 lg:col-span-5 lg:col-start-8 lg:mt-0">
          {intro}
        </p>
      ) : null}
    </div>
  );
}
