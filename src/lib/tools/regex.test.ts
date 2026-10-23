import { describe, expect, it } from "vitest";
import {
  compileRegex,
  groupNames,
  hasNestedQuantifier,
  highlightSegments,
  MAX_MATCHES,
  MAX_TEXT_LENGTH,
  REGEX_EXAMPLES,
  runRegex,
  type RegexInput,
} from "./regex";

const run = (input: Partial<RegexInput>) => {
  const r = runRegex({
    pattern: "",
    flags: "g",
    text: "",
    replacement: "",
    ...input,
  });
  if (!r.ok) throw new Error(r.error);
  return r;
};

describe("compileRegex", () => {
  it("accepts a valid pattern", () => {
    expect(compileRegex("a+", "gi").ok).toBe(true);
  });

  it("returns the engine message for an invalid pattern", () => {
    const r = compileRegex("(", "");
    expect(r).toEqual({
      ok: false,
      error: "Invalid regular expression: /(/: Unterminated group",
    });
  });

  it("rejects unsupported syntax and flags", () => {
    expect(compileRegex("a++", "").ok).toBe(false);
    expect(compileRegex("(?>a)", "").ok).toBe(false);
    expect(compileRegex("a", "x").ok).toBe(false);
    expect(compileRegex(String.raw`\-`, "u").ok).toBe(false);
  });
});

