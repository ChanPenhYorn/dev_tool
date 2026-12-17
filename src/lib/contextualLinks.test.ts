import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Contextual links are the ones a reader follows because the sentence needs
 * the target: a guide that explains JSON Schema validation is linked from
 * the pages that talk about validating JSON, not from a list.
 *
 * The site falls back to a "Related guides" list, so a guide always has
 * inbound links and a count alone cannot show whether the contextual ones
 * are there. These tests hold the specific links that were added on
 * 2026-12-17, because each one carries a query that already earns
 * impressions and sits below page one.
 */

/** The guide pages that must link a target, and where in them it must be. */
const CONTEXTUAL_LINKS: {
  from: string;
  to: string;
  /** A phrase from the sentence the link sits in. */
  context: string;
}[] = [
  {
    from: "src/app/guides/format-validate-json/page.tsx",
    to: "/guides/validate-json-schema-ajv/",
    context: "To check structure as well as syntax",
  },
  {
    from: "src/app/guides/common-json-errors/page.tsx",
    to: "/guides/validate-json-schema-ajv/",
    context: "Use a JSON Schema validator when the structure matters",
  },
  {
    from: "src/app/guides/unix-timestamps-explained/page.tsx",
    to: "/guides/convert-local-time-to-utc/",
    context: "Store instants as UTC timestamps",
  },
];

describe("contextual guide links", () => {
  it.each(CONTEXTUAL_LINKS)("$from links $to", ({ from, to, context }) => {
    const source = readFileSync(join(process.cwd(), from), "utf8");
    expect(source.includes(`href="${to}"`), `${from} does not link ${to}`).toBe(
      true,
    );
    // The link must sit in the sentence it belongs to, not elsewhere in
    // the file, so the reader arrives where the topic is discussed.
    const contextIndex = source.indexOf(context);
    expect(
      contextIndex,
      `${from} no longer contains "${context}"`,
    ).toBeGreaterThan(-1);
    const linkIndex = source.indexOf(`href="${to}"`);
    expect(
      Math.abs(linkIndex - contextIndex),
      `the link to ${to} is far from "${context}" in ${from}`,
    ).toBeLessThan(600);
  });

  it.each(CONTEXTUAL_LINKS)("$from links $to exactly once", ({ from, to }) => {
    const source = readFileSync(join(process.cwd(), from), "utf8");
    const count = source.split(`href="${to}"`).length - 1;
    expect(count, `${from} links ${to} ${count} times`).toBe(1);
  });
});
