import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDE_GROUPS, GUIDE_SEARCH_ENTRIES, GUIDES } from "./site";

/**
 * The pages that can reach every guide: the guides index, the hub guide that
 * every guide links back to, and the homepage a visitor is most likely to
 * land on. When a guide was added to the registry but not to those lists, it
 * had no path from any of them.
 *
 * The three pages used to hold their own copy of the topic grouping, so they
 * could disagree and a new guide had to be added in three places. They now
 * share one list from the registry, so this test holds that list and checks
 * that each page still renders it.
 */
const groupedSlugs = GUIDE_GROUPS.flatMap((group) => group.slugs);

describe("the guide groups", () => {
  it("lists every guide in one of the groups", () => {
    for (const guide of GUIDES) {
      expect(groupedSlugs, `${guide.slug} is not in any group`).toContain(
        guide.slug,
      );
    }
  });

  it("lists every guide exactly once", () => {
    const counted = groupedSlugs.filter((slug) =>
      GUIDES.some((g) => g.slug === slug),
    );
    expect(new Set(counted).size).toBe(counted.length);
  });

  it("names no slug that is not a guide", () => {
    for (const slug of groupedSlugs) {
      expect(
        GUIDES.some((g) => g.slug === slug),
        `${slug} is not a guide`,
      ).toBe(true);
    }
  });

  it("gives every group a heading", () => {
    for (const group of GUIDE_GROUPS) {
      expect(group.heading.length, "a group has no heading").toBeGreaterThan(0);
    }
  });
});

describe.each([
  ["the hub guide", "src/app/guides/how-to-debug-api-responses/page.tsx"],
  ["the homepage", "src/app/page.tsx"],
])("%s renders the shared guide groups", (_name, path) => {
  const source = readFileSync(join(process.cwd(), path), "utf8");

  it("uses the groups from the registry", () => {
    expect(
      source.includes("GUIDE_GROUPS"),
      `${path} does not use the shared groups`,
    ).toBe(true);
  });

  it("does not keep its own copy of the grouping", () => {
    // A local copy is how the three pages drifted apart: the homepage and
    // the hub guide each had one, and they put different guides under
    // different headings.
    const local = source.match(/const GUIDE_GROUPS[A-Z_]*\s*(?::[^=]*)?=\s*\[/);
    expect(local, `${path} still declares its own guide groups`).toBeNull();
  });
});

describe("the guides index", () => {
  it("lists the guides under their topic", () => {
    // The index reads the topic from each entry, so every entry has to
    // carry one and the groups have to cover every guide.
    for (const entry of GUIDE_SEARCH_ENTRIES) {
      expect(
        entry.group.length,
        `${entry.slug} has no topic on the guides index`,
      ).toBeGreaterThan(0);
    }
  });

  it("keeps every guide reachable from the index", () => {
    expect(GUIDE_SEARCH_ENTRIES.length).toBe(GUIDES.length);
  });
});
