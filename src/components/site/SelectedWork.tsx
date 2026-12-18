import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { Section } from '@/components/layout/Section';
import { SectionHead } from '@/components/layout/SectionHead';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/button';
import { archiveProjects, cardProjects, featuredProjects, work, type Project } from '@/content/projects';
import { caseStudyPath } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { NewTab } from './NewTab';

const textLink = cn('inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4 hover:text-primary', colorTransition);

/** Title, short description, contributions and links. Tools, process and status are in the case study. */
function ProjectText({ project, featured }: { project: Project; featured?: boolean }) {
  return (
    <>
      <h3 id={`${project.id}-h`} className="font-display text-project font-extrabold uppercase">
        {project.title}
      </h3>
      <p className="mt-3 max-w-[62ch] text-muted-foreground">{project.description}</p>
      <h4 className="mt-5 text-sm font-semibold text-primary">{work.partTitle}</h4>
      <ul className={cn('mt-1 leading-snug font-medium', featured && 'text-lg')}>
        {project.part.map((item) => (
          <li key={item} className="py-1">
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Button asChild variant={featured ? 'metal' : 'outline'} size="lg" className="max-sm:w-full">
          <a href={caseStudyPath(project.id)}>
            Read the case study
            <span className="sr-only">: {project.title}</span>
            <ArrowRight aria-hidden="true" />
          </a>
        </Button>
        {project.link ? (
          <a href={project.link.href} target="_blank" rel="noopener noreferrer" className={textLink}>
            {project.link.label}
            <span className="sr-only">: {project.title}</span>
            <NewTab />
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </>
  );
}

/* Where the picture and the text sit from 1024px. Written out in full so Tailwind finds every class. */
const LAYOUTS = [
  { text: 'lg:col-span-4 lg:col-start-9', media: 'lg:col-span-8 lg:col-start-1', sizes: '(min-width: 90rem) 56rem, (min-width: 64rem) 64vw, 100vw' },
  { text: 'lg:col-span-5 lg:col-start-1', media: 'lg:col-span-7 lg:col-start-6', sizes: '(min-width: 90rem) 49rem, (min-width: 64rem) 56vw, 100vw' },
  { text: 'lg:col-span-5 lg:col-start-8', media: 'lg:col-span-7 lg:col-start-1', sizes: '(min-width: 90rem) 49rem, (min-width: 64rem) 56vw, 100vw' },
] as const;

function FeaturedArticle({ project, layout }: { project: Project; layout: (typeof LAYOUTS)[number] }) {
  const { image } = project;
  return (
    <article id={project.id} aria-labelledby={`${project.id}-h`} className="grid-site items-center gap-y-6">
      {/* The heading is first in the code for screen readers. The picture shows first on phones, and beside the text from 1024px. */}
      <div className={cn('order-2 col-span-4 md:col-span-8 lg:row-start-1', layout.text)}>
        <ProjectText project={project} featured />
      </div>
      {image ? (
        <Reveal variant="clip" className={cn('order-1 col-span-4 md:col-span-8 lg:row-start-1', layout.media)}>
          <div className="overflow-hidden rounded-md border border-border elevate">
            <Image data-reveal-inner src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={layout.sizes} className="h-auto w-full" />
          </div>
        </Reveal>
      ) : null}
    </article>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { image, features } = project;
  return (
    <article
      id={project.id}
      aria-labelledby={`${project.id}-h`}
      className="col-span-4 flex flex-col overflow-hidden rounded-md border border-border bg-card elevate md:col-span-8 lg:col-span-6"
    >
      <div className="order-2 p-5 md:p-8">
        <ProjectText project={project} />
      </div>
      {image ? (
        <div className="order-1 border-b border-border">
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 90rem) 41rem, (min-width: 64rem) 46vw, 100vw" className="h-auto w-full" />
        </div>
      ) : (
        // Obsidian in both themes, like the screenshots around it. The details are in the case study.
        <ul data-theme="dark" aria-label={`${project.title} features`} className="order-1 grid aspect-16/10 grid-cols-2 content-evenly gap-x-6 border-b border-border surface-glass p-5 text-foreground md:p-8">
          {features?.map(({ name }) => (
            <li key={name} className="font-display text-project font-extrabold uppercase">
              {name}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** Selected work (Concept D): three large projects, two cards, and earlier projects as an index table. */
export function SelectedWork({ id, lines }: { id: string; lines: string[] }) {
  return (
    <Section id={id} labelledBy={`${id}-h`}>
      <SectionHead id={`${id}-h`} lines={lines} intro={work.intro} />
      <div className="space-y-16 lg:space-y-28">
        {featuredProjects.map((project, i) => (
          <FeaturedArticle key={project.id} project={project} layout={LAYOUTS[i % LAYOUTS.length]} />
        ))}
      </div>

      <div className="mt-16 grid-site gap-y-8 lg:mt-28">
        {cardProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
      <p className="mt-8 max-w-[62ch] text-sm text-muted-foreground">{work.aiNote}</p>

      <h3 className="mt-20 border-b border-input pb-4 font-display text-project font-extrabold uppercase lg:mt-28">{work.archiveTitle}</h3>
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
              <a href={project.href} target="_blank" rel="noopener noreferrer" className={cn(textLink, 'text-sm lg:min-h-8')}>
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
