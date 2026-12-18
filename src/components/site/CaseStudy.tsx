import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/button';
import { projects, work, type Project } from '@/content/projects';
import { caseStudyPath, HOME_PATH } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { NewTab } from './NewTab';

/** One labelled fact: label left, value right. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-x-3 border-b border-border py-3">
      <dt className="font-mono text-meta leading-6 text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** A project's own page: what it is, what Robert did, the details behind it, then the next project. No scroll effects: this page is for reading. */
export function CaseStudy({ project }: { project: Project }) {
  const { title, description, part, link, image, features, caseStudy } = project;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const links = [...(link ? [link] : []), ...(caseStudy.links ?? [])];
  return (
    <article aria-labelledby="case-h">
      <Container className="pt-6 pb-section lg:pt-10">
        <a
          href={`${HOME_PATH}#projects`}
          className={cn('inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:text-primary', colorTransition)}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All projects
        </a>
        <div className="mt-4 grid-site items-end gap-y-6">
          <h1 id="case-h" className="col-span-4 font-display text-section font-extrabold text-balance uppercase md:col-span-8 lg:col-span-7">
            {title}
          </h1>
          <p className="col-span-4 max-w-[62ch] text-muted-foreground md:col-span-8 lg:col-span-5">{description}</p>
        </div>
        <div className="mt-8 overflow-hidden rounded-md border border-border elevate lg:mt-12">
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 90rem) calc(83rem + (100vw - 90rem) * 0.45), 100vw" preload className="h-auto w-full" />
        </div>

        <div className="mt-10 grid-site gap-y-10 lg:mt-16">
          <div className="col-span-4 md:col-span-8 lg:col-span-6">
            <h2 className="font-display text-project font-extrabold uppercase">{work.partTitle}</h2>
            <ul className="mt-4 text-xl leading-snug font-medium">
              {part.map((item) => (
                <li key={item} className="border-t border-border py-3">
                  {item}
                </li>
              ))}
            </ul>
            {links.length ? (
              <p className="mt-6 flex flex-wrap gap-3">
                {links.map(({ label, href }, i) => (
                  <Button key={href} asChild variant={i === 0 ? 'metal' : 'outline'} size="lg">
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {label}
                      <NewTab />
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  </Button>
                ))}
              </p>
            ) : null}
          </div>
          <dl className="col-span-4 self-start border-t border-border md:col-span-8 lg:col-span-5 lg:col-start-8">
            <Fact label="Type">{caseStudy.type}</Fact>
            <Fact label="Built with">
              <ul className="flex flex-wrap gap-x-4">
                {caseStudy.tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </Fact>
            {caseStudy.aiAssisted ? <Fact label="Process">{work.aiLabel}</Fact> : null}
            <Fact label="Status">{caseStudy.status}</Fact>
          </dl>
        </div>
      </Container>

      <Section labelledBy="details-h" tone="sunk">
        <div className="grid-site gap-y-8">
          <h2 id="details-h" className="col-span-4 font-display text-project font-extrabold uppercase md:col-span-8 lg:col-span-4">
            {caseStudy.detailsTitle}
          </h2>
          <dl className="col-span-4 border-t border-input md:col-span-8 lg:col-span-7 lg:col-start-6">
            {caseStudy.details.map((detail) => (
              <div key={detail.title} className="border-b border-input py-5">
                <dt className="text-lg font-semibold">{detail.title}</dt>
                <dd className="mt-1 max-w-[62ch] text-muted-foreground">{detail.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Container className="py-section">
        {features ? (
          <>
            <h2 className="font-display text-project font-extrabold uppercase">Features</h2>
            <dl className="mt-4 grid gap-x-8 border-t border-border sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ name, detail }) => (
                <div key={name} className="border-b border-border py-5">
                  <dt className="font-display text-2xl font-extrabold uppercase">{name}</dt>
                  <dd className="mt-1 text-muted-foreground">{detail}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}
        {caseStudy.gallery.length ? (
          <div className={cn('grid gap-8 lg:grid-cols-2', features && 'mt-12 lg:mt-16')}>
            {caseStudy.gallery.map(({ caption, ...shot }) => (
              <figure key={shot.src}>
                <div className="overflow-hidden rounded-md border border-border elevate">
                  <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(min-width: 90rem) calc(41rem + (100vw - 90rem) * 0.22), (min-width: 64rem) 46vw, 100vw" className="h-auto w-full" />
                </div>
                <figcaption className="mt-3 text-sm text-muted-foreground">{caption}</figcaption>
              </figure>
            ))}
          </div>
        ) : null}
        {caseStudy.note ? <p className="mt-8 max-w-[62ch] text-sm text-muted-foreground">{caseStudy.note}</p> : null}
        <a
          href={caseStudyPath(next.id)}
          className={cn('mt-16 flex items-center justify-between gap-6 border-y border-input py-6 hover:text-primary', colorTransition)}
        >
          <span>
            <span className="block text-sm text-muted-foreground">Next project</span>
            <span className="mt-1 block font-display text-project font-extrabold uppercase">{next.title}</span>
          </span>
          <ArrowRight className="size-7 shrink-0" aria-hidden="true" />
        </a>
      </Container>
    </article>
  );
}
