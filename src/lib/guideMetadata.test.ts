import type { Metadata } from "next";
import { describe, expect, it } from "vitest";
import { guideMetadata, toolMetadata } from "./metadata";
import { GUIDES } from "./site";

/**
 * The Open Graph type of a page. Next's type is a union, so the discriminant
 * is read through a guard rather than a cast.
 */
function openGraphType(openGraph: Metadata["openGraph"]): string | undefined {
  if (!openGraph || !("type" in openGraph)) return undefined;
  return openGraph.type;
}

/**
 * A guide is an article, not a website page. `og:type=article` tells a social
 * card and an answer engine that the page has an author and a date, and it
 * lets the page publish `article:published_time` and `article:modified_time`.
 */
describe("guide metadata", () => {
  it.each(GUIDES.map((guide) => [guide.slug] as const))(
    "publishes %s as an article",
    (slug) => {
      const metadata = guideMetadata(slug);
      expect(
        openGraphType(metadata.openGraph),
        `${slug} is not an article`,
      ).toBe("article");
    },
  );

  it.each(GUIDES.map((guide) => [guide.slug] as const))(
    "publishes the published and modified dates of %s",
    (slug) => {
      const guide = GUIDES.find((g) => g.slug === slug)!;
      const openGraph = guideMetadata(slug).openGraph;
      expect(openGraph).toMatchObject({
        publishedTime: guide.published,
        modifiedTime: guide.updated,
      });
      const authors = (openGraph as { authors?: string[] }).authors ?? [];
      expect(authors.length, `${slug} has no author`).toBeGreaterThan(0);
    },
  );

  it("keeps the tool pages as websites without a publication date", () => {
    // A tool is an application, not an article, so its Open Graph type stays
    // "website" and it must not claim a publication date.
    const metadata = toolMetadata("json-formatter");
    expect(openGraphType(metadata.openGraph)).toBe("website");
    expect(
      (metadata.openGraph as { publishedTime?: string }).publishedTime,
    ).toBeUndefined();
  });
});
