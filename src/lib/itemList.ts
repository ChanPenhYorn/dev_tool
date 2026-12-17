import { absoluteUrl, GUIDES, TOOLS } from "./site";

/**
 * An `ItemList` of the tools or the guides, for the two index pages.
 *
 * The index pages list everything the site has, and a list is what the
 * markup describes. It also lets a search engine show the directory as a
 * sitelinks block instead of a plain list of blue links.
 */
export function toolListSchema(): object {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "DevPenh developer tools",
    numberOfItems: TOOLS.length,
    itemListElement: TOOLS.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: absoluteUrl(`/tools/${tool.slug}/`),
    })),
  };
}

export function guideListSchema(): object {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "DevPenh guides",
    numberOfItems: GUIDES.length,
    itemListElement: GUIDES.map((guide, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: guide.title,
      url: absoluteUrl(`/guides/${guide.slug}/`),
    })),
  };
}
