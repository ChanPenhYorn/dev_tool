import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDES, TOOLS } from "./site";

const rules = readFileSync(join(process.cwd(), "public/_redirects"), "utf8")
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"))
  .map((line) => line.split(/\s+/));

describe("public/_redirects", () => {
  it("uses no placeholders or splats", () => {
    // /tools/:slug also matched /tools/__next._tree.txt (the Next.js client
    // navigation payload), sent it to /tools/__next._tree.txt/ and 404'd.
    for (const [from] of rules) {
      expect(from).not.toMatch(/[:*]/);
    }
  });

  it("301s every tool and guide to its trailing-slash URL", () => {
    const pages = [
      ...TOOLS.map((t) => `/tools/${t.slug}`),
      ...GUIDES.map((g) => `/guides/${g.slug}`),
    ];
    for (const path of pages) {
      expect(rules).toContainEqual([path, `${path}/`, "301"]);
    }
  });

  it("never redirects a file path other than /index.html", () => {
    for (const [from] of rules.filter(([from]) => from !== "/index.html")) {
      expect(from).not.toMatch(/\.[a-z0-9]+$/i);
    }
  });

  it("sends the soft-404 paths to the homepage", () => {
    // The static export serves its 404 page at /404 and /404/ with a 200
    // status, which search engines read as a soft 404. A 301 to the homepage
    // keeps those URLs out of the index.
    for (const path of ["/404", "/404/"]) {
      expect(rules).toContainEqual([path, "/", "301"]);
    }
  });
});
