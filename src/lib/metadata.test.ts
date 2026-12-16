import { describe, expect, it } from "vitest";
import { GUIDES, SITE_NAME, TOOLS } from "./site";

/**
 * Search engines truncate a title and a meta description, and the amount they
 * show depends on the device and the font. The limits below are the widely
 * used ones: a title is cut around 60 characters and a description around
 * 155. Google rewrites a title it thinks is too long, which loses the query
 * terms placed at the end.
 */
const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 155;

/** The suffix the root layout adds to every title except the homepage's. */
const SUFFIX = ` | ${SITE_NAME}`;

/** The title a page actually shows, with the suffix the layout adds. */
function renderedTitle(title: string, absolute?: boolean): string {
  return absolute ? title : title + SUFFIX;
}

describe("page metadata", () => {
  it.each(TOOLS.map((tool) => [tool.slug, tool.title] as const))(
    "keeps the title of %s short enough to display",
    (_slug, title) => {
      expect(title.length + SUFFIX.length).toBeLessThanOrEqual(TITLE_LIMIT);
    },
  );

  it.each(
    GUIDES.map(
      (guide) =>
        [
          guide.slug,
          renderedTitle(guide.metaTitle ?? guide.title, guide.absoluteTitle),
        ] as const,
    ),
  )("keeps the title of %s short enough to display", (_slug, title) => {
    expect(title.length).toBeLessThanOrEqual(TITLE_LIMIT);
  });

  it.each(TOOLS.map((tool) => [tool.slug, tool.description] as const))(
    "keeps the description of %s short enough to display",
    (_slug, description) => {
      expect(description.length).toBeLessThanOrEqual(DESCRIPTION_LIMIT);
    },
  );

  it.each(GUIDES.map((guide) => [guide.slug, guide.description] as const))(
    "keeps the description of %s short enough to display",
    (_slug, description) => {
      expect(description.length).toBeLessThanOrEqual(DESCRIPTION_LIMIT);
    },
  );

  it("gives every page a unique title", () => {
    const titles = [
      ...TOOLS.map((tool) => tool.title),
      ...GUIDES.map((guide) => guide.title),
    ];
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("gives every page a unique description", () => {
    const descriptions = [
      ...TOOLS.map((tool) => tool.description),
      ...GUIDES.map((guide) => guide.description),
    ];
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});
