import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { guideModifiedDate } from "./contentDate";
import { GUIDES } from "./site";

/**
 * The site publishes two different dates for a guide, and they mean
 * different things:
 *
 * - **Last reviewed** is the day a human last read the prose. It is the
 *   registry's `updated` field, and it is what the reader sees, what the
 *   guides index shows and what `llms-full.txt` states.
 * - **Last changed** is the day the page's rendered output last changed. It
 *   is what the sitemap's `lastmod` and the article's `dateModified` record,
 *   because that is what tells a crawler the page is worth re-fetching.
 *
 * The two used to be published from different sources and disagreed on every
 * guide. They still differ in value, on purpose: a guide can change after
 * its last review. What must never happen is a page calling a mechanical
 * edit a review, or a reader being told a guide was reviewed on the day the
 * shared layout changed.
 */

/** The visible "Last reviewed" line of every guide page. */
function guideLayoutSource(): string {
  return readFileSync(
    join(process.cwd(), "src/components/GuideLayout.tsx"),
    "utf8",
  );
}

describe("the review date a reader sees", () => {
  it("is the registry's date, not the content-change date", () => {
    // The visible line must not claim a review happened on the day a
    // mechanical edit ran.
    const source = guideLayoutSource();
    expect(source).toContain(
      "Last reviewed <time dateTime={guide.updated}>{guide.updated}</time>",
    );
    expect(source).not.toContain(
      "Last reviewed <time dateTime={modified}>{modified}</time>",
    );
  });

  it("matches the date the guides index shows", () => {
    const source = readFileSync(
      join(process.cwd(), "src/components/GuideDirectory.tsx"),
      "utf8",
    );
    expect(source).toContain(
      "Reviewed <time dateTime={g.updated}>{g.updated}</time>",
    );
  });

  it("matches the date llms-full.txt states", () => {
    const source = readFileSync(
      join(process.cwd(), "src/lib/crawlerFiles.ts"),
      "utf8",
    );
    expect(source).toContain("`Last reviewed: ${g.updated}`");
  });
});

describe("the two dates", () => {
  it.each(GUIDES.map((guide) => [guide.slug] as const))(
    "keeps the review date of %s at or before its change date",
    (slug) => {
      // The content-change date is the later of the two by construction, so
      // it can never be earlier than the review date. A guide cannot have
      // changed before it was last read.
      const guide = GUIDES.find((g) => g.slug === slug)!;
      expect(
        guideModifiedDate(slug, guide.updated) >= guide.updated,
        `${slug} claims it changed before it was reviewed`,
      ).toBe(true);
    },
  );
});
