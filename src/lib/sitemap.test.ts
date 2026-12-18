import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { GUIDES, SITE_URL, TOOLS } from "./site";

/**
 * A sitemap's `lastmod` tells a crawler when to come back. A date that is
 * older than the page's last real change says the page is stale, so the
 * crawler comes back later than it should, and a date that is in the future
 * says the site is unstable, so the crawler trusts it less.
 */
function lastCommitDate(...paths: string[]): string | undefined {
  try {
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", ...paths],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    return out || undefined;
  } catch {
    return undefined;
  }
}

const entries = sitemap();
const byUrl = new Map(entries.map((entry) => [entry.url, entry]));

/** The date the sitemap records, as a comparable timestamp. */
function dated(url: string): number {
  const entry = byUrl.get(url);
  expect(entry, `${url} is not in the sitemap`).toBeTruthy();
  return new Date(entry!.lastModified as Date).getTime();
}

describe("sitemap", () => {
  it("gives every URL a lastmod date", () => {
    for (const entry of entries) {
      expect(
        entry.lastModified,
        `${entry.url} has no lastModified`,
      ).toBeTruthy();
    }
  });

  it("never dates a page in the future", () => {
    const today = Date.now();
    for (const entry of entries) {
      const date = new Date(entry.lastModified as Date).getTime();
      expect(date, `${entry.url} is dated in the future`).toBeLessThanOrEqual(
        today,
      );
    }
  });

  it.each(GUIDES.map((guide) => [guide.slug] as const))(
    "dates the guide %s at or after its own last change",
    (slug) => {
      const contentChange = lastCommitDate(`src/app/guides/${slug}`);
      if (!contentChange) return;
      expect(
        dated(`${SITE_URL}/guides/${slug}/`),
        `${slug} is dated before its last content change`,
      ).toBeGreaterThanOrEqual(new Date(contentChange).getTime());
    },
  );

  it.each(TOOLS.map((tool) => [tool.slug] as const))(
    "dates the tool %s at or after its own last change",
    (slug) => {
      const contentChange = lastCommitDate(`src/app/tools/${slug}`);
      if (!contentChange) return;
      expect(
        dated(`${SITE_URL}/tools/${slug}/`),
        `${slug} is dated before its last content change`,
      ).toBeGreaterThanOrEqual(new Date(contentChange).getTime());
    },
  );

  it("never dates a guide before the date its registry records", () => {
    for (const guide of GUIDES) {
      expect(
        dated(`${SITE_URL}/guides/${guide.slug}/`),
        `${guide.slug} is dated before the date the registry records`,
      ).toBeGreaterThanOrEqual(new Date(guide.updated).getTime());
    }
  });

  it.each([
    ["src/lib/metadata.ts", "the page metadata"],
    ["src/lib/site.ts", "the registries"],
  ])("dates every page at or after the change to %s", (source, what) => {
    // These files shape every page's output, so a change to either one
    // changes every page and every page must be dated after it.
    const change = lastCommitDate(source);
    if (!change) return;
    const changed = new Date(change).getTime();
    for (const guide of GUIDES) {
      expect(
        dated(`${SITE_URL}/guides/${guide.slug}/`),
        `${guide.slug} is dated before the change to ${what}`,
      ).toBeGreaterThanOrEqual(changed);
    }
    for (const tool of TOOLS) {
      expect(
        dated(`${SITE_URL}/tools/${tool.slug}/`),
        `${tool.slug} is dated before the change to ${what}`,
      ).toBeGreaterThanOrEqual(changed);
    }
  });

  it.each([
    ["/", "src/app/page.tsx"],
    ["/tools/", "src/app/tools/page.tsx"],
    ["/guides/", "src/app/guides/page.tsx"],
    ["/about/", "src/app/about/page.tsx"],
    ["/contact/", "src/app/contact/page.tsx"],
    ["/privacy/", "src/app/privacy/page.tsx"],
    ["/terms/", "src/app/terms/page.tsx"],
  ])("dates the standing page %s after its own change", (path, source) => {
    // The standing pages were dated by their own file only, so a change to
    // the registry or the metadata left them claiming to be older than they
    // were: /about/ takes its author and profiles from the registry, so a
    // change there changes what /about/ says.
    const change = lastCommitDate(source);
    if (!change) return;
    expect(
      dated(`${SITE_URL}${path}`),
      `${path} is dated before its own last change`,
    ).toBeGreaterThanOrEqual(new Date(change).getTime());
  });

  it.each([
    ["/", "src/app/page.tsx"],
    ["/tools/", "src/app/tools/page.tsx"],
    ["/guides/", "src/app/guides/page.tsx"],
    ["/about/", "src/app/about/page.tsx"],
    ["/contact/", "src/app/contact/page.tsx"],
    ["/privacy/", "src/app/privacy/page.tsx"],
    ["/terms/", "src/app/terms/page.tsx"],
  ])("dates the standing page %s after the shared content files", (path) => {
    const change = lastCommitDate("src/lib/metadata.ts", "src/lib/site.ts");
    if (!change) return;
    expect(
      dated(`${SITE_URL}${path}`),
      `${path} is dated before the change to the shared content files`,
    ).toBeGreaterThanOrEqual(new Date(change).getTime());
  });
});
