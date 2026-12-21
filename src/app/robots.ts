import type { MetadataRoute } from 'next';
import { site } from '@/content/site';

/** The hidden pages are not listed here: they carry their own "noindex", which search engines must be able to read. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${site.url}/sitemap.xml` };
}
