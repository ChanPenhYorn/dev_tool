import { execFileSync } from "node:child_process";
import type { MetadataRoute } from "next";
import { absoluteUrl, GUIDES, PAYPAL_ENABLED, TOOLS } from "@/lib/site";

export const dynamic = "force-static";

/**
 * Date (YYYY-MM-DD) of the last commit that touched `paths`, read from git at
 * build time. Returns undefined outside a git checkout, so the URL is listed
 * without a date instead of with an invented one.
 */
function lastCommitDate(...paths: string[]): string | undefined {
  try {
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%cs", "--", ...paths],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    return out || undefined;
  } catch {
    return undefined;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [path: string, source: string][] = [
    ["/", "src/app/page.tsx"],
    ["/tools/", "src/app/tools/page.tsx"],
    ["/guides/", "src/app/guides/page.tsx"],
    ["/about/", "src/app/about"],
    ["/contact/", "src/app/contact"],
    ...(PAYPAL_ENABLED
      ? [["/support/", "src/app/support"] as [string, string]]
      : []),
    ["/privacy/", "src/app/privacy"],
    ["/terms/", "src/app/terms"],
  ];
  return [
    ...pages.map(([p, source]) => ({
      url: absoluteUrl(p),
      lastModified: lastCommitDate(source),
    })),
    ...TOOLS.map((t) => ({
      url: absoluteUrl(`/tools/${t.slug}/`),
      lastModified: lastCommitDate(`src/app/tools/${t.slug}`),
    })),
    ...GUIDES.map((g) => ({
      url: absoluteUrl(`/guides/${g.slug}/`),
      lastModified: g.updated,
    })),
  ];
}
