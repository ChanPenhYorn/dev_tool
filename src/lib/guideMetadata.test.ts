import type { Metadata } from "next";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { guideModifiedDate } from "./contentDate";
import { guideMetadata, toolMetadata } from "./metadata";
import { GUIDES, SITE_URL } from "./site";

/**
 * The Open Graph type of a page. Next's type is a union, so the discriminant
 * is read through a guard rather than a cast.
 */
function openGraphType(openGraph: Metadata["openGraph"]): string | undefined {
  if (!openGraph || !("type" in openGraph)) return undefined;
  return openGraph.type;
}

/** The modified date an Open Graph block publishes, if it publishes one. */
function openGraphModified(
  openGraph: Metadata["openGraph"],
): string | undefined {
  if (!openGraph || !("modifiedTime" in openGraph)) return undefined;
  const modified = openGraph.modifiedTime;
  return typeof modified === "string" ? modified : undefined;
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
        modifiedTime: guideModifiedDate(slug, guide.updated),
      });
      const authors = (openGraph as { authors?: string[] }).authors ?? [];
      expect(authors.length, `${slug} has no author`).toBeGreaterThan(0);
    },
  );

  it.each(GUIDES.map((guide) => [guide.slug] as const))(
    "gives %s the same modified date as the sitemap",
    (slug) => {
      // The sitemap says when a page last changed and the article data says
      // the same thing. Before, they disagreed on every guide, so a crawler
      // comparing them saw an article that had not been touched for months
      // on a page it had just re-crawled.
      const entry = sitemap().find(
        (item) => item.url === `${SITE_URL}/guides/${slug}/`,
      );
      expect(entry, `${slug} is not in the sitemap`).toBeTruthy();
      const lastModified = new Date(entry!.lastModified as Date)
        .toISOString()
        .slice(0, 10);
      const openGraph = guideMetadata(slug).openGraph;
      expect(
        openGraphModified(openGraph),
        `${slug} claims a different modified date than the sitemap`,
      ).toBe(lastModified);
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
