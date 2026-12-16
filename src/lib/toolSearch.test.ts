import { describe, expect, it } from "vitest";
import {
  queryTokens,
  rankEntries,
  scoreEntry,
  suggestionsFor,
  tokenize,
  type SearchableEntry,
} from "./toolSearch";

const ENTRIES: SearchableEntry[] = [
  {
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    summary:
      "Pretty-print, validate and repair JSON, including Flutter log output.",
    category: "JSON",
    keywords: ["json formatter", "json validator", "fix json"],
  },
  {
    slug: "json-diff",
    name: "JSON Diff",
    summary: "Compare two JSON documents and list every difference by path.",
    category: "JSON",
    keywords: ["json diff", "compare json", "json compare"],
  },
  {
    slug: "json-to-dart",
    name: "JSON to Dart",
    summary:
      "Turn a JSON response into null-safe Dart classes for Flutter apps.",
    category: "JSON",
    keywords: ["json to dart", "flutter json to model", "dart model generator"],
  },
  {
    slug: "flutter-color",
    name: "Flutter Color Converter",
    summary: "Convert hex and CSS colours to Flutter Color code and back.",
    category: "Flutter",
    keywords: ["hex to flutter color", "css to flutter color"],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    summary:
      "Test a JavaScript regex with highlighted matches, groups and replace.",
    category: "Text",
    keywords: ["regex tester", "regular expression tester", "capture groups"],
  },
  {
    slug: "timestamp-converter",
    name: "Unix / POSIX Timestamp Converter",
    summary:
      "Convert epoch seconds or milliseconds to UTC/local dates and back.",
    category: "Time",
    keywords: [
      "unix timestamp converter",
      "epoch converter",
      "timestamp to date",
    ],
  },
];

const slugs = (query: string) => rankEntries(ENTRIES, query).map((e) => e.slug);

describe("tokenize", () => {
  it("splits on spaces and punctuation and lowercases", () => {
    expect(tokenize("JSON Diff")).toEqual(["json", "diff"]);
    expect(tokenize("json-to-dart")).toEqual(["json", "to", "dart"]);
  });

  it("keeps symbols that appear inside real terms", () => {
    expect(tokenize("c++")).toEqual(["c++"]);
    expect(tokenize("c#")).toEqual(["c#"]);
  });

  it("drops empty tokens", () => {
    expect(tokenize("   ")).toEqual([]);
    expect(tokenize("---")).toEqual([]);
  });
});

describe("queryTokens", () => {
  it("drops filler words that carry no intent", () => {
    expect(queryTokens("validate json online")).toEqual(["validate", "json"]);
    expect(queryTokens("json formatter online")).toEqual(["json", "formatter"]);
  });

  it("keeps the words of a query made only of filler words", () => {
    // Otherwise the query would match nothing at all.
    expect(queryTokens("online")).toEqual(["online"]);
  });

  it("removes duplicates but keeps the order", () => {
    expect(queryTokens("json json diff")).toEqual(["json", "diff"]);
  });
});

