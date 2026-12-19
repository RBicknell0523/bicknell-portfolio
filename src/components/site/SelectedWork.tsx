import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { Container } from '@/components/layout/Container';
import { SectionHead } from '@/components/layout/SectionHead';
import { Button } from '@/components/ui/button';
import { archiveProjects, cardProjects, featuredProjects, work, type Project } from '@/content/projects';
import { caseStudyPath } from '@/content/site';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { NewTab } from './NewTab';

const textLink = cn('inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4 hover:text-primary', colorTransition);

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
  main: the crop on phones, so the screen stays readable. front: size and place of the second screen.
  From 1024px, places are shares of the window, so the two screens overlap the same way at every size.
*/
const SCENES = [
  {
    ribbon: 1,
    flip: false,
    main: 'object-center',
    sizes: '(min-width: 64rem) 74vw, (min-width: 48rem) 100vw, 160vw',
    front: 'ml-auto w-[min(44%,17rem)] -mt-[16%] lg:right-[6.4%] lg:w-[17.5%]',
    frontSizes: '(min-width: 64rem) 18vw, 17rem',
  },
  {
    ribbon: 2,
    flip: true,
    main: 'object-left-top',
    sizes: '(min-width: 64rem) 74vw, (min-width: 48rem) 100vw, 160vw',
    front: 'w-[min(44%,17rem)] -mt-[16%] lg:left-[7.3%] lg:w-[20%]',
    frontSizes: '(min-width: 64rem) 20vw, 17rem',
  },
  {
    ribbon: 0,
    flip: false,
    main: 'object-right-top max-md:aspect-[3/4]',
    sizes: '(min-width: 64rem) 74vw, (min-width: 48rem) 100vw, 215vw',
    front: 'ml-auto w-[62%] -mt-[22%] md:w-[46%] lg:right-[3.9%] lg:w-[27%]',
    frontSizes: '(min-width: 64rem) 27vw, (min-width: 48rem) 46vw, 62vw',
  },
] as const;

/** Still pictures of the hero's ribbons, one per theme. The hidden one is never downloaded. */
function SceneRibbon({ ribbon, flip }: { ribbon: number; flip: boolean }) {
  return (
    <div data-scene-ribbon aria-hidden="true" className={cn(flip && '-scale-x-100')}>
      {(['dark', 'light'] as const).map((theme) => (
        <Image key={theme} data-ribbon-theme={theme} src={`/images/ribbons/ribbon-${theme}-${ribbon}.webp`} alt="" width={1920} height={1080} sizes="(min-width: 64rem) 100vw, 200vw" />
      ))}
    </div>
  );
}

/** One large project: a title, a screen that runs off the window, a second screen in front, and the hero's copper behind. */
function ProjectScene({ project, scene }: { project: Project; scene: (typeof SCENES)[number] }) {
  const { image, front } = project;
  const { flip } = scene;
  return (
    <article id={project.id} aria-labelledby={`${project.id}-h`} data-scene className="relative isolate pt-16 lg:pt-[clamp(7rem,11vw,12rem)]">
      <h3
        id={`${project.id}-h`}
        className={cn('page-edges mb-6 font-display text-scene font-extrabold text-balance uppercase lg:mb-8 lg:whitespace-nowrap', flip && 'lg:ml-[26%]')}
      >
        {project.title}
      </h3>
      <div className="relative">
        <SceneRibbon ribbon={scene.ribbon} flip={flip} />
        <div
          className={cn(
            'overflow-hidden border-y border-border bg-card lg:w-[74%] lg:border',
            flip ? 'lg:ml-auto lg:rounded-l-lg lg:border-r-0' : 'lg:rounded-r-lg lg:border-l-0',
          )}
        >
          <Image
            data-scene-main
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes={scene.sizes}
            className={cn('aspect-square h-auto w-full object-cover md:aspect-[16/10]', scene.main)}
          />
        </div>
        {front ? (
          <div className="px-gutter lg:px-0">
            <div data-scene-front className={cn('relative overflow-hidden rounded-md border bg-card lg:absolute lg:-bottom-14 lg:m-0', scene.front)}>
              <Image src={front.src} alt={front.alt} width={front.width} height={front.height} sizes={scene.frontSizes} className="h-auto w-full" />
            </div>
          </div>
        ) : null}
      </div>
      <div
        className={cn(
          'page-edges mt-8 grid gap-6 md:grid-cols-2 lg:mt-24 lg:gap-8',
          flip ? 'lg:ml-[26%] lg:grid-cols-[4fr_4fr_3fr]' : 'lg:grid-cols-[5fr_4fr_3fr]',
        )}
      >
        <p className="max-w-[62ch] text-muted-foreground">{project.description}</p>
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
      {/* The heading is first in the code for screen readers; the picture shows first. */}
      <div className="order-2">
        <h3 id={`${project.id}-h`} className="font-display text-section font-extrabold uppercase">
          {project.title}
        </h3>
        <p className="mt-3 mb-5 max-w-[62ch] text-muted-foreground">{project.description}</p>
        <MyPart project={project} />
        <div className="mt-5">
          <Actions project={project} />
        </div>
      </div>
      <div className="order-1 overflow-hidden rounded-md border border-border elevate">
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 90rem) calc(41rem + (100vw - 90rem) * 0.22), (min-width: 48rem) 46vw, 100vw" className="h-auto w-full" />
      </div>
    </article>
  );
}

/** Selected work: three full-width scenes, two smaller projects, and earlier projects as an index table. */
export function SelectedWork({ id, lines }: { id: string; lines: string[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="relative py-section">
      <Container>
        <SectionHead id={`${id}-h`} lines={lines} intro={work.intro} />
      </Container>
      {featuredProjects.map((project, i) => (
        <ProjectScene key={project.id} project={project} scene={SCENES[i % SCENES.length]} />
      ))}

      <Container>
        <div className="mt-24 grid gap-x-6 gap-y-16 md:grid-cols-2 lg:mt-44">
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
