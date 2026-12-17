import type { MetadataRoute } from "next";
import { absoluteUrl, GUIDES, PAYPAL_ENABLED, TOOLS } from "@/lib/site";
import {
  guideContentDate,
  pageChangeDate,
  toolContentDate,
} from "@/lib/contentDate";

export const dynamic = "force-static";

/** A date for the sitemap, or undefined when there is no history to read. */
function toDate(date: string | undefined): Date | undefined {
  return date ? new Date(date) : undefined;
}

/**
 * Time (ISO 8601) of the last change to a page's rendered output, read from
 * git at build time.
 *
 * A page's content is shaped by its own file and by the shared components
 * and registry that render it, so all of them are read. The registry's own
 * date is the floor: a guide's `updated` field is the day a human last
 * reviewed it, and that is never earlier than the truth.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [path: string, source: string][] = [
    ["/", "src/app/page.tsx"],
    ["/tools/", "src/app/tools/page.tsx"],
    ["/guides/", "src/app/guides/page.tsx"],
    ["/about/", "src/app/about"],
    ["/contact/", "src/app/contact"],
    ...(PAYPAL_ENABLED
      ? ([["/support/", "src/app/support"]] as [string, string][])
      : []),
    ["/privacy/", "src/app/privacy"],
    ["/terms/", "src/app/terms"],
  ];
  return [
    ...pages.map(([p, source]) => ({
      url: absoluteUrl(p),
      lastModified: toDate(pageChangeDate(source)),
    })),
    ...TOOLS.map((t) => ({
      url: absoluteUrl(`/tools/${t.slug}/`),
      lastModified: toDate(toolContentDate(t.slug, t.added)),
    })),
    ...GUIDES.map((g) => ({
      url: absoluteUrl(`/guides/${g.slug}/`),
      lastModified: toDate(guideContentDate(g.slug, g.updated)),
    })),
  ];
}
