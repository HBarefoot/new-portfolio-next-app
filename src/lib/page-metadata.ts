import type { Metadata } from 'next';

const DEFAULT_OG_IMAGE = '/og-default.png';

/**
 * Returns the SEO fields a page needs so it self-references instead of
 * inheriting the root layout's homepage canonical/OG:
 *  - `alternates.canonical` = the page's own path (resolved against metadataBase)
 *  - a self-contained `openGraph`/`twitter` with `url` matching the canonical
 *
 * Note: Next replaces (does not deep-merge) a page's `openGraph`, so the card
 * fields are set in full here. Spread the result into a page's `metadata` AFTER
 * its own `title`/`description` — those keys are intentionally not set here, so
 * each page keeps its own title (and the "%s | Barefoot Digital" template).
 *
 * Use this only for pages that don't already define a custom `openGraph`
 * (e.g. Engram/Paw set their own OG image via targeted edits instead).
 */
export function seoMeta(opts: {
  path: string;
  title: string;
  description?: string;
  image?: string;
}): Metadata {
  const { path, title, description, image = DEFAULT_OG_IMAGE } = opts;
  return {
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: 'Barefoot Digital',
      url: path,
      title,
      ...(description ? { description } : {}),
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      ...(description ? { description } : {}),
      images: [image],
    },
  };
}
