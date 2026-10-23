import { describe, expect, it } from "vitest";
import { childPath, diffJson, preview, summarize } from "./jsonDiff";

describe("diffJson", () => {
  it("returns nothing for deeply equal values", () => {
    expect(diffJson({ a: [1, { b: null }] }, { a: [1, { b: null }] })).toEqual(
      [],
    );
  });

  it("ignores object key order", () => {
    expect(diffJson({ a: 1, b: 2 }, { b: 2, a: 1 })).toEqual([]);
  });

  it("detects added, removed and changed keys in nested objects", () => {
    const left = { user: { name: "Ana", age: 30, tags: ["a"] } };
    const right = {
      user: { name: "Ana", age: 31, email: "a@x.io", tags: ["a"] },
    };
    const right2 = { user: { name: "Ana", tags: ["a"] } };
    expect(diffJson(left, right)).toEqual([
      { kind: "changed", path: "$.user.age", left: 30, right: 31 },
      { kind: "added", path: "$.user.email", right: "a@x.io" },
    ]);
    expect(diffJson(left, right2)).toEqual([
      { kind: "removed", path: "$.user.age", left: 30 },
    ]);
  });

  it("compares arrays by index and reports length changes", () => {
    expect(diffJson([1, 2, 3], [1, 5])).toEqual([
      { kind: "changed", path: "$[1]", left: 2, right: 5 },
      { kind: "removed", path: "$[2]", left: 3 },
    ]);
    expect(diffJson({ a: [] }, { a: [{}] })).toEqual([
      { kind: "added", path: "$.a[0]", right: {} },
    ]);
  });

  it("treats null and type differences explicitly", () => {
    expect(diffJson({ a: null }, { a: 0 })).toEqual([
      { kind: "type-changed", path: "$.a", left: null, right: 0 },
    ]);
    expect(diffJson({ a: "1" }, { a: 1 })[0].kind).toBe("type-changed");
    expect(diffJson({ a: [] }, { a: {} })[0].kind).toBe("type-changed");
    expect(diffJson({ a: null }, { a: null })).toEqual([]);
  });

  it("distinguishes a missing key from a null value", () => {
    expect(diffJson({}, { a: null })).toEqual([
      { kind: "added", path: "$.a", right: null },
    ]);
  });

  it("handles root-level primitives", () => {
    expect(diffJson(1, 2)).toEqual([
      { kind: "changed", path: "$", left: 1, right: 2 },
    ]);
    expect(diffJson("x", "x")).toEqual([]);
  });

  it("does not trip over a __proto__ key", () => {
    const left = JSON.parse('{"__proto__": {"x": 1}}');
    const right = JSON.parse('{"__proto__": {"x": 2}}');
    expect(diffJson(left, right)).toEqual([
      { kind: "changed", path: "$.__proto__.x", left: 1, right: 2 },
    ]);
  });
});

describe("childPath", () => {
  it("quotes keys that are not identifiers", () => {
    expect(childPath("$", "plain")).toBe("$.plain");
    expect(childPath("$", "first name")).toBe('$["first name"]');
    expect(childPath("$", "a.b")).toBe('$["a.b"]');
    expect(childPath("$", "")).toBe('$[""]');
    expect(childPath("$.x", 2)).toBe("$.x[2]");
  });
});

describe("summarize / preview", () => {
  it("counts each kind", () => {
    const counts = summarize(diffJson({ a: 1, b: 2 }, { a: 2, c: 3 }));
    expect(counts).toEqual({
      added: 1,
      removed: 1,
      changed: 1,
      "type-changed": 0,
    });
  });

  it("truncates long previews", () => {
    expect(preview("x".repeat(500), 10)).toHaveLength(10);
    expect(preview(undefined)).toBe("");
  });
});

describe("number equality", () => {
  it("treats -0 and 0 as equal, as JSON does", () => {
    expect(diffJson([-0], [0])).toEqual([]);
  });
});