describe("scoreEntry", () => {
  it("gives an exact name match the highest score", () => {
    const exact = scoreEntry(ENTRIES[1], "JSON Diff");
    const partial = scoreEntry(ENTRIES[0], "JSON");
    expect(exact).toBeGreaterThan(partial);
  });

  it("scores a name prefix above a name match in the middle", () => {
    expect(scoreEntry(ENTRIES[1], "JSON D")).toBeGreaterThan(
      scoreEntry(ENTRIES[1], "diff"),
    );
  });

  it("returns 0 when no field matches", () => {
    expect(scoreEntry(ENTRIES[0], "zzzz")).toBe(0);
  });

  it("returns 0 for an empty query", () => {
    expect(scoreEntry(ENTRIES[0], "   ")).toBe(0);
  });

  it("requires every token to match somewhere", () => {
    // "json" matches, "zzzz" does not, so the entry must not match at all.
    expect(scoreEntry(ENTRIES[0], "json zzzz")).toBe(0);
  });

  it("matches a multi-word query in any word order", () => {
    const a = scoreEntry(ENTRIES[1], "json diff");
    const b = scoreEntry(ENTRIES[1], "diff json");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(0);
  });

  it("ignores filler words that carry no intent", () => {
    // "online" is in no field, but it must not stop the match.
    expect(scoreEntry(ENTRIES[0], "validate json online")).toBeGreaterThan(0);
  });

  it("matches a plural against its singular form", () => {
    expect(scoreEntry(ENTRIES[2], "models")).toBeGreaterThan(0);
    expect(scoreEntry(ENTRIES[2], "jsons")).toBeGreaterThan(0);
  });

  it("matches a derived form against its base word", () => {
    // "validator" and "validate" are the same word for a search.
    expect(scoreEntry(ENTRIES[0], "validate")).toBeGreaterThan(0);
    expect(scoreEntry(ENTRIES[0], "validation")).toBeGreaterThan(0);
  });

  it("matches a prefix against the longer word", () => {
    expect(scoreEntry(ENTRIES[0], "form")).toBeGreaterThan(0);
    expect(scoreEntry(ENTRIES[3], "hex")).toBeGreaterThan(0);
  });

  it("scores a phrase match above the same words scattered apart", () => {
    // The keyword holds "json diff" as a phrase; the summary does not.
    expect(scoreEntry(ENTRIES[1], "json diff")).toBeGreaterThan(
      scoreEntry(ENTRIES[4], "json diff"),
    );
  });
});

describe("rankEntries", () => {
  it("returns every entry in its original order for an empty query", () => {
    expect(rankEntries(ENTRIES, "")).toEqual(ENTRIES);
    expect(rankEntries(ENTRIES, "   ")).toEqual(ENTRIES);
  });

  it("puts the closest name match first", () => {
    expect(slugs("json diff")[0]).toBe("json-diff");
    expect(slugs("json formatter")[0]).toBe("json-formatter");
    expect(slugs("regex")[0]).toBe("regex-tester");
    expect(slugs("epoch")[0]).toBe("timestamp-converter");
  });

  it("finds tools by keyword phrases the old filter missed", () => {
    expect(slugs("hex color")).toContain("flutter-color");
    expect(slugs("encode base64")).toHaveLength(0); // no base64 entry here
    expect(slugs("capture groups")).toContain("regex-tester");
  });

  it("narrows rather than widens as tokens are added", () => {
    const broad = slugs("json");
    const narrow = slugs("json dart");
    expect(narrow.length).toBeLessThan(broad.length);
    expect(narrow).toContain("json-to-dart");
  });

  it("returns an empty list when nothing matches", () => {
    expect(slugs("zzzznothing")).toEqual([]);
  });

  it("keeps registry order for equally scored entries", () => {
    const tied = rankEntries(ENTRIES, "json");
    const registryOrder = ENTRIES.filter((e) => e.slug.includes("json")).map(
      (e) => e.slug,
    );
    expect(tied.map((e) => e.slug)).toEqual(registryOrder);
  });

  it("is stable across calls", () => {
    expect(rankEntries(ENTRIES, "json")).toEqual(rankEntries(ENTRIES, "json"));
  });
});

describe("suggestionsFor", () => {
  it("suggests entry names that contain a query token", () => {
    const suggestions = suggestionsFor(ENTRIES, "zzzz json");
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions).toContain("JSON Formatter & Validator");
  });

  it("ignores tokens shorter than three characters", () => {
    expect(suggestionsFor(ENTRIES, "js")).toEqual([]);
  });

  it("returns nothing for an empty query", () => {
    expect(suggestionsFor(ENTRIES, "  ")).toEqual([]);
  });

  it("never repeats a name", () => {
    const suggestions = suggestionsFor(ENTRIES, "json json json");
    expect(new Set(suggestions).size).toBe(suggestions.length);
  });
});
