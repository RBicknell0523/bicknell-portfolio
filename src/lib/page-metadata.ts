import type { Metadata } from 'next';
import { site } from '@/content/site';

type Page = { title: string; description: string; /** Its address, from the site root. */ path: string; /** File name in public/images/share. */ picture: string; pictureAlt: string };

/** Title, description, own address and link preview for one page. metadataBase in the layout makes the addresses complete. */
export function pageMetadata({ title, description, path, picture, pictureAlt }: Page): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: 'en_US',
      url: path,
      title,
      description,
      images: [{ url: `/images/share/${picture}.jpg`, width: 1200, height: 630, alt: pictureAlt }],
    },
    // The title, description and picture fall back to the ones above.
    twitter: { card: 'summary_large_image' },
  };
}
