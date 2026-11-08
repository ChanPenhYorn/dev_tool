import { describe, expect, it } from "vitest";
import {
  AI_AGENTS,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
} from "./crawlerFiles";
import { GUIDES, TOOLS } from "./site";

describe("buildRobotsTxt", () => {
  const txt = buildRobotsTxt("https://devpenh.com/sitemap.xml");

  it("allows everything, states content signals and lists the sitemap", () => {
    expect(
      txt.startsWith(
        "User-Agent: *\nContent-Signal: search=yes,ai-input=yes\nAllow: /\n\n",
      ),
    ).toBe(true);
    expect(txt).toContain("Sitemap: https://devpenh.com/sitemap.xml\n");
    expect(txt).not.toMatch(/Disallow/);
  });

  it("gives every configured AI agent an explicit allow group", () => {
    for (const agent of AI_AGENTS) {
      expect(txt).toContain(
        `User-Agent: ${agent}\nContent-Signal: search=yes,ai-input=yes\nAllow: /\n`,
      );
    }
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

  it("has a Catalog section", () => {
    expect(txt).toMatch(/^## Catalog$/m);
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

describe("buildLlmsFullTxt", () => {
  const txt = buildLlmsFullTxt({
    siteName: "DevPenh",
    description: "Free developer tools.",
    absoluteUrl: (p) => `https://devpenh.com${p}`,
    tools: TOOLS,
    guides: GUIDES,
  });

  it("starts with a level-one heading and names the canonical site URL", () => {
    expect(txt.startsWith("# DevPenh\n")).toBe(true);
    expect(txt).toContain("https://devpenh.com/");
  });

  it("gives every tool and guide its own section with a URL", () => {
    for (const t of TOOLS) {
      expect(txt).toContain(`### ${t.name}`);
      expect(txt).toContain(`URL: https://devpenh.com/tools/${t.slug}/`);
    }
    for (const g of GUIDES) {
      expect(txt).toContain(`### ${g.title}`);
      expect(txt).toContain(`URL: https://devpenh.com/guides/${g.slug}/`);
    }
  });
});
