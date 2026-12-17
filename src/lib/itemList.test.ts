import { describe, expect, it } from "vitest";
import { guideListSchema, toolListSchema } from "./itemList";
import { GUIDES, SITE_URL, TOOLS } from "./site";

/**
 * The index pages list everything the site has, and a list is what the
 * markup describes. It also lets a search engine show the directory as a
 * sitelinks block instead of a plain list of blue links.
 */
describe("item list schema", () => {
  it("lists every tool once, in order", () => {
    const schema = toolListSchema() as {
      "@type": string;
      numberOfItems: number;
      itemListElement: { position: number; name: string; url: string }[];
    };
    expect(schema["@type"]).toBe("ItemList");
    expect(schema.numberOfItems).toBe(TOOLS.length);
    expect(schema.itemListElement).toHaveLength(TOOLS.length);
    schema.itemListElement.forEach((item, index) => {
      expect(item.position).toBe(index + 1);
      expect(item.url).toBe(`${SITE_URL}/tools/${TOOLS[index].slug}/`);
      expect(item.name).toBe(TOOLS[index].name);
    });
  });

  it("lists every guide once, in order", () => {
    const schema = guideListSchema() as {
      "@type": string;
      numberOfItems: number;
      itemListElement: { position: number; name: string; url: string }[];
    };
    expect(schema["@type"]).toBe("ItemList");
    expect(schema.numberOfItems).toBe(GUIDES.length);
    expect(schema.itemListElement).toHaveLength(GUIDES.length);
    schema.itemListElement.forEach((item, index) => {
      expect(item.position).toBe(index + 1);
      expect(item.url).toBe(`${SITE_URL}/guides/${GUIDES[index].slug}/`);
      expect(item.name).toBe(GUIDES[index].title);
    });
  });
});
