import { describe, expect, it } from "vitest";
import { parseDart, repairJson, splitSegments } from "./jsonRepair";

// Same shape as a real Flutter HTTP log line; all values are fake.
const FLUTTER_LOG = `{devid: 1111aaaa-0000-4000-8000-000000000001, userId: 2222bbbb-0000-4000-8000-000000000002, deviceSignature: 61e7aa00ff, language: EN}
                 Headers: {Content-Type: application/json, X-APP-ID: uat.mb.portal, X-Timestamp: 1792725538, X-Signature-Method: HMAC-SHA512, cookie: SRV_A=!abc+def/ghi=; SRV_B=1668327616.60278.0000, X-Device-Model: samsung SM-S911U1, content-length: 251}`;

const ok = (input: string) => {
  const r = repairJson(input);
  if (!r.ok) throw new Error(r.error);
  return { ...r, value: JSON.parse(r.output) };
};

describe("repairJson – Dart/Flutter map output", () => {
  it("repairs a realistic two-part Flutter log into an array", () => {
    const r = ok(FLUTTER_LOG);
    expect(r.methods).toEqual(["dart-map"]);
    expect(r.value).toHaveLength(2);
    expect(r.value[0]).toEqual({
      devid: "1111aaaa-0000-4000-8000-000000000001",
      userId: "2222bbbb-0000-4000-8000-000000000002",
      deviceSignature: "61e7aa00ff",
      language: "EN",
    });
    expect(r.value[1]).toMatchObject({
      "Content-Type": "application/json",
      "X-Timestamp": 1792725538,
      cookie: "SRV_A=!abc+def/ghi=; SRV_B=1668327616.60278.0000",
      "X-Device-Model": "samsung SM-S911U1",
      "content-length": 251,
    });
    expect(r.notes.join(" ")).toContain('"Headers"');
    expect(r.notes.join(" ")).toContain("numbers");
  });

  it("strips a single leading label", () => {
    const r = ok("Body: {a: 1}");
    expect(r.value).toEqual({ a: 1 });
    expect(r.notes[0]).toContain('"Body"');
  });

  it("handles nesting, lists, empty containers and literals", () => {
    expect(
      ok(
        "{user: {id: 7, roles: [admin, editor]}, tags: [], meta: {}, ok: true, note: null}",
      ).value,
    ).toEqual({
      user: { id: 7, roles: ["admin", "editor"] },
      tags: [],
      meta: {},
      ok: true,
      note: null,
    });
    expect(ok("[1, two, {x: 3}]").value).toEqual([1, "two", { x: 3 }]);
  });

  it("keeps commas inside values unless a new key follows", () => {
    const r = ok("{name: Doe, John, city: Phnom Penh}");
    expect(r.value).toEqual({ name: "Doe, John", city: "Phnom Penh" });
    expect(r.notes.join(" ")).toContain("commas");
  });

  it("keeps URLs and times with colons intact", () => {
    expect(
      ok("{url: https://api.example.com/v1?a=1, at: 10:30}").value,
    ).toEqual({
      url: "https://api.example.com/v1?a=1",
      at: "10:30",
    });
  });

  it("keeps leading-zero numbers and big integers exact", () => {
    const r = ok("{code: 007, id: 12345678901234567890}");
    expect(r.output).toContain('"code": "007"');
    expect(r.output).toContain('"id": 12345678901234567890');
  });

  it("reports duplicate keys", () => {
    expect(ok("{a: 1, a: 2}").notes.join(" ")).toContain(
      "Duplicate keys found (a)",
    );
  });

  it("rejects text that is not a map", () => {
    expect(parseDart("{just some text}").ok).toBe(false);
  });
});

describe("repairJson – Dart objects without toString()", () => {
  it("refuses Instance of '…' instead of inventing data", () => {
    for (const input of [
      "[Instance of 'User']",
      "{user: Instance of 'User', id: 7}",
    ]) {
      const r = repairJson(input);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error).toContain("jsonEncode");
    }
  });

  it("still repairs a value that merely mentions the word instance", () => {
    const r = repairJson("{note: one instance of it, id: 7}");
    expect(r.ok).toBe(true);
  });
});

describe("repairJson – JavaScript / Python style", () => {
  it("fixes single quotes, unquoted keys, trailing commas and comments", () => {
    const r = ok("{a: 1, 'b': 'two', c: [1, 2,], // note\n d: undefined}");
    expect(r.methods).toEqual(["jsonrepair"]);
    expect(r.value).toEqual({ a: 1, b: "two", c: [1, 2], d: null });
  });

  it("fixes Python literals", () => {
    expect(ok("{'ok': True, 'v': None, 'n': False}").value).toEqual({
      ok: true,
      v: null,
      n: false,
    });
  });

  it("leaves valid JSON values unchanged in meaning", () => {
    expect(ok('{"a": [1, "x"]}').value).toEqual({ a: [1, "x"] });
  });

  it("returns an error for empty or plain-text input", () => {
    expect(repairJson("").ok).toBe(false);
    expect(repairJson("hello world").ok).toBe(false);
  });

  it("closes unterminated structures and says so", () => {
    const r = ok('{"a": 1, "b": [1, 2');
    expect(r.value).toEqual({ a: 1, b: [1, 2] });
    expect(r.notes.join(" ")).toContain("review the result");
  });
});

describe("splitSegments", () => {
  it("ignores brackets inside double-quoted strings", () => {
    expect(splitSegments('{"a": "}{"} trailing')).toEqual([
      { label: "", body: '{"a": "}{"}', trailing: "trailing" },
    ]);
  });

  it("returns nothing for unbalanced input", () => {
    expect(splitSegments("{a: [1, 2}")).toEqual([]);
  });
});

describe("single-quoted strings", () => {
  it("keeps brackets inside single-quoted values", () => {
    expect(ok("{'a': 'x}', 'b': 1}").value).toEqual({ a: "x}", b: 1 });
  });

  it("still treats apostrophes in Dart values as text", () => {
    expect(splitSegments("{name: O'Brien, n: 1}")).toHaveLength(1);
  });
});

describe("quoted JSON that jsonrepair cannot fix", () => {
  it("reports an error instead of quoting the quotes", () => {
    for (const input of ['{"a": +1}', '{"price": 1,5}', '{"a": "x" "y"}']) {
      const r = repairJson(input);
      if (r.ok) expect(r.output).not.toContain('\\"');
    }
  });

  it("still repairs a Dart map whose values contain quotes", () => {
    const r = repairJson('{name: O\'Brien, note: say "hi"}');
    expect(r.ok).toBe(true);
  });
});
