import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { SectionHead } from '@/components/layout/SectionHead';
import { Button } from '@/components/ui/button';
import { archiveProjects, cardProjects, featuredProjects, work, type Project } from '@/content/projects';
import { caseStudyPath } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { NewTab } from './NewTab';
import { ProjectTitle } from './ProjectTitle';
import { Shot } from './Shot';

const textLink = cn('inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4 hover:text-primary', colorTransition);

/** What kind of project it is, then what it does. */
function Summary({ project }: { project: Project }) {
  return (
    <div className="max-w-[62ch]">
      <p className="font-medium">{project.caseStudy.type}</p>
      <p className="mt-1 text-muted-foreground">{project.description}</p>
    </div>
  );
}

function MyPart({ project }: { project: Project }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-primary">{work.partTitle}</h4>
      <ul className="mt-1 leading-snug font-medium">
        {project.part.map((item) => (
          <li key={item} className="py-1">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Actions({ project, featured }: { project: Project; featured?: boolean }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-6 gap-y-2', featured && 'lg:flex-col lg:items-start')}>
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
  );
}

/*
  How each scene is set. flip: the screen runs off the right edge instead of the left.
  main: the part of the screen that stays in view when it is cropped. front: size and place of the second screen.
  From 1024px, sizes follow --scene-h and --scene-w (site.css), so every project fits on one screen.
  `sizes` (checked in Phase 07): the screens are measured widths. From 1024px the main screen's width follows the window's
  height, which `sizes` can't express, so 74vw is an upper bound: 15 to 25% more pixels than shown on most desktops.
*/
const SCENES = [
  {
    ribbon: 1,
    flip: false,
    main: 'aspect-[4/3] object-top',
    sizes: '(min-width: 64rem) 74vw, (min-width: 48rem) 100vw, 120vw',
    front: 'right-gutter w-[27%] md:w-[22%] lg:right-auto lg:left-[calc(var(--scene-w)+2%)] lg:h-[88%]',
    frontSizes: '(min-width: 64rem) 16vw, (min-width: 48rem) 22vw, 27vw',
  },
  {
    ribbon: 2,
    flip: true,
    main: 'aspect-[4/3] object-left-top',
    sizes: '(min-width: 64rem) 74vw, (min-width: 48rem) 100vw, 120vw',
    front: 'left-gutter w-[36%] md:w-[26%] lg:right-[calc(var(--scene-w)-1.5%)] lg:left-auto lg:h-[70%]',
    frontSizes: '(min-width: 64rem) 18vw, (min-width: 48rem) 26vw, 35vw',
  },
  {
    ribbon: 0,
    flip: false,
    main: 'aspect-[16/10] object-top',
    sizes: '(min-width: 64rem) 74vw, 100vw',
    front: 'right-gutter w-[44%] md:w-[38%] lg:right-auto lg:left-[calc(var(--scene-w)-5%)] lg:h-[42%]',
    frontSizes: '(min-width: 64rem) 28vw, (min-width: 48rem) 38vw, 44vw',
  },
] as const;

/**
 * Still pictures of the hero's ribbons, one per theme, made by scripts/ribbon-stills.mjs. The hidden one is never downloaded.
 * Plain images on purpose: Next's image service would compress them a second time, which showed as blocks in the metal.
 */
function SceneRibbon({ ribbon, flip }: { ribbon: number; flip: boolean }) {
  return (
    <div data-scene-ribbon aria-hidden="true" className={cn(flip && '-scale-x-100')}>
      {(['dark', 'light'] as const).map((theme) => (
        <picture key={theme}>
          <source
            type="image/avif"
            srcSet={[1280, 1920, 3840].map((width) => `/images/ribbons/ribbon-${theme}-${ribbon}-${width}.avif ${width}w`).join(', ')}
            // Measured (Phase 07): about 1.3 to 1.5 times the screen's width on phones, 1.1 on tablets.
            sizes="(min-width: 64rem) 100vw, 150vw"
          />
          <img data-ribbon-theme={theme} loading="lazy" decoding="async" src={`/images/ribbons/ribbon-${theme}-${ribbon}-3840.webp`} alt="" width={3840} height={2160} />
        </picture>
      ))}
    </div>
  );
}

/** One large project: a title, a screen that runs off the window, a second screen in front, and the hero's copper behind. */
function ProjectScene({ project, scene }: { project: Project; scene: (typeof SCENES)[number] }) {
  const { front } = project;
  const image = project.homeImage ?? project.image;
  const { flip } = scene;
  return (
    <article id={project.id} aria-labelledby={`${project.id}-h`} data-scene className="relative isolate pt-16 lg:pt-[clamp(5rem,8vw,8rem)]">
      <h3
        id={`${project.id}-h`}
        className={cn('page-edges mb-4 font-display text-scene font-extrabold text-balance uppercase lg:mb-5 lg:whitespace-nowrap', flip && 'lg:ml-(--scene-inset)')}
      >
        <ProjectTitle project={project} />
      </h3>
      <div className="relative max-lg:pb-12">
        <SceneRibbon ribbon={scene.ribbon} flip={flip} />
        <div
          data-travel-picture={project.id}
          data-travel-swap={project.homeImage ? '' : undefined}
          className={cn(
            'overflow-hidden border-y border-border bg-card lg:h-(--scene-h) lg:w-(--scene-w) lg:border',
            flip ? 'lg:ml-auto lg:rounded-l-lg lg:border-r-0' : 'lg:rounded-r-lg lg:border-l-0',
          )}
        >
          <Shot
            data-scene-main
            image={image}
            sizes={scene.sizes}
            className={cn('h-auto w-full object-cover md:aspect-[16/10] lg:aspect-auto lg:h-full', scene.main)}
          />
        </div>
        {front ? (
          <div
            data-scene-front
            data-travel-front={project.id}
            style={{ aspectRatio: `${front.width} / ${front.height}` }}
            className={cn('absolute bottom-0 overflow-hidden rounded-md border bg-card lg:-bottom-6 lg:w-auto', scene.front)}
          >
            <Shot image={front} sizes={scene.frontSizes} className="size-full" />
          </div>
        ) : null}
      </div>
      <div
        className={cn(
          'page-edges mt-8 grid gap-4 md:grid-cols-2 md:gap-6 lg:mt-12 lg:gap-8',
          flip ? 'lg:ml-(--scene-inset) lg:grid-cols-[1fr_auto_auto]' : 'lg:grid-cols-[5fr_4fr_3fr]',
        )}
      >
        <Summary project={project} />
        <MyPart project={project} />
        <Actions project={project} featured />
      </div>
    </article>
  );
}

function ProjectCard({ project, className }: { project: Project; className?: string }) {
  const { image } = project;
  return (
    <article id={project.id} aria-labelledby={`${project.id}-h`} className={cn('flex flex-col gap-5', className)}>
      {/* The heading is first in the code for screen readers; the picture shows first.
          A plain title: on the case study it is above the picture, so a travelling one would disappear behind it. */}
      <div className="order-2">
        <h3 id={`${project.id}-h`} className="font-display text-tile font-extrabold uppercase">
          {project.title}
        </h3>
        <div className="mt-3 mb-5">
          <Summary project={project} />
        </div>
        <MyPart project={project} />
        <div className="mt-5">
          <Actions project={project} />
        </div>
      </div>
      <div data-travel-picture={project.id} className="order-1 overflow-hidden rounded-md border border-border elevate">
        <Shot image={image} sizes="(min-width: 90rem) calc(41rem + (100vw - 90rem) * 0.22), (min-width: 48rem) 46vw, 100vw" className="h-auto w-full" />
      </div>
    </article>
  );
}

/** Selected work: three full-width scenes, two smaller projects, and earlier projects as an index table. */
export function SelectedWork({ id, lines }: { id: string; lines: string[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="relative pt-section pb-10 lg:pb-12">
      <Container>
        <SectionHead id={`${id}-h`} lines={lines} intro={work.intro} />
      </Container>
      {featuredProjects.map((project, i) => (
        <ProjectScene key={project.id} project={project} scene={SCENES[i % SCENES.length]} />
      ))}

      <Container>
        <div className="mt-24 grid gap-x-6 gap-y-16 md:grid-cols-2 lg:mt-28">
          {cardProjects.map((project, i) => (
            <ProjectCard key={project.id} project={project} className={i % 2 ? 'lg:mt-36' : undefined} />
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
      </Container>
    </section>
  );
}
