import type { Metadata } from "next";
import { getTool, SITE_NAME } from "./site";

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
