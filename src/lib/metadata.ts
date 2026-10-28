import type { Metadata } from "next";
import { getTool, SITE_NAME, SITE_TAGLINE } from "./site";

/** Shared 1200×630 preview image for link previews (public/og.png). */
export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} – ${SITE_TAGLINE}`,
};

/** Per-page metadata with a canonical URL and matching Open Graph fields. */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    // openGraph is not deep-merged with the root layout, so repeat shared fields.
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [OG_IMAGE],
    },
  };
}

export function toolMetadata(slug: string): Metadata {
  const tool = getTool(slug);
  return pageMetadata({
    title: tool.title,
    description: tool.description,
    path: `/tools/${slug}/`,
  });
}
