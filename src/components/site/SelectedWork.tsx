import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { Section } from '@/components/layout/Section';
import { SectionHead } from '@/components/layout/SectionHead';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/button';
import { archiveProjects, featuredProjects, work, type FeaturedProject } from '@/content/projects';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';

const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

/** One labelled fact: label left, value right. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-x-3 border-b border-border py-3">
      <dt className="font-mono text-meta leading-6 text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function ProjectMedia({ project }: { project: FeaturedProject }) {
  if (project.image) {
    return (
      <Reveal variant="clip">
        <div className="overflow-hidden rounded-md border border-border">
          <Image
            data-reveal-inner
            src={project.image.src}
            alt={project.image.alt}
            width={1600}
            height={1000}
            sizes="(min-width: 90rem) 52rem, (min-width: 64rem) 57vw, 100vw"
            className="h-auto w-full"
          />
        </div>
      </Reveal>
    );
  }
  return (
    <dl className="grid h-full gap-x-8 rounded-md border border-border surface-glass p-5 sm:grid-cols-2 md:p-8">
      {project.features?.map(({ name, detail }) => (
        <div key={name} className="border-b border-border py-4 last:border-b-0 sm:nth-last-[-n+2]:border-b-0">
          <dt className="font-display text-2xl font-extrabold uppercase">{name}</dt>
          <dd className="mt-1 text-muted-foreground">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

function FeaturedArticle({ project }: { project: FeaturedProject }) {
  const headingId = `${project.id}-h`;
  return (
    <article id={project.id} aria-labelledby={headingId} className="grid-site items-start gap-y-6">
      {/* Text comes first for reading order and phones; the image sits on the left from 1024px. */}
      <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8 lg:row-start-1">
        <h3 id={headingId} className="font-display text-project font-extrabold uppercase">
          {project.title}
        </h3>
        <p className="mt-3 max-w-[62ch] text-muted-foreground">{project.description}</p>
        <dl className="mt-5 border-t border-border">
          <Fact label="Type">{project.type}</Fact>
          {project.part ? (
            <Fact label="My part">
              <ul>
                {project.part.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Fact>
          ) : null}
          <Fact label="Built with">
            <ul className="flex flex-wrap gap-x-4">
              {project.tools.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </Fact>
          {project.aiAssisted ? <Fact label="Process">{work.aiNote}</Fact> : null}
          <Fact label="Status">{project.status}</Fact>
        </dl>
        {project.link ? (
          <Button asChild variant="outline" size="lg" className="mt-6">
            <a href={project.link.href} target="_blank" rel="noopener noreferrer">
              {project.link.label}
              <span className="sr-only">: {project.title}</span>
              <NewTab />
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        ) : null}
      </div>
      <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:h-full">
        <ProjectMedia project={project} />
      </div>
    </article>
  );
}

/** Selected work (Concept D): featured projects as spec sheets, earlier projects as a compact list. */
export function SelectedWork({ id, lines }: { id: string; lines: string[] }) {
  return (
    <Section id={id} labelledBy={`${id}-h`}>
      <SectionHead id={`${id}-h`} lines={lines} intro={work.intro} />
      <div className="space-y-20 lg:space-y-28">
        {featuredProjects.map((project) => (
          <FeaturedArticle key={project.id} project={project} />
        ))}
      </div>

      <h3 className="mt-24 border-b border-input pb-4 font-display text-project font-extrabold uppercase lg:mt-32">{work.archiveTitle}</h3>
      <ul>
        {archiveProjects.map((project) => (
          <li key={project.title} className="grid-site gap-y-3 border-b border-border py-6">
            <h4 className="col-span-4 font-display text-2xl font-extrabold uppercase md:col-span-8 lg:col-span-3">{project.title}</h4>
            <p className="col-span-4 max-w-[62ch] text-muted-foreground md:col-span-8 lg:col-span-5">{project.description}</p>
            <dl className="col-span-4 text-sm md:col-span-5 lg:col-span-2">
              <dt className="sr-only">Type</dt>
              <dd className="font-medium">{project.type}</dd>
              <dt className="sr-only">Built with</dt>
              <dd className="text-muted-foreground">{project.tools.join(', ')}</dd>
            </dl>
            <p className="col-span-4 md:col-span-3 lg:col-span-2 lg:text-right">
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn('inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4 hover:text-primary lg:min-h-8', colorTransition)}
              >
                View the code
                <span className="sr-only">: {project.title}</span>
                <NewTab />
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
