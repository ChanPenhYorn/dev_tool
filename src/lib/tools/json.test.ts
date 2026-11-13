import { describe, expect, it } from "vitest";
import {
  describeEngineError,
  describeParseError,
  findLossyNumbers,
  reformattedNumber,
  formatJson,
  jsonStats,
  minifyJson,
  offsetToLineColumn,
  parseJson,
  sortKeysDeep,
} from "./json";

describe("parseJson", () => {
  it("rejects empty and whitespace-only input", () => {
    expect(parseJson("")).toEqual({
      ok: false,
      error: { message: "Input is empty." },
    });
    expect(parseJson("   \n").ok).toBe(false);
  });

  it("parses primitives, arrays, nested objects and unicode", () => {
    expect(parseJson("null")).toEqual({ ok: true, value: null });
    expect(parseJson('"héllo 👋"')).toEqual({ ok: true, value: "héllo 👋" });
    expect(parseJson('{"a":[1,{"b":"\\u00e9"}]}')).toEqual({
      ok: true,
      value: { a: [1, { b: "é" }] },
    });
  });

  it("reports a line and column for malformed input", () => {
    const res = parseJson('{\n  "a": 1,\n  "b": }');
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.line).toBe(3);
      expect(res.error.column).toBeGreaterThan(0);
    }
  });

  it("rejects trailing commas and single quotes", () => {
    expect(parseJson('{"a":1,}').ok).toBe(false);
    expect(parseJson("{'a':1}").ok).toBe(false);
  });
});

describe("describeParseError", () => {
  it("uses the scanner's message and location", () => {
    expect(describeParseError('{\n  "a": 1,\n}', new SyntaxError("x"))).toEqual(
      {
        message: "Trailing comma before closing brace.",
        line: 3,
        column: 1,
      },
    );
  });
});

describe("describeEngineError", () => {
  it("understands V8 position messages", () => {
    const err = new SyntaxError("Unexpected token } in JSON at position 8");
    expect(describeEngineError('{"a":\n 1}}', err)).toMatchObject({
      line: 2,
      column: 3,
    });
  });

  it("understands SpiderMonkey line/column messages", () => {
    const err = new SyntaxError(
      "JSON.parse: expected ',' or '}' after property value in object at line 4 column 2 of the JSON data",
    );
    expect(describeEngineError("", err)).toMatchObject({ line: 4, column: 2 });
    expect(describeEngineError("", err).message.startsWith("JSON.parse")).toBe(
      false,
    );
  });

  it("falls back to message only when no position is given", () => {
    expect(
      describeEngineError(
        "x",
        new SyntaxError("JSON Parse error: Unexpected identifier"),
      ),
    ).toEqual({
      message: "JSON Parse error: Unexpected identifier",
    });
  });
});

describe("offsetToLineColumn", () => {
  it("maps offsets to 1-based positions", () => {
    expect(offsetToLineColumn("abc", 0)).toEqual({ line: 1, column: 1 });
    expect(offsetToLineColumn("ab\ncd", 3)).toEqual({ line: 2, column: 1 });
    expect(offsetToLineColumn("ab\ncd", 99)).toEqual({ line: 2, column: 3 });
  });
});

describe("formatJson / minifyJson", () => {
  const value = { b: 1, a: [true, null], c: { z: "x", y: 2 } };

  it("indents with 2, 4 spaces or tabs", () => {
    expect(formatJson(value)).toContain('\n  "b": 1');
    expect(formatJson(value, { indent: 4 })).toContain('\n    "b": 1');
    expect(formatJson(value, { indent: "tab" })).toContain('\n\t"b": 1');
  });

  it("sorts keys recursively without touching array order", () => {
    expect(
      formatJson(value, { sortKeys: true, indent: 2 }).replace(/\s/g, ""),
    ).toBe('{"a":[true,null],"b":1,"c":{"y":2,"z":"x"}}');
    expect(sortKeysDeep([3, 1, 2])).toEqual([3, 1, 2]);
  });

  it("minifies", () => {
    expect(minifyJson({ a: [1, 2], b: "c d" })).toBe('{"a":[1,2],"b":"c d"}');
  });
});

describe("findLossyNumbers", () => {
  it("flags integers beyond Number.MAX_SAFE_INTEGER", () => {
    expect(
      findLossyNumbers('{"id": 12345678901234567890, "ok": 9007199254740991}'),
    ).toEqual(["12345678901234567890"]);
    expect(findLossyNumbers('{"n": -9007199254740993}')).toEqual([
      "-9007199254740993",
    ]);
  });

  it("ignores digits inside strings", () => {
    expect(findLossyNumbers('{"s": "12345678901234567890"}')).toEqual([]);
    expect(findLossyNumbers('{"s": "a \\" 12345678901234567890"}')).toEqual([]);
  });
});

describe("findLossyNumbers beyond integers", () => {
  it("flags overflow, underflow, -0 and lost decimal digits", () => {
    expect(
      findLossyNumbers(
        "[1e400, -1e400, 1e-400, -0, 0.10000000000000000000001, 9007199254740993.0, 1.2345678901234567890]",
        10,
      ),
    ).toEqual([
      "1e400",
      "-1e400",
      "1e-400",
      "-0",
      "0.10000000000000000000001",
      "9007199254740993.0",
      "1.2345678901234567890",
    ]);
  });

  it("does not flag numbers that only change spelling", () => {
    expect(
      findLossyNumbers(
        "[1.0, 1E2, 100e-2, 0.0, 0e5, 1.5e-7, 1e21, 123.456, -0.5, 9007199254740991, 0.1]",
      ),
    ).toEqual([]);
  });

  it("reports each literal once", () => {
    expect(findLossyNumbers("[1e400, 1e400]")).toEqual(["1e400"]);
  });

  it("shows what the reformatted output contains", () => {
    expect(reformattedNumber("1e400")).toBe("null");
    expect(reformattedNumber("-0")).toBe("0");
    expect(reformattedNumber("12345678901234567890")).toBe(
      "12345678901234567000",
    );
  });
});

describe("jsonStats", () => {
  it("counts structures and depth", () => {
    expect(jsonStats({ a: [1, { b: 2 }] })).toEqual({
      objects: 2,
      arrays: 1,
      keys: 2,
      maxDepth: 3,
    });
    expect(jsonStats(5)).toEqual({
      objects: 0,
      arrays: 0,
      keys: 0,
      maxDepth: 0,
    });
  });
});

describe("sortKeysDeep regressions", () => {
  it("keeps a __proto__ key as a key", () => {
    const sorted = sortKeysDeep(JSON.parse('{"__proto__":{"x":1},"b":2}'));
    expect(JSON.stringify(sorted)).toBe('{"__proto__":{"x":1},"b":2}');
  });
});
