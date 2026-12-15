import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDES } from "./site";

/**
 * The two pages that can reach every guide: the hub guide that every guide
 * links back to, and the homepage a visitor is most likely to land on. When
 * a guide was added to the registry but not to either list, it had no path
 * from either one.
 */
function groupedSlugs(path: string, start: string, end: string): string[] {
  const source = readFileSync(join(process.cwd(), path), "utf8");
  const block = source.slice(source.indexOf(start), source.indexOf(end));
  return [...block.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
}

const hubSlugs = groupedSlugs(
  "src/app/guides/how-to-debug-api-responses/page.tsx",
  "const GUIDE_GROUPS",
  "export const metadata",
);

const homeSlugs = groupedSlugs(
  "src/app/page.tsx",
  "const GUIDE_GROUPS",
  "/** Tools and guides for the Flutter section",
);

describe.each([
  ["the hub guide", hubSlugs],
  ["the homepage", homeSlugs],
])("%s links every guide", (_name, slugs) => {
  it("lists every guide in one of the groups", () => {
    for (const guide of GUIDES) {
      if (guide.slug === "how-to-debug-api-responses") continue;
      expect(slugs, `${guide.slug} is not in any group`).toContain(guide.slug);
    }
  });

  it("lists every guide exactly once", () => {
    const counted = slugs.filter((slug) => GUIDES.some((g) => g.slug === slug));
    expect(new Set(counted).size).toBe(counted.length);
  });

  it("names no slug that is not a guide", () => {
    for (const slug of slugs) {
      expect(
        GUIDES.some((g) => g.slug === slug),
        `${slug} is not a guide`,
      ).toBe(true);
    }
  });
});
