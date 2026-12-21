import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseStudy } from '@/components/site/CaseStudy';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader, SkipLink } from '@/components/site/SiteHeader';
import { projects } from '@/content/projects';
import { caseStudyPath, HOME_PATH, site } from '@/content/site';
import { pageMetadata } from '@/lib/page-metadata';

type Props = { params: Promise<{ slug: string }> };

/** Only the projects listed in content/projects.ts exist; any other address is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ slug: id }));

const findProject = async (params: Props['params']) => {
  const { slug } = await params;
  return projects.find(({ id }) => id === slug);
};

// robots noindex comes from the (preview) layout.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await findProject(params);
  if (!project) return {};
  return pageMetadata({
    title: `${project.title} | ${site.name}`,
    description: project.description,
    path: caseStudyPath(project.id),
    picture: project.id,
    pictureAlt: `${project.title}, a case study by ${site.name}, beside a picture of the project.`,
  });
}

/** A project's case study. Moves to /work/[slug] at release. */
export default async function CaseStudyPage({ params }: Props) {
  // Same release safeguard as the homepage preview: a static 404 unless built with ENABLE_DESIGN_PREVIEW=1.
  if (process.env.ENABLE_DESIGN_PREVIEW !== '1') notFound();
  const project = await findProject(params);
  if (!project) notFound();
  return (
    <>
      <span id="top" className="absolute top-0" />
      <SkipLink />
      <SiteHeader home={HOME_PATH} />
      <main id="main" tabIndex={-1}>
        <CaseStudy project={project} />
      </main>
      <SiteFooter home={HOME_PATH} />
    </>
  );
}
