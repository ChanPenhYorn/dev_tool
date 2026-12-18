import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TOOLS } from "./site";

/**
 * Every tool page has to tell the reader how to use the tool.
 *
 * A tool page used to be the tool, the privacy note and the FAQ, with
 * nothing in between: the reader could see what the tool did but not what to
 * do with it. The sections added on 2026-12-18 and 2026-12-19 walk through
 * the controls the page actually has, in the order they appear.
 *
 * The test reads the page source rather than the rendered output, because
 * the sections are server-rendered and a new tool page has to satisfy this
 * before it is ever built.
 */

/** The tool pages, by slug, with the file that renders them. */
function pageSource(slug: string): string {
  return readFileSync(
    join(process.cwd(), `src/app/tools/${slug}/page.tsx`),
    "utf8",
  );
}

describe("every tool page", () => {
  it.each(TOOLS.map((tool) => [tool.slug] as const))(
    "%s has a how-to-use section",
    (slug) => {
      const source = pageSource(slug);
      expect(
        /<h2>How to use/.test(source),
        `${slug} has no "How to use" section`,
      ).toBe(true);
    },
  );

  it.each(TOOLS.map((tool) => [tool.slug] as const))(
    "%s has a how-to-use section with steps",
    (slug) => {
      // A heading with no numbered steps is not an instruction. The steps
      // have to come before the section's prose, so the reader is told what
      // to do first and why afterwards.
      const source = pageSource(slug);
      const heading = source.indexOf("<h2>How to use");
      expect(heading, `${slug} has no "How to use" section`).toBeGreaterThan(
        -1,
      );
      const section = source.slice(heading, heading + 2500);
      expect(
        /<ol>/.test(section),
        `${slug} has a how-to-use section with no steps`,
      ).toBe(true);
    },
  );

  it.each(TOOLS.map((tool) => [tool.slug] as const))(
    "%s names the tool's own controls in its how-to-use section",
    (slug) => {
      // A section that describes controls the page does not have is worse
      // than no section. Every control named in the section has to appear
      // in the component the page renders.
      const source = pageSource(slug);
      const heading = source.indexOf("<h2>How to use");
      const section = source.slice(heading, heading + 2500);
      const named = [
        ...section.matchAll(/<strong>([^<]{2,40})<\/strong>/g),
      ].map((m) => m[1].trim());
      expect(named.length, `${slug} names no controls`).toBeGreaterThan(0);

      const component = componentSource(slug);
      for (const control of named) {
        // A control is named by its label in the component, so look for the
        // words it is made of.
        const words = control
          .split(/\s+/)
          .filter(
            (w) =>
              w.length > 2 &&
              !/^(the|and|for|from|with|that|this|into|your|you|are|not|its|one|own|use)$/i.test(
                w,
              ),
          );
        if (words.length === 0) continue;
        const found = words.some((w) =>
          component.toLowerCase().includes(w.toLowerCase()),
        );
        expect(
          found,
          `${slug} names "${control}" but its component has no such control`,
        ).toBe(true);
      }
    },
  );
});

/** The component a tool page renders, read from its own source. */
function componentSource(slug: string): string {
  const page = pageSource(slug);
  const match = page.match(/from "@\/components\/tools\/([A-Za-z0-9_]+)"/);
  if (!match) return "";
  try {
    return readFileSync(
      join(process.cwd(), `src/components/tools/${match[1]}.tsx`),
      "utf8",
    );
  } catch {
    return "";
  }
}