describe("runRegex", () => {
  it("reports invalid patterns as errors", () => {
    const r = runRegex({
      pattern: "[",
      flags: "g",
      text: "a",
      replacement: "",
    });
    expect(r.ok).toBe(false);
  });

  it("finds no matches", () => {
    const r = run({ pattern: "z", text: "abc" });
    expect(r.matches).toEqual([]);
    expect(r.replaced).toBe("abc");
  });

  it("finds every match with g and only the first without it", () => {
    expect(
      run({ pattern: "a", text: "banana" }).matches.map((m) => m.index),
    ).toEqual([1, 3, 5]);
    const single = run({ pattern: "a", flags: "", text: "banana" });
    expect(single.matches).toHaveLength(1);
    expect(single.matches[0].index).toBe(1);
  });

  it("respects the i flag", () => {
    expect(run({ pattern: "ab", text: "AB ab Ab" }).matches).toHaveLength(1);
    expect(
      run({ pattern: "ab", flags: "gi", text: "AB ab Ab" }).matches,
    ).toHaveLength(3);
  });

  it("respects the m flag for anchors", () => {
    const text = "one\ntwo\nthree";
    expect(run({ pattern: "^\\w+$", text }).matches).toHaveLength(0);
    expect(
      run({ pattern: "^\\w+$", flags: "gm", text }).matches.map((m) => m.text),
    ).toEqual(["one", "two", "three"]);
  });

  it("respects the s flag for dots", () => {
    expect(run({ pattern: "a.b", text: "a\nb" }).matches).toHaveLength(0);
    expect(
      run({ pattern: "a.b", flags: "gs", text: "a\nb" }).matches,
    ).toHaveLength(1);
  });

  it("respects the y flag", () => {
    expect(
      run({ pattern: "a", flags: "gy", text: "aab" }).matches,
    ).toHaveLength(2);
    expect(
      run({ pattern: "a", flags: "gy", text: "baa" }).matches,
    ).toHaveLength(0);
  });

  it("returns numbered and named capture groups", () => {
    const r = run({
      pattern: "(?<year>\\d{4})-(\\d{2})(x)?",
      text: "2026-10",
    });
    expect(r.groupCount).toBe(3);
    expect(r.matches[0].groups).toEqual([
      { index: 1, name: "year", value: "2026" },
      { index: 2, name: undefined, value: "10" },
      { index: 3, name: undefined, value: undefined },
    ]);
  });

  it("reports line and column in code points", () => {
    const r = run({ pattern: "x", text: "ab\n😀x\nxx" });
    expect(r.matches.map((m) => [m.line, m.column, m.index])).toEqual([
      [2, 2, 5],
      [3, 1, 7],
      [3, 2, 8],
    ]);
  });

  it("preserves line breaks and Unicode text in matches and replacements", () => {
    const text = "ភ្នំពេញ\r\ncafé 😀\n";
    const r = run({ pattern: "\\r?\\n", text, replacement: "|" });
    expect(r.matches.map((m) => m.text)).toEqual(["\r\n", "\n"]);
    expect(r.replaced).toBe("ភ្នំពេញ|café 😀|");
  });

  it("does not loop forever on zero-length matches", () => {
    const r = run({ pattern: "", text: "abc" });
    expect(r.matches.map((m) => m.index)).toEqual([0, 1, 2, 3]);
    expect(run({ pattern: "\\b", text: "hi you" }).matches).toHaveLength(4);
    expect(
      run({ pattern: "x*", text: "axxb" }).matches.map((m) => m.text),
    ).toEqual(["", "xx", "", ""]);
  });

  it("steps over surrogate pairs in unicode mode", () => {
    expect(
      run({ pattern: "", flags: "gu", text: "😀" }).matches.map((m) => m.index),
    ).toEqual([0, 2]);
    expect(
      run({ pattern: "", flags: "g", text: "😀" }).matches.map((m) => m.index),
    ).toEqual([0, 1, 2]);
  });

  it("matches what String.prototype.matchAll finds", () => {
    const cases: [string, string, string][] = [
      ["\\w*", "g", "foo bar"],
      ["(?:)", "gu", "a😀b"],
      ["^|$", "gm", "x\ny"],
      ["\\p{L}+", "gu", "café ភ្នំពេញ"],
    ];
    for (const [pattern, flags, text] of cases) {
      const native = [...text.matchAll(new RegExp(pattern, flags))].map((m) => [
        m.index,
        m[0],
      ]);
      expect(
        run({ pattern, flags, text }).matches.map((m) => [m.index, m.text]),
      ).toEqual(native);
    }
  });

  it("is not affected by state from an earlier run", () => {
    const input = { pattern: "a", flags: "g", text: "aaa", replacement: "" };
    expect(runRegex(input)).toEqual(runRegex(input));
  });

  it("uses JavaScript replacement semantics", () => {
    const text = "2026-10-23";
    const pattern = "(?<y>\\d+)-(\\d+)-(\\d+)";
    expect(run({ pattern, text, replacement: "$3/$2/$<y>" }).replaced).toBe(
      "23/10/2026",
    );
    expect(run({ pattern, text, replacement: "[$&] $$1" }).replaced).toBe(
      "[2026-10-23] $1",
    );
    expect(
      run({ pattern: "a", text: "aXa", replacement: "<$`|$'>" }).replaced,
    ).toBe("<|Xa>X<aX|>");
    expect(
      run({ pattern: "a", flags: "", text: "aa", replacement: "b" }).replaced,
    ).toBe("ba");
    expect(run({ pattern: "a", text: "aa", replacement: "" }).replaced).toBe(
      "",
    );
  });

  it("rejects text above the size limit", () => {
    const r = runRegex({
      pattern: "a",
      flags: "g",
      text: "a".repeat(MAX_TEXT_LENGTH + 1),
      replacement: "",
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("200,000");
  });

  it("caps collected matches on large input but replaces all of them", () => {
    const text = "a".repeat(MAX_TEXT_LENGTH);
    const started = performance.now();
    const r = run({ pattern: "a", text, replacement: "b" });
    expect(performance.now() - started).toBeLessThan(2000);
    expect(r.matches).toHaveLength(MAX_MATCHES);
    expect(r.truncated).toBe(true);
    expect(r.replaced).toBe("b".repeat(MAX_TEXT_LENGTH));
  });

  it("does not report truncation at exactly the cap", () => {
    const r = run({ pattern: "a", text: "a".repeat(MAX_MATCHES) });
    expect(r.matches).toHaveLength(MAX_MATCHES);
    expect(r.truncated).toBe(false);
  });
});

describe("groupNames", () => {
  it("maps group numbers to names, skipping non-capturing and lookbehind groups", () => {
    expect([...groupNames("(?:x)(?<a>y)(?<=z)(\\()([(])(?<b>w)")]).toEqual([
      [1, "a"],
      [4, "b"],
    ]);
  });
});

describe("hasNestedQuantifier", () => {
  it("flags classic catastrophic shapes", () => {
    for (const p of ["(a+)+", "(\\w*)*", "((ab)*c)+", "(x+y){2,}", "^(\\d+)*$"])
      expect(hasNestedQuantifier(p), p).toBe(true);
  });

  it("ignores safe patterns", () => {
    for (const p of [
      "a+b+",
      "(ab)+",
      "(a|b)*",
      "[(a+)]+",
      "(\\d+)",
      "\\(a+\\)+",
      "(a+){2}",
    ])
      expect(hasNestedQuantifier(p), p).toBe(false);
  });
});

describe("highlightSegments", () => {
  it("splits text around matches, including zero-length ones", () => {
    const text = "a1b22";
    const r = run({ pattern: "\\d*", text });
    expect(highlightSegments(text, r.matches)).toEqual([
      { text: "", match: 0 },
      { text: "a" },
      { text: "1", match: 1 },
      { text: "", match: 2 },
      { text: "b" },
      { text: "22", match: 3 },
      { text: "", match: 4 },
    ]);
  });
});

describe("REGEX_EXAMPLES", () => {
  it("has at least eight examples with unique ids", () => {
    expect(REGEX_EXAMPLES.length).toBeGreaterThanOrEqual(8);
    expect(new Set(REGEX_EXAMPLES.map((e) => e.id)).size).toBe(
      REGEX_EXAMPLES.length,
    );
  });

  for (const ex of REGEX_EXAMPLES) {
    it(`"${ex.title}" produces its documented result`, () => {
      const r = run({ ...ex, replacement: ex.replacement ?? "" });
      expect(r.matches.map((m) => m.text)).toEqual(ex.expected);
      if (ex.expectedReplaced !== undefined)
        expect(r.replaced).toBe(ex.expectedReplaced);
    });
  }

  it("examples have the named groups they describe", () => {
    const date = REGEX_EXAMPLES.find((e) => e.id === "iso-date")!;
    const r = run(date);
    expect(r.matches[0].groups.map((g) => [g.name, g.value])).toEqual([
      ["year", "2026"],
      ["month", "10"],
      ["day", "23"],
    ]);
  });
});
