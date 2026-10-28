import { describe, expect, it } from "vitest";
import {
  childPath,
  diffJson,
  parseKeyList,
  preview,
  summarize,
} from "./jsonDiff";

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

describe("unordered arrays", () => {
  const opts = { arrayMode: "unordered" } as const;

  it("ignores the order of array items", () => {
    expect(diffJson([1, 2, 3], [3, 1, 2], opts)).toEqual([]);
    expect(
      diffJson({ a: [{ x: 1 }, { y: 2 }] }, { a: [{ y: 2 }, { x: 1 }] }, opts),
    ).toEqual([]);
  });

  it("ignores order inside nested arrays and object keys", () => {
    expect(
      diffJson([{ t: [1, 2], u: 0 }], [{ u: 0, t: [2, 1] }], opts),
    ).toEqual([]);
  });

  it("counts duplicates as a multiset", () => {
    expect(diffJson([1, 1, 2], [1, 2, 2], opts)).toEqual([
      { kind: "removed", path: "$[1]", left: 1 },
      { kind: "added", path: "$[2]", right: 2 },
    ]);
  });

  it("reports an edited item as removed plus added", () => {
    expect(
      diffJson(["a", { id: 1, v: 1 }], [{ id: 1, v: 2 }, "a"], opts),
    ).toEqual([
      { kind: "removed", path: "$[1]", left: { id: 1, v: 1 } },
      { kind: "added", path: "$[0]", right: { id: 1, v: 2 } },
    ]);
  });

  it('still separates 1 from "1" and keeps -0 equal to 0', () => {
    expect(diffJson([1], ["1"], opts)).toHaveLength(2);
    expect(diffJson([-0], [0], opts)).toEqual([]);
  });
});

describe("arrays matched by key", () => {
  const opts = { arrayMode: "key", arrayKey: "id" } as const;

  it("compares items with the same key regardless of position", () => {
    const left = {
      users: [
        { id: 1, name: "Ada" },
        { id: 2, name: "Bob" },
      ],
    };
    const right = {
      users: [
        { id: 2, name: "Bob" },
        { id: 1, name: "Ana" },
      ],
    };
    expect(diffJson(left, right, opts)).toEqual([
      {
        kind: "changed",
        path: "$.users[?(@.id==1)].name",
        left: "Ada",
        right: "Ana",
      },
    ]);
  });

  it("reports added and removed keys", () => {
    expect(
      diffJson([{ id: "a" }, { id: "b" }], [{ id: "b" }, { id: "c" }], opts),
    ).toEqual([
      { kind: "removed", path: '$[?(@.id=="a")]', left: { id: "a" } },
      { kind: "added", path: '$[?(@.id=="c")]', right: { id: "c" } },
    ]);
  });

  it('treats the number 1 and the string "1" as different keys', () => {
    expect(diffJson([{ id: 1 }], [{ id: "1" }], opts)).toHaveLength(2);
  });

  it("falls back to unordered matching for items without the key", () => {
    expect(diffJson([{ id: 1 }, "x", 5], [5, "x", { id: 1 }], opts)).toEqual(
      [],
    );
    expect(diffJson([{ id: 1 }, "x"], [{ id: 1 }, "y"], opts)).toEqual([
      { kind: "removed", path: "$[1]", left: "x" },
      { kind: "added", path: "$[1]", right: "y" },
    ]);
  });

  it("handles duplicate keys without losing items", () => {
    const result = diffJson(
      [
        { id: 1, v: "a" },
        { id: 1, v: "b" },
      ],
      [{ id: 1, v: "a" }],
      opts,
    );
    expect(result).toEqual([
      { kind: "removed", path: "$[1]", left: { id: 1, v: "b" } },
    ]);
  });

  it("quotes keys that are not identifiers in paths", () => {
    const o = { arrayMode: "key", arrayKey: "item id" } as const;
    expect(
      diffJson([{ "item id": 1, v: 1 }], [{ "item id": 1, v: 2 }], o),
    ).toEqual([
      { kind: "changed", path: '$[?(@["item id"]==1)].v', left: 1, right: 2 },
    ]);
  });

  it("uses unordered matching when no key is given", () => {
    expect(
      diffJson([1, 2], [2, 1], { arrayMode: "key", arrayKey: "" }),
    ).toEqual([]);
  });
});

describe("ignored keys", () => {
  it("skips the keys at any depth", () => {
    const left = { updatedAt: 1, user: { updatedAt: 1, name: "Ada" } };
    const right = { user: { updatedAt: 2, name: "Ada" }, requestId: "x" };
    expect(
      diffJson(left, right, { ignoreKeys: ["updatedAt", "requestId"] }),
    ).toEqual([]);
  });

  it("applies when matching unordered array items", () => {
    expect(
      diffJson([{ id: 1, at: 1 }], [{ at: 2, id: 1 }], {
        arrayMode: "unordered",
        ignoreKeys: ["at"],
      }),
    ).toEqual([]);
  });
});

describe("parseKeyList", () => {
  it("splits on commas and newlines and drops blanks", () => {
    expect(parseKeyList(" updatedAt, requestId\n\n etag ,")).toEqual([
      "updatedAt",
      "requestId",
      "etag",
    ]);
  });
});
