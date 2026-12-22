import type { MetadataRoute } from 'next';
import { projects } from '@/content/projects';
import { caseStudyPath, site } from '@/content/site';

/** The homepage and the five case studies. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, ...projects.map(({ id }) => ({ url: `${site.url}${caseStudyPath(id)}` }))];
}
