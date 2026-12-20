import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/button';
import { homeProjectPath, projects, work, type Project } from '@/content/projects';
import { caseStudyPath, HOME_PATH } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { CaseOpening } from './CaseOpening';
import { CaseSections } from './CaseSections';
import { NewTab } from './NewTab';
import { ProjectTitle } from './ProjectTitle';

/** One labelled fact: label left, value right. In the opening row it sits above its value on wider screens. */
function Fact({ label, stacked, children }: { label: string; stacked?: boolean; children: ReactNode }) {
  return (
    <div className={cn('grid grid-cols-[6.5rem_1fr] gap-x-3 border-t border-border py-3', stacked && 'md:block md:pb-0')}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

/** A project's own page: what it is, why it exists, what Robert did, its own sections, then where to go next. */
export function CaseStudy({ project }: { project: Project }) {
  const { description, link, caseStudy } = project;
  const { phone } = caseStudy;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const more = projects.filter((p) => p !== project && p !== next);
  const links = [...(link ? [link] : []), ...(caseStudy.links ?? [])];
  return (
    <article aria-labelledby="case-h">
      <Container className="pt-6 lg:pt-10">
        <a
          href={homeProjectPath(project)}
          className={cn('inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:text-primary', colorTransition)}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All projects
        </a>
        <div className="mt-4 grid items-end gap-x-12 gap-y-6 lg:grid-cols-[8fr_4fr] short:sm:grid-cols-[7fr_5fr] short:sm:items-start short:sm:gap-x-8">
          <h1 id="case-h" className="font-display text-case font-extrabold text-balance uppercase">
            <ProjectTitle project={project} />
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
        <dl className="mt-8 md:grid md:grid-cols-3 md:gap-x-12 lg:mt-9">
          <Fact label="Type" stacked>{caseStudy.type}</Fact>
          <Fact label="Role" stacked>{caseStudy.role}</Fact>
          <Fact label="Status" stacked>{caseStudy.status}</Fact>
        </dl>
        <CaseOpening project={project} />

        <div className={cn('grid gap-x-28 gap-y-12 pb-section lg:grid-cols-2 lg:grid-rows-[auto_1fr]', phone ? 'pt-24 lg:pt-36' : 'pt-12 lg:pt-20')}>
          <div>
            <h2 className="font-display text-project font-extrabold uppercase">{work.purposeTitle}</h2>
            <p className="mt-5 max-w-[34rem] text-lead text-pretty">{caseStudy.purpose}</p>
            {caseStudy.credit ? <p className="mt-4 max-w-[34rem] text-pretty text-muted-foreground lg:text-lg">{caseStudy.credit}</p> : null}
          </div>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <h2 className="font-display text-project font-extrabold uppercase">{work.partTitle}</h2>
            <ul className="mt-5 text-xl leading-snug font-medium">
              {caseStudy.contributions.map((item) => (
                <li key={item} className="border-t border-border py-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <dl className="self-start">
            <Fact label="Built with">
              <ul className="flex flex-wrap gap-x-4">
                {[...caseStudy.tools, ...(caseStudy.aiAssisted ? [work.aiLabel] : [])].map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </Fact>
          </dl>
        </div>
      </Container>

      <CaseSections sections={caseStudy.sections} />

      <a href={caseStudyPath(next.id)} className={cn('block border-t border-border py-section hover:text-primary', colorTransition)}>
        <Container>
          <span className="block text-muted-foreground">Next project</span>
          <span className="mt-2 block font-display text-case font-extrabold text-balance uppercase"><ProjectTitle project={next} /></span>
        </Container>
      </a>

      <Container className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8 border-t border-border py-12">
        <nav aria-labelledby="more-h">
          <h2 id="more-h" className="text-muted-foreground">{work.moreTitle}</h2>
          <ul className="mt-1 flex flex-wrap gap-x-9 text-lg font-medium">
            {more.map((other) => (
              <li key={other.id}>
                <a href={caseStudyPath(other.id)} className={cn('inline-flex min-h-11 items-center hover:text-primary', colorTransition)}>
                  {other.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Button asChild variant="metal" size="lg">
          <a href={`${HOME_PATH}#contact`}>{work.contactLabel}</a>
        </Button>
      </Container>
    </article>
  );
}
