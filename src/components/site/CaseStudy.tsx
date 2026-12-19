import { ArrowLeft, ArrowUpRight } from 'lucide-react';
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
import { Walkthrough } from './Walkthrough';

/** One labelled fact: label left, value right. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-x-3 border-t border-border py-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

/** A project's own page: what it is, what Robert did, an optional walkthrough, the details behind it, then the next project. */
export function CaseStudy({ project }: { project: Project }) {
  const { title, description, part, link, image, features, caseStudy } = project;
  const { phone, walkthrough, gallery, note } = caseStudy;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  /** Smaller pictures stay inside the page edges, so they are not enlarged further. */
  const wide = image.width >= 1600;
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
        <div data-case-show className={cn('relative mt-10 lg:mt-12', wide && 'lg:-mx-gutter')}>
          <div data-case-main={wide || undefined} className="overflow-hidden rounded-md border border-border elevate">
            <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 90rem) calc(90rem + (100vw - 90rem) * 0.49), 100vw" preload className="h-auto w-full" />
          </div>
          {phone ? (
            <div data-scene-front data-case-phone className="absolute right-0 -bottom-10 w-[27%] overflow-hidden rounded-xl border lg:right-[calc(var(--spacing-gutter)*2)] lg:-bottom-16 lg:w-[17%] lg:rounded-3xl">
              <Image src={phone.src} alt={phone.alt} width={phone.width} height={phone.height} sizes="(min-width: 64rem) 17vw, 27vw" className="h-auto w-full" />
            </div>
          ) : null}
        </div>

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

      {walkthrough ? <Walkthrough {...walkthrough} /> : null}

      <Section labelledBy="details-h" tone={walkthrough ? 'base' : 'surface'} className={walkthrough ? undefined : 'border-y border-border'}>
        <h2 id="details-h" className="font-display text-section font-extrabold text-balance uppercase">
          {caseStudy.detailsTitle}
        </h2>
        <dl className="mt-10 grid gap-x-20 gap-y-10 lg:mt-14 lg:grid-cols-2 lg:gap-y-14">
          {caseStudy.details.map((detail) => (
            <div key={detail.title} className="border-t-2 border-primary pt-4">
              <dt className="font-display text-project font-extrabold text-balance uppercase">{detail.title}</dt>
              <dd className="mt-3 max-w-[34rem] text-muted-foreground lg:text-lg">{detail.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {features || gallery.length || note ? (
        <Container className="py-section">
          {features ? (
            <>
              <h2 className="font-display text-section font-extrabold uppercase">Features</h2>
              <dl className="mt-8 grid gap-x-8 border-t border-border sm:grid-cols-2 lg:grid-cols-3">
                {features.map(({ name, detail }) => (
                  <div key={name} className="border-b border-border py-5">
                    <dt className="font-display text-2xl font-extrabold uppercase">{name}</dt>
                    <dd className="mt-1 text-muted-foreground">{detail}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : null}
          {gallery.length ? (
            <div className={cn('grid gap-8 lg:grid-cols-2', features && 'mt-12 lg:mt-16')}>
              {gallery.map(({ caption, ...shot }) => (
                <figure key={shot.src}>
                  <div className="overflow-hidden rounded-md border border-border elevate">
                    <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(min-width: 90rem) calc(41rem + (100vw - 90rem) * 0.22), (min-width: 64rem) 46vw, 100vw" className="h-auto w-full" />
                  </div>
                  <figcaption className="mt-3 text-sm text-muted-foreground">{caption}</figcaption>
                </figure>
              ))}
            </div>
          ) : null}
          {note ? <p className="mt-8 max-w-[62ch] text-sm text-muted-foreground">{note}</p> : null}
        </Container>
      ) : null}

      <a href={caseStudyPath(next.id)} className={cn('block border-t border-border py-section hover:text-primary', colorTransition)}>
        <Container>
          <span className="block text-muted-foreground">Next project</span>
          <span className="mt-2 block font-display text-case font-extrabold text-balance uppercase">{next.title}</span>
        </Container>
      </a>
    </article>
  );
}
