import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDES, TOOLS } from "./site";

/**
 * The static 404 page is written by scripts/postbuild.mjs after the build,
 * from the same registries the site uses. A visitor who reaches a bad URL
 * should get a working page with the tools and guides, not a broken one.
 */
describe("the 404 page", () => {
  const html = readFileSync(join(process.cwd(), "out/404.html"), "utf8");

  it("lists every tool under Tools and no guide", () => {
    const section = html.slice(
      html.indexOf("<h2>Tools</h2>"),
      html.indexOf("<h2>Guides</h2>"),
    );
    for (const tool of TOOLS) {
      expect(section).toContain(`href="/tools/${tool.slug}/"`);
    }
    expect(section).not.toContain('href="/guides/');
  });

  it("lists every guide under Guides and no tool", () => {
    const section = html.slice(html.indexOf("<h2>Guides</h2>"));
    for (const guide of GUIDES) {
      expect(section).toContain(`href="/guides/${guide.slug}/"`);
    }
    expect(section).not.toContain('href="/tools/');
  });

  it("loads no JavaScript", () => {
    expect(html).not.toContain("<script");
    expect(html).not.toContain("_next/static");
  });

  it("asks search engines not to index it", () => {
    expect(html).toContain('name="robots" content="noindex, follow"');
  });

  it("is small", () => {
    expect(html.length).toBeLessThan(20_000);
  });
});
