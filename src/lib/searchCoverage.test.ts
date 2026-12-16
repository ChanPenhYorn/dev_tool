import { describe, expect, it } from "vitest";
import { GUIDES, GUIDE_SEARCH_ENTRIES, TOOLS } from "./site";
import { rankEntries } from "./toolSearch";

/**
 * The queries people type, checked against the real registries. The lists
 * come from the target queries in docs/keyword-opportunities.md and
 * docs/seo-content-plan.md, plus the phrasing Search Console showed.
 *
 * A missing result means a visitor typed a real query and found nothing, so
 * this test fails rather than letting the search rot.
 */

/** Query -> the tool that should answer it. */
const TOOL_QUERIES: [string, string][] = [
  ["json formatter", "json-formatter"],
  ["validate json online", "json-formatter"],
  ["json validator", "json-formatter"],
  ["json beautifier", "json-formatter"],
  ["pretty print json", "json-formatter"],
  ["minify json", "json-formatter"],
  ["fix invalid json", "json-formatter"],
  ["json syntax error", "json-formatter"],
  ["api response formatter", "json-formatter"],
  ["json parser online", "json-formatter"],
  ["json diff", "json-diff"],
  ["compare json files", "json-diff"],
  ["json compare ignore order", "json-diff"],
  ["semantic json diff", "json-diff"],
  ["compare api responses", "json-diff"],
  ["decode jwt", "jwt-decoder"],
  ["jwt token parser", "jwt-decoder"],
  ["is it safe to paste jwt", "jwt-decoder"],
  ["jwt exp claim", "jwt-decoder"],
  ["url encode", "url-encoder"],
  ["percent encoding", "url-encoder"],
  ["encodeuricomponent vs encodeuri", "url-encoder"],
  ["base64 encode", "base64-encoder"],
  ["base64url", "base64-encoder"],
  ["data uri", "base64-encoder"],
  ["unix timestamp converter", "timestamp-converter"],
  ["epoch to date", "timestamp-converter"],
  ["current unix timestamp", "timestamp-converter"],
  ["milliseconds to date", "timestamp-converter"],
  ["json to dart", "json-to-dart"],
  ["flutter json to model", "json-to-dart"],
  ["json schema generator", "json-to-json-schema"],
  ["draft 2020-12", "json-to-json-schema"],
  ["hex to flutter color", "flutter-color"],
  ["flutter color opacity", "flutter-color"],
  ["css box shadow to flutter", "flutter-box-shadow"],
  ["svg to flutter", "svg-to-flutter"],
  ["regex tester", "regex-tester"],
  ["javascript regex flags", "regex-tester"],
];

/** Query -> the guide that should answer it. */
const GUIDE_QUERIES: [string, string][] = [
  ["how to debug api response", "how-to-debug-api-responses"],
  ["compare two json files", "compare-json-files"],
  [
    "compare api responses staging production",
    "compare-api-responses-staging-production",
  ],
  ["deep compare objects javascript", "deep-compare-objects-javascript"],
  ["javascript regex flags", "javascript-regex-flags"],
  ["percent encoding", "url-encoding-explained"],
  ["base64 vs base64url", "base64-vs-base64url"],
  ["jwt decode vs verify", "jwt-decoding-vs-verification"],
  ["how to get jwt token expiration time", "jwt-expiration-exp-iat-nbf"],
  ["401 unauthorized jwt", "debug-401-unauthorized-jwt"],
  ["format json online", "format-validate-json"],
  ["json parse unexpected character", "common-json-errors"],
  ["api monitoring tools", "how-to-monitor-an-api-endpoint"],
  ["dart map to json", "print-dart-map-as-json"],
  [
    "type string is not a subtype of type map string dynamic",
    "flutter-json-type-errors",
  ],
  ["parse datetime from json flutter", "flutter-datetime-json"],
  ["json to dart null safety", "json-to-dart-null-safety"],
  ["json_serializable vs freezed", "flutter-json-serialization"],
  ["flutter color from hex", "flutter-color-from-hex"],
  [
    "custompainter vs flutter_svg",
    "svg-to-flutter-custompainter-vs-flutter-svg",
  ],
  ["jwt malformed", "jsonwebtoken-errors"],
  [
    "object object is not valid json",
    "json-parse-object-object-not-valid-json",
  ],
  ["css box-shadow to flutter", "css-box-shadow-to-flutter"],
  ["ajv npm", "validate-json-schema-ajv"],
  ["convert local time to utc", "convert-local-time-to-utc"],
  ["unix timestamp explained", "unix-timestamps-explained"],
];

describe("tool search coverage", () => {
  it.each(TOOL_QUERIES)("finds %s for %s", (query, slug) => {
    const ranked = rankEntries(TOOLS, query);
    expect(ranked[0]?.slug, `"${query}" ranked nothing`).toBe(slug);
  });
});

describe("guide search coverage", () => {
  it.each(GUIDE_QUERIES)("finds %s for %s", (query, slug) => {
    const ranked = rankEntries(GUIDE_SEARCH_ENTRIES, query);
    expect(ranked[0]?.slug, `"${query}" ranked nothing`).toBe(slug);
  });
});

describe("the registries", () => {
  it("gives every guide its own search terms", () => {
    for (const guide of GUIDES) {
      expect(
        guide.keywords.length,
        `${guide.slug} has no keywords`,
      ).toBeGreaterThan(0);
    }
  });

  it("gives every tool its own search terms", () => {
    for (const tool of TOOLS) {
      expect(
        tool.keywords.length,
        `${tool.slug} has no keywords`,
      ).toBeGreaterThan(0);
    }
  });

  it("keeps a guide's search terms unique", () => {
    for (const guide of GUIDES) {
      const unique = new Set(guide.keywords.map((k) => k.toLowerCase()));
      expect(unique.size, `${guide.slug} repeats a keyword`).toBe(
        guide.keywords.length,
      );
    }
  });

  it("gives every guide a path from the guide search entry", () => {
    for (const entry of GUIDE_SEARCH_ENTRIES) {
      expect(entry.keywords.length).toBeGreaterThan(0);
    }
  });
});
