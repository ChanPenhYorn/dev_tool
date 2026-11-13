import { describe, expect, it } from "vitest";
import {
  DEFAULT_SCHEMA_OPTIONS,
  detectFormat,
  generateSchema,
  type SchemaOptions,
} from "./jsonSchema";

function schema(
  json: string,
  options: Partial<SchemaOptions> = {},
): Record<string, unknown> {
  const r = generateSchema(json, { ...DEFAULT_SCHEMA_OPTIONS, ...options });
  if (!r.ok) throw new Error(r.error);
  return JSON.parse(r.schema) as Record<string, unknown>;
}

describe("generateSchema", () => {
  it("writes the draft 2020-12 header and primitive types", () => {
    expect(schema('{"id":1,"name":"Ada","admin":false,"score":9.5}')).toEqual({
      $schema: "https://json-schema.org/draft/2020-12/schema",
      type: "object",
      properties: {
        id: { type: "integer" },
        name: { type: "string" },
        admin: { type: "boolean" },
        score: { type: "number" },
      },
      required: ["id", "name", "admin", "score"],
    });
  });

  it("switches to the draft-07 URI and adds a trimmed title", () => {
    const s = schema("1", { draft: "draft-07", title: "  Count " });
    expect(s).toEqual({
      $schema: "http://json-schema.org/draft-07/schema#",
      title: "Count",
      type: "integer",
    });
    expect(schema("1", { title: "   " })).not.toHaveProperty("title");
  });

  it("reads integer vs number from the source text", () => {
    const p = schema(
      '{"a":1,"b":1.0,"c":1e3,"d":-0,"e":12345678901234567890,"f":[1,2.5]}',
    ).properties as Record<string, { type: unknown; items?: unknown }>;
    expect(p.a.type).toBe("integer");
    expect(p.b.type).toBe("number");
    expect(p.c.type).toBe("number");
    expect(p.d.type).toBe("integer");
    expect(p.e.type).toBe("integer");
    expect(p.f.items).toEqual({ type: "number" });
  });

  it("merges array items and only requires keys present in every item", () => {
    const s = schema(
      '[{"id":1,"a":"x"},{"id":2,"b":true},{"id":3,"a":"y","b":false}]',
    );
    expect(s.type).toBe("array");
    expect(s.items).toEqual({
      type: "object",
      properties: {
        id: { type: "integer" },
        a: { type: "string" },
        b: { type: "boolean" },
      },
      required: ["id"],
    });
  });

  it("adds null to the type when a value is null in some samples", () => {
    const s = schema('{"c":[{"x":null},{"x":"s"}],"n":null}');
    expect(s.properties).toEqual({
      c: {
        type: "array",
        items: {
          type: "object",
          properties: { x: { type: ["string", "null"] } },
          required: ["x"],
        },
      },
      n: { type: "null" },
    });
  });

  it("lists every type seen, in a fixed order, for mixed values", () => {
    const s = schema('[1, "a", {"k": 1}, [2], null, false, 2.5]');
    expect(s.items).toEqual({
      type: ["object", "array", "string", "number", "boolean", "null"],
      properties: { k: { type: "integer" } },
      required: ["k"],
      items: { type: "integer" },
    });
  });

  it("uses an empty items schema for arrays that are always empty", () => {
    const s = schema('{"tags":[],"nested":[[],[1]]}');
    expect(s.properties).toEqual({
      tags: { type: "array", items: {} },
      nested: {
        type: "array",
        items: { type: "array", items: { type: "integer" } },
      },
    });
  });

  it("leaves required out when asked", () => {
    const s = schema('{"a":1}', { required: "none" });
    expect(s).not.toHaveProperty("required");
  });

  it("sets additionalProperties false only on objects with keys", () => {
    const s = schema('{"a":{"b":1},"meta":{}}', { noAdditional: true });
    expect(s.additionalProperties).toBe(false);
    const p = s.properties as Record<string, Record<string, unknown>>;
    expect(p.a.additionalProperties).toBe(false);
    expect(p.meta).toEqual({ type: "object" });
  });

  it("keeps unusual keys, including __proto__, as plain properties", () => {
    const r = generateSchema(
      '{"__proto__":{"x":1},"日本":1,"a\\"b":"q","":0}',
      DEFAULT_SCHEMA_OPTIONS,
    );
    if (!r.ok) throw new Error(r.error);
    expect(r.schema).toContain('"__proto__": {');
    const s = JSON.parse(r.schema) as {
      properties: object;
      required: string[];
    };
    expect(Object.keys(s.properties)).toEqual(["__proto__", "日本", 'a"b', ""]);
    expect(s.required).toEqual(["__proto__", "日本", 'a"b', ""]);
  });

  it("collects up to three distinct examples only when asked", () => {
    const json = '{"n":[1,2,2,3,4],"s":"x","t":[true,false],"z":null}';
    expect(JSON.stringify(schema(json))).not.toContain("examples");
    const p = schema(json, { examples: true }).properties as Record<
      string,
      { examples?: unknown[]; items?: { examples?: unknown[] } }
    >;
    expect(p.n.items?.examples).toEqual([1, 2, 3]);
    expect(p.s.examples).toEqual(["x"]);
    expect(p.t.items?.examples).toEqual([true, false]);
    expect(p.z.examples).toBeUndefined();
  });

  it("skips numbers that overflow to Infinity as examples", () => {
    const s = schema('{"x":1e400}', { examples: true });
    expect(s.properties).toEqual({ x: { type: "number" } });
  });

  it("adds a format only when enabled and every string matches it", () => {
    const json =
      '{"when":["2026-11-04T10:20:30Z","2026-11-05T00:00:00.5+07:00"],"day":"2024-02-29","mixed":["2026-01-01","2026-01-01T00:00:00Z"],"empty":""}';
    expect(JSON.stringify(schema(json))).not.toContain("format");
    const p = schema(json, { formats: true }).properties as Record<
      string,
      { format?: string; items?: { format?: string } }
    >;
    expect(p.when.items?.format).toBe("date-time");
    expect(p.day.format).toBe("date");
    expect(p.mixed.items?.format).toBeUndefined();
    expect(p.empty.format).toBeUndefined();
  });

  it("does not emit the uuid format for draft-07", () => {
    const json = '"123e4567-e89b-12d3-a456-426614174000"';
    expect(schema(json, { formats: true }).format).toBe("uuid");
    expect(
      schema(json, { formats: true, draft: "draft-07" }),
    ).not.toHaveProperty("format");
  });

  it("handles deep nesting and whitespace", () => {
    const deep = "[".repeat(200) + "1" + "]".repeat(200);
    let s = schema(deep) as Record<string, unknown>;
    for (let n = 0; n < 200; n++) {
      expect(s.type).toBe("array");
      s = s.items as Record<string, unknown>;
    }
    expect(s).toEqual({ type: "integer" });
    expect(schema(' \n{ "a" : [ 1 , 2 ] }\t').properties).toEqual({
      a: { type: "array", items: { type: "integer" } },
    });
  });

  it("reports invalid JSON", () => {
    const r = generateSchema("{'a': 1}");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/^Invalid JSON/);
  });
});

