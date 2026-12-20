import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/button';
import { projects, work, type Project } from '@/content/projects';
import { caseStudyPath, HOME_PATH } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { CaseOpening } from './CaseOpening';
import { CaseSections } from './CaseSections';
import { NewTab } from './NewTab';

/** One labelled fact: label left, value right. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-x-3 border-t border-border py-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

/** A project's own page: what it is, what Robert did, its own sections, then the next project. */
export function CaseStudy({ project }: { project: Project }) {
  const { title, description, part, link, image, caseStudy } = project;
  const { phone } = caseStudy;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const links = [...(link ? [link] : []), ...(caseStudy.links ?? [])];
  return (
    <article aria-labelledby="case-h">
      <Container className="pt-6 lg:pt-10">
        <a
          href={`${HOME_PATH}#projects`}
          className={cn('inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:text-primary', colorTransition)}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All projects
        </a>
        <div className="mt-4 grid items-end gap-x-12 gap-y-6 lg:grid-cols-[8fr_4fr]">
          <h1 id="case-h" className="font-display text-case font-extrabold text-balance uppercase">
            {title}
          </h1>
          <div>
            <p className="max-w-[34rem] text-lead font-medium">{description}</p>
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
        </div>
        <CaseOpening image={image} phone={phone} />

        <div className={cn('grid gap-x-28 gap-y-10 pb-section lg:grid-cols-[6fr_5fr]', phone ? 'pt-24 lg:pt-36' : 'pt-12 lg:pt-20')}>
          <div>
            <h2 className="font-display text-project font-extrabold uppercase">{work.partTitle}</h2>
            <ul className="mt-4 text-xl leading-snug font-medium">
              {part.map((item) => (
                <li key={item} className="border-t border-border py-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <dl className="self-start">
            <Fact label="Type">{caseStudy.type}</Fact>
            <Fact label="Built with">
              <ul className="flex flex-wrap gap-x-4">
                {[...caseStudy.tools, ...(caseStudy.aiAssisted ? [work.aiLabel] : [])].map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </Fact>
            <Fact label="Status">{caseStudy.status}</Fact>
          </dl>
        </div>
      </Container>

      <CaseSections sections={caseStudy.sections} />

      <a href={caseStudyPath(next.id)} className={cn('block border-t border-border py-section hover:text-primary', colorTransition)}>
        <Container>
          <span className="block text-muted-foreground">Next project</span>
          <span className="mt-2 block font-display text-case font-extrabold text-balance uppercase">{next.title}</span>
        </Container>
      </a>
    </article>
  );
}
