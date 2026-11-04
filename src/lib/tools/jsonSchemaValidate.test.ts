import { describe, expect, it } from "vitest";
import { generateSchema, DEFAULT_SCHEMA_OPTIONS } from "./jsonSchema";
import { checkSchema, detectDraft, validateJson } from "./jsonSchemaValidate";

const S2020 = "https://json-schema.org/draft/2020-12/schema";
const S07 = "http://json-schema.org/draft-07/schema#";

const user = (schemaUri: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    $schema: schemaUri,
    type: "object",
    properties: {
      id: { type: "integer" },
      email: { type: ["string", "null"], format: "email" },
      tags: { type: "array", items: { type: "string" } },
    },
    required: ["id"],
    ...extra,
  });

function ok(r: ReturnType<typeof validateJson>) {
  if (!r.ok) throw new Error(`expected ok, got ${r.source}: ${r.message}`);
  return r;
}

describe("validateJson", () => {
  it("accepts a valid document", () => {
    const r = ok(
      validateJson('{"id": 1, "email": null, "tags": []}', user(S2020)),
    );
    expect(r.valid).toBe(true);
    expect(r.errors).toEqual([]);
    expect(r.draft).toBe("2020-12");
    expect(r.draftFromSchema).toBe(true);
  });

  it("reports a wrong type at the value's location", () => {
    const r = ok(validateJson('{"id": "7", "tags": ["a", 2]}', user(S2020)));
    expect(r.valid).toBe(false);
    expect(r.errors).toEqual([
      {
        pointer: "/id",
        path: "$.id",
        keyword: "type",
        message: "Expected integer, got string.",
      },
      {
        pointer: "/tags/1",
        path: "$.tags[1]",
        keyword: "type",
        message: "Expected string, got number.",
      },
    ]);
  });

  it("reports a missing required key on its object", () => {
    const r = ok(validateJson('{"email": null}', user(S2020)));
    expect(r.errors).toEqual([
      {
        pointer: "",
        path: "$",
        keyword: "required",
        message: 'Missing required property "id".',
      },
    ]);
  });

  it("reports each extra key once when additionalProperties is false", () => {
    const schema = user(S2020, { additionalProperties: false });
    const r = ok(validateJson('{"id": 1, "extra": 1, "a b": 2}', schema));
    expect(r.errors).toEqual([
      {
        pointer: "/extra",
        path: "$.extra",
        keyword: "additionalProperties",
        message: '"extra" is not allowed here.',
      },
      {
        pointer: "/a b",
        path: '$["a b"]',
        keyword: "additionalProperties",
        message: '"a b" is not allowed here.',
      },
    ]);
  });

  it("checks known formats (the validator asserts format)", () => {
    const r = ok(
      validateJson('{"id": 1, "email": "not-an-email"}', user(S2020)),
    );
    expect(r.errors).toEqual([
      {
        pointer: "/email",
        path: "$.email",
        keyword: "format",
        message: 'Not a valid "email" string.',
      },
    ]);
    // Unknown formats are ignored rather than failing.
    const unknown = JSON.stringify({ type: "string", format: "made-up" });
    expect(ok(validateJson('"x"', unknown)).valid).toBe(true);
  });

  it("validates draft-07 schemas with tuple items", () => {
    const schema = JSON.stringify({
      $schema: S07,
      type: "array",
      items: [{ type: "string" }, { type: "integer" }],
      additionalItems: false,
    });
    const r = ok(validateJson('["a", 1]', schema));
    expect(r.valid).toBe(true);
    expect(r.draft).toBe("7");
    const bad = ok(validateJson('["a", "b", 3]', schema));
    expect(bad.errors.map((e) => e.path)).toEqual(["$[1]", "$[2]"]);
  });

  it("validates 2020-12 prefixItems and $defs references", () => {
    const schema = JSON.stringify({
      $schema: S2020,
      $defs: { pos: { type: "integer", minimum: 1 } },
      type: "array",
      prefixItems: [{ type: "string" }, { $ref: "#/$defs/pos" }],
      items: false,
    });
    expect(ok(validateJson('["a", 2]', schema)).valid).toBe(true);
    const bad = ok(validateJson('["a", 0, true]', schema));
    expect(bad.errors.map((e) => [e.path, e.keyword])).toEqual([
      ["$[1]", "minimum"],
      ["$[2]", "items"],
    ]);
  });

  it("keeps anyOf as one error instead of every branch", () => {
    const schema = JSON.stringify({
      anyOf: [{ type: "string" }, { type: "integer" }],
    });
    const r = ok(validateJson("true", schema));
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0].keyword).toBe("anyOf");
  });

  it("defaults to 2020-12 when $schema is missing", () => {
    const r = ok(validateJson("1", '{"type": "integer"}'));
    expect(r).toMatchObject({
      valid: true,
      draft: "2020-12",
      draftFromSchema: false,
    });
  });

  it("tells array indexes from numeric object keys", () => {
    const schema = JSON.stringify({
      type: "object",
      additionalProperties: { type: "array", items: { type: "integer" } },
    });
    const r = ok(validateJson('{"0": [1, "x"]}', schema));
    expect(r.errors[0].path).toBe('$["0"][1]');
    expect(r.errors[0].pointer).toBe("/0/1");
  });

  it("escapes / and ~ in keys in the pointer", () => {
    const schema = JSON.stringify({
      properties: { "a/b": { type: "string" }, "c~d": { type: "string" } },
    });
    const r = ok(validateJson('{"a/b": 1, "c~d": 2}', schema));
    expect(r.errors.map((e) => e.pointer)).toEqual(["/a~1b", "/c~0d"]);
  });

  it("limits the returned issues but counts all of them", () => {
    const doc = JSON.stringify(Array.from({ length: 30 }, () => "x"));
    const schema = '{"type": "array", "items": {"type": "integer"}}';
    const r = ok(validateJson(doc, schema, { maxErrors: 5 }));
    expect(r.errors).toHaveLength(5);
    expect(r.total).toBe(30);
  });

  it("accepts every document against the schema generated from it", () => {
    const sample = `[{"id": 1, "email": "ada@example.com", "at": "2026-11-04T09:30:00Z",
      "price": 1.0, "u": "https://example.com/x", "tags": [], "m": null},
      {"id": 2, "email": null, "at": "2026-11-03T18:05:12Z", "price": 4.5,
      "u": "https://example.com/y", "tags": ["a"], "m": {"k": [1, "two"]}}]`;
    for (const draft of ["2020-12", "draft-07"] as const) {
      const g = generateSchema(sample, {
        ...DEFAULT_SCHEMA_OPTIONS,
        draft,
        formats: true,
        noAdditional: true,
        examples: true,
      });
      if (!g.ok) throw new Error(g.error);
      const r = ok(validateJson(sample, g.schema));
      expect(r.valid).toBe(true);
      expect(r.draft).toBe(draft === "draft-07" ? "7" : "2020-12");
    }
  });
});

