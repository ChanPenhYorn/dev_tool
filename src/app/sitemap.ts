import type { MetadataRoute } from "next";
import { absoluteUrl, GUIDES, PAYPAL_ENABLED, TOOLS } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "/",
    "/tools/",
    "/guides/",
    "/about/",
    "/contact/",
    ...(PAYPAL_ENABLED ? ["/support/"] : []),
    "/privacy/",
    "/terms/",
  ];
  return [
    ...pages.map((p) => ({ url: absoluteUrl(p) })),
    ...TOOLS.map((t) => ({ url: absoluteUrl(`/tools/${t.slug}/`) })),
    ...GUIDES.map((g) => ({
      url: absoluteUrl(`/guides/${g.slug}/`),
      lastModified: g.updated,
    })),
  ];
}
