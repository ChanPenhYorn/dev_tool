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

describe("ignoreKeys", () => {
  it("skips the named keys at every depth", () => {
    const left = { updatedAt: 1, user: { name: "Ada", updatedAt: 2 } };
    const right = { updatedAt: 3, user: { name: "Bo" } };
    expect(diffJson(left, right, { ignoreKeys: ["updatedAt"] })).toEqual([
      { kind: "changed", path: "$.user.name", left: "Ada", right: "Bo" },
    ]);
  });
});

describe("unordered arrays", () => {
  const unordered = { arrays: "unordered" } as const;

  it("ignores order, including inside nested arrays", () => {
    expect(diffJson([1, 2, 3], [3, 1, 2], unordered)).toEqual([]);
    expect(
      diffJson([{ a: [1, 2], b: 1 }], [{ b: 1, a: [2, 1] }], unordered),
    ).toEqual([]);
  });

  it("counts duplicates and reports leftovers at their own index", () => {
    expect(diffJson([1, 1, 2], [2, 1, 2], unordered)).toEqual([
      { kind: "removed", path: "$[1]", left: 1 },
      { kind: "added", path: "$[2]", right: 2 },
    ]);
  });

  it("does not equate values of different types", () => {
    expect(diffJson(["1"], [1], unordered)).toEqual([
      { kind: "removed", path: "$[0]", left: "1" },
      { kind: "added", path: "$[0]", right: 1 },
    ]);
  });

  it("applies ignoreKeys when matching items", () => {
    expect(
      diffJson([{ id: 1, at: 1 }], [{ id: 1, at: 2 }], {
        ...unordered,
        ignoreKeys: ["at"],
      }),
    ).toEqual([]);
  });
});

describe("arrays matched by key", () => {
  const byId = { arrays: "key", matchKey: "id" } as const;

  it("pairs reordered items and reports changes with a filter path", () => {
    const left = {
      users: [
        { id: 1, name: "Ada" },
        { id: 2, name: "Bo" },
      ],
    };
    const right = {
      users: [
        { id: 2, name: "Bob" },
        { id: 1, name: "Ada" },
      ],
    };
    expect(diffJson(left, right, byId)).toEqual([
      {
        kind: "changed",
        path: "$.users[?@.id==2].name",
        left: "Bo",
        right: "Bob",
      },
    ]);
  });

  it("reports added and removed items by key, quoting string keys", () => {
    expect(diffJson([{ id: "a" }], [{ id: "b" }], byId)).toEqual([
      { kind: "removed", path: '$[?@.id=="a"]', left: { id: "a" } },
      { kind: "added", path: '$[?@.id=="b"]', right: { id: "b" } },
    ]);
  });

  it('keeps 2 and "2" apart', () => {
    expect(diffJson([{ id: 2 }], [{ id: "2" }], byId)).toHaveLength(2);
  });

  it("quotes a key name that is not an identifier", () => {
    expect(
      diffJson([{ "user id": 1, n: 1 }], [{ "user id": 1, n: 2 }], {
        arrays: "key",
        matchKey: "user id",
      }),
    ).toEqual([
      { kind: "changed", path: '$[?@["user id"]==1].n', left: 1, right: 2 },
    ]);
  });

  it("pairs repeated key values in order", () => {
    expect(
      diffJson(
        [
          { id: 1, v: "a" },
          { id: 1, v: "b" },
        ],
        [
          { id: 1, v: "a" },
          { id: 1, v: "c" },
        ],
        byId,
      ),
    ).toEqual([
      { kind: "changed", path: "$[?@.id==1].v", left: "b", right: "c" },
    ]);
  });

  it("compares items without a scalar key by position", () => {
    expect(diffJson(["x", "y"], ["x", "z"], byId)).toEqual([
      { kind: "changed", path: "$[1]", left: "y", right: "z" },
    ]);
    expect(
      diffJson(
        [{ id: null, a: 1 }, { id: 1 }],
        [{ id: 1 }, { id: null, a: 2 }],
        byId,
      ),
    ).toEqual([{ kind: "changed", path: "$[0].a", left: 1, right: 2 }]);
  });
});
