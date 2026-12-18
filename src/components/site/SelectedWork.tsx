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

function ProjectMedia({ project, sizes }: { project: FeaturedProject; sizes: string }) {
  if (project.image) {
    return (
      <>
        <Reveal variant="clip">
          <div className="overflow-hidden rounded-md border border-border elevate">
            <Image data-reveal-inner src={project.image.src} alt={project.image.alt} width={1600} height={1000} sizes={sizes} className="h-auto w-full" />
          </div>
        </Reveal>
        {project.details ? (
          <div className="mt-4 grid grid-cols-2 gap-4 lg:mt-6 lg:gap-6">
            {project.details.map(({ src, alt, caption }) => (
              <figure key={src}>
                <div className="overflow-hidden rounded-sm border border-border elevate">
                  <Image src={src} alt={alt} width={1600} height={1000} sizes="(min-width: 64rem) 30vw, 50vw" className="h-auto w-full" />
                </div>
                <figcaption className="mt-2 text-sm text-muted-foreground">{caption}</figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </>
    );
  }
  // Obsidian in both themes, like the screenshots around it.
  return (
    <dl data-theme="dark" className="grid h-full gap-x-8 rounded-md border border-border surface-glass p-5 text-foreground elevate sm:grid-cols-2 md:p-8">
      {project.features?.map(({ name, detail }) => (
        <div key={name} className="border-b border-border py-5 last:border-b-0 sm:nth-last-[-n+2]:border-b-0">
          <dt className="font-display text-project font-extrabold uppercase">{name}</dt>
          <dd className="mt-1 text-muted-foreground">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

/* Where the picture and the text sit from 1024px. Written out in full so Tailwind finds every class. */
const LAYOUTS = {
  lead: { text: 'lg:col-span-4 lg:col-start-9', media: 'lg:col-span-8 lg:col-start-1', sizes: '(min-width: 90rem) 56rem, (min-width: 64rem) 64vw, 100vw' },
  right: { text: 'lg:col-span-5 lg:col-start-1', media: 'lg:col-span-7 lg:col-start-6', sizes: '(min-width: 90rem) 49rem, (min-width: 64rem) 56vw, 100vw' },
  left: { text: 'lg:col-span-5 lg:col-start-8', media: 'lg:col-span-7 lg:col-start-1', sizes: '(min-width: 90rem) 49rem, (min-width: 64rem) 56vw, 100vw' },
} as const;
const ORDER = ['lead', 'right', 'left'] as const;

function FeaturedArticle({ project, layout }: { project: FeaturedProject; layout: keyof typeof LAYOUTS }) {
  const headingId = `${project.id}-h`;
  const { text, media, sizes } = LAYOUTS[layout];
  return (
    <article id={project.id} aria-labelledby={headingId} className="grid-site items-start gap-y-8">
      {/* Text comes first for reading order and phones; LAYOUTS places both from 1024px. */}
      <div className={cn('col-span-4 md:col-span-8 lg:row-start-1', text)}>
        <h3 id={headingId} className="font-display text-project font-extrabold uppercase">
          {project.title}
        </h3>
        <p className="mt-3 max-w-[62ch] text-muted-foreground">{project.description}</p>
        {project.part ? (
          <>
            <h4 className="mt-6 text-sm font-semibold text-primary">My part</h4>
            <ul className="mt-1 text-lg leading-snug font-medium">
              {project.part.map((item) => (
                <li key={item} className="py-1">
                  {item}
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <dl className="mt-6 border-t border-border">
          <Fact label="Type">{project.type}</Fact>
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
      <div className={cn('col-span-4 md:col-span-8 lg:row-start-1 lg:h-full', media)}>
        <ProjectMedia project={project} sizes={sizes} />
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
        {featuredProjects.map((project, i) => (
          <FeaturedArticle key={project.id} project={project} layout={ORDER[i % ORDER.length]} />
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