describe("detectFormat", () => {
  it.each([
    ["2026-11-04T10:20:30Z", "date-time"],
    ["2026-11-04t10:20:30.123-05:30", "date-time"],
    ["2024-02-29", "date"],
    ["123E4567-E89B-12D3-A456-426614174000", "uuid"],
    ["ada.lovelace+news@mail.example.org", "email"],
    ["https://devpenh.com/tools/?q=a%20b#top", "uri"],
    ["http://localhost:3000/", "uri"],
  ])("detects %s as %s", (value, format) => {
    expect(detectFormat(value)).toBe(format);
  });

  it.each([
    "2023-02-29", // not a leap year
    "2026-13-01",
    "2026-11-04 10:20:30Z", // space separator
    "2026-11-04T10:20:30", // no offset
    "2026-11-04T24:00:00Z",
    "2026-11-04T23:59:60Z", // leap second, deliberately not detected
    "123e4567e89b12d3a456426614174000",
    "a@b", // single-label domain
    "a..b@example.com",
    ".a@example.com",
    "a b@example.com",
    "ftp://example.com/file",
    "https://exa mple.com",
    "https://example.com/%zz",
    "https://example.com/a#b#c",
    "mailto:a@example.com",
    "/relative/path",
    "1234",
    "",
  ])("does not guess a format for %j", (value) => {
    expect(detectFormat(value)).toBeNull();
  });
});

describe("deep nesting", () => {
  it("returns an error instead of throwing", () => {
    for (const depth of [2000, 4000, 8000, 20000]) {
      const text = "[".repeat(depth) + "]".repeat(depth);
      expect(() => generateSchema(text)).not.toThrow();
    }
  });
});
