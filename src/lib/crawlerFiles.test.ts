import { describe, expect, it } from "vitest";
import { buildLlmsTxt, buildRobotsTxt } from "./crawlerFiles";
import { GUIDES, TOOLS } from "./site";

describe("buildRobotsTxt", () => {
  it("allows everything, states content signals and lists the sitemap", () => {
    const txt = buildRobotsTxt("https://devpenh.com/sitemap.xml");
    expect(txt).toBe(
      "User-Agent: *\nContent-Signal: search=yes,ai-input=yes\nAllow: /\n\nSitemap: https://devpenh.com/sitemap.xml\n",
    );
    expect(txt).not.toMatch(/Disallow/);
  });
});

describe("buildLlmsTxt", () => {
  const txt = buildLlmsTxt({
    siteName: "DevPenh",
    description: "Free developer tools.",
    absoluteUrl: (p) => `https://devpenh.com${p}`,
    tools: TOOLS,
    guides: GUIDES,
  });

  it("starts with the llms.txt title and summary", () => {
    expect(txt.startsWith("# DevPenh\n\n> Free developer tools.\n")).toBe(true);
  });

  it("links every tool and guide exactly once", () => {
    for (const t of TOOLS)
      expect(txt.split(`(https://devpenh.com/tools/${t.slug}/)`).length).toBe(
        2,
      );
    for (const g of GUIDES)
      expect(txt.split(`(https://devpenh.com/guides/${g.slug}/)`).length).toBe(
        2,
      );
  });
});
