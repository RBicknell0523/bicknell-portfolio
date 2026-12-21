import type { MetadataRoute } from 'next';
import { projects } from '@/content/projects';
import { caseStudyPath, HOME_PATH, site } from '@/content/site';

/** The homepage, and the case studies once they are public (HOME_PATH is '' at release). */
export default function sitemap(): MetadataRoute.Sitemap {
  const caseStudies = HOME_PATH ? [] : projects.map(({ id }) => ({ url: `${site.url}${caseStudyPath(id)}` }));
  return [{ url: site.url }, ...caseStudies];
}