describe("validateJson input errors", () => {
  it("reports invalid JSON in either input with a position", () => {
    const doc = validateJson('{"id": }', '{"type": "object"}');
    expect(doc).toMatchObject({ ok: false, source: "document", line: 1 });
    const schema = validateJson("{}", '{"type": "object",}');
    expect(schema).toMatchObject({ ok: false, source: "schema", line: 1 });
    expect(validateJson("", "{}")).toMatchObject({
      ok: false,
      source: "document",
    });
  });

  it("rejects malformed schemas without throwing", () => {
    const cases: [string, RegExp][] = [
      ["[]", /must be a JSON object or true\/false/],
      ["42", /must be a JSON object/],
      ['{"type": "strin"}', /"type" at the schema root contains "strin"/],
      ['{"properties": {"a": {"type": ["string", 5]}}}', /"\/properties\/a"/],
      ['{"required": "id"}', /"required" .* list of property names/],
      ['{"pattern": "("}', /not a valid regular expression/],
      ['{"patternProperties": {"[": {}}}', /patternProperties key "\["/],
      ['{"anyOf": []}', /non-empty list/],
      ['{"items": [{"type": 1}]}', /"\/items\/0"/],
      ['{"$ref": "https://example.com/other.json"}', /never downloaded/],
      ['{"$ref": "#/$defs/missing"}', /not defined in it/],
    ];
    for (const [schema, message] of cases) {
      const r = validateJson("{}", schema);
      expect(r.ok, schema).toBe(false);
      if (!r.ok) {
        expect(r.source, schema).toBe("schema");
        expect(r.message, schema).toMatch(message);
      }
    }
  });

  it("accepts boolean schemas", () => {
    expect(ok(validateJson("{}", "true")).valid).toBe(true);
    const r = ok(validateJson("{}", "false"));
    expect(r.valid).toBe(false);
    expect(r.errors[0].path).toBe("$");
  });

  it("handles very deep documents without throwing", () => {
    const depth = 50_000;
    const doc = "[".repeat(depth) + "]".repeat(depth);
    const schema =
      '{"$defs": {"a": {"type": "array", "items": {"$ref": "#/$defs/a"}}}, "$ref": "#/$defs/a"}';
    const r = validateJson(doc, schema);
    // Either outcome is fine as long as it is a result, not an exception.
    if (r.ok) expect(r.valid).toBe(true);
    else expect(r.message).toMatch(/nested too deeply/);
    // A shallow-enough document still validates.
    const shallow = "[".repeat(200) + "]".repeat(200);
    expect(ok(validateJson(shallow, schema)).valid).toBe(true);
  });

  it("handles a very deep schema without throwing", () => {
    const depth = 50_000;
    const schema = '{"not":'.repeat(depth) + "{}" + "}".repeat(depth);
    expect(() => validateJson("1", schema)).not.toThrow();
  });
});

describe("detectDraft and checkSchema", () => {
  it("maps $schema URIs to validator drafts", () => {
    expect(
      detectDraft({ $schema: "http://json-schema.org/draft-04/schema#" }),
    ).toEqual({ draft: "4", fromSchema: true });
    expect(
      detectDraft({ $schema: "http://json-schema.org/draft-06/schema#" }).draft,
    ).toBe("7");
    expect(
      detectDraft({ $schema: "https://json-schema.org/draft/2019-09/schema" })
        .draft,
    ).toBe("2019-09");
    expect(detectDraft({ $schema: "https://example.com/custom" })).toEqual({
      draft: "2020-12",
      fromSchema: false,
    });
    expect(detectDraft(true)).toEqual({ draft: "2020-12", fromSchema: false });
  });

  it("passes the schemas the generator emits", () => {
    const g = generateSchema('{"a": [{"b": 1}], "c": null}');
    if (!g.ok) throw new Error(g.error);
    expect(checkSchema(JSON.parse(g.schema))).toBeNull();
  });
});
