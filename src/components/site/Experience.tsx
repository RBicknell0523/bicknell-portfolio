import type { ReactNode } from 'react';
import { Section } from '@/components/layout/Section';
import { MaskLines } from '@/components/motion/MaskLines';
import { Reveal } from '@/components/motion/Reveal';
import { certificates, education, roles, type Role } from '@/content/experience';
import { CaseStudyLink } from './CaseStudyLink';

type StopProps = {
  id: string;
  dates: string;
  heading: string;
  /** Job title, or the school. */
  title: string;
  /** The formal program, if there is one. */
  program?: string;
  history?: string;
  description?: string;
  duties?: Role['duties'];
  notes?: readonly string[];
  notesLabel: string;
  /** Right-hand column: figures or certificates. */
  children: ReactNode;
};

/** One stop on the copper line. The dates come after the heading in the code, so screen readers hear what they belong to. */
function Stop({ id, dates, heading, title, program, history, description, duties, notes, notesLabel, children }: StopProps) {
  return (
    <article id={id} aria-labelledby={`${id}-h`} data-stop>
      <div className="grid items-start gap-x-12 gap-y-7 text-base leading-relaxed lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col">
          <h3 id={`${id}-h`} className="font-display text-stop font-extrabold uppercase">
            {heading}
          </h3>
          <p data-stop-dates className="font-medium">
            {dates}
          </p>
          <p className="mt-3 text-lg font-medium">{title}</p>
          {program ? <p className="text-muted-foreground">{program}</p> : null}
          {history ? <p className="text-muted-foreground">{history}</p> : null}
          {description ? <p className="mt-4 max-w-[38rem] text-muted-foreground">{description}</p> : null}
          {duties ? (
            <dl data-duties className="mt-6 max-w-[46rem]">
              {duties.map(({ name, text, project }) => (
                <div key={name}>
                  <dt className="font-semibold">{name}</dt>
                  <dd className="text-muted-foreground">
                    <p>{text}</p>
                    {project ? <CaseStudyLink project={project} className="mt-1 text-foreground" /> : null}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {notes ? (
            <ul aria-label={notesLabel} className="mt-4 flex flex-wrap gap-x-5 gap-y-0.5 font-medium">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          ) : null}
        </div>
        {children}
      </div>
    </article>
  );
}

/** Professional experience: three stops on one copper line, which fills as the page scrolls (site.css). */
export function Experience({ id, lines }: { id: string; lines: string[] }) {
  return (
    <Section id={id} labelledBy={`${id}-h`}>
      <Reveal as="h2" id={`${id}-h`} variant="mask" className="font-display text-section font-extrabold uppercase">
        <MaskLines lines={lines} />
      </Reveal>
      <div data-path className="mt-[clamp(2.5rem,6vw,5rem)]">
        <i data-path-line aria-hidden="true" />
        {roles.map(({ id, dates, organization, title, program, history, description, duties, focus, figures }) => (
          <Stop key={id} {...{ id, dates, title, program, history, description, duties }} heading={organization} notes={focus} notesLabel="Focus areas">
            <dl className="grid grid-cols-2 gap-x-5 gap-y-6 lg:grid-cols-1">
              {figures.map(({ value, label }) => (
                // The label comes first for screen readers; the number shows first.
                <div key={label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-2 text-[.9375rem] leading-snug text-muted-foreground">{label}</dt>
                  <dd data-figure className="font-display text-figure font-extrabold">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </Stop>
        ))}
        <Stop
          id="education"
          dates={education.dates}
          heading={education.title}
          title={education.school}
          program={education.program}
          description={education.description}
          notes={[education.status]}
          notesLabel="Status"
        >
          <div className="grid gap-x-8 gap-y-7 md:grid-cols-2 lg:grid-cols-1">
            {certificates.map(({ title, issuer, items }) => (
              <div key={title}>
                <h3 className="font-display text-2xl font-extrabold uppercase">{title}</h3>
                {issuer ? <p className="mt-1 text-[.9375rem] leading-snug text-muted-foreground">{issuer}</p> : null}
                <ul className="mt-2">
                  {items.map((item) => (
                    <li key={item} className="border-t border-border py-2">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Stop>
      </div>
    </Section>
  );
}
