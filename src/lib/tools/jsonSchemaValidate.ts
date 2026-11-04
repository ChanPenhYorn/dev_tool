// Validates a JSON document against a JSON Schema. Pure and local.
//
// Uses @cfworker/json-schema, which interprets the schema directly instead of
// compiling it to JavaScript with `new Function` like Ajv does, so it runs
// under the site's CSP (no 'unsafe-eval'). The validator does not check that
// the schema itself is well formed, so a light structural check runs first and
// reports problems such as `"type": "strin"` with their location.

import { Validator, type OutputUnit } from "@cfworker/json-schema";
import { parseJson } from "./json";

export type ValidatorDraft = "4" | "7" | "2019-09" | "2020-12";

export const DRAFT_LABEL: Record<ValidatorDraft, string> = {
  "4": "draft-04",
  "7": "draft-07",
  "2019-09": "draft 2019-09",
  "2020-12": "draft 2020-12",
};

export interface ValidationIssue {
  /** JSON Pointer to the failing value ("" is the whole document). */
  pointer: string;
  /** The same location as a JSONPath-style string, e.g. `$[0].email`. */
  path: string;
  /** The schema keyword that failed, e.g. "type" or "required". */
  keyword: string;
  message: string;
}

export type ValidateResult =
  | {
      ok: true;
      valid: boolean;
      draft: ValidatorDraft;
      /** True when the draft was read from "$schema", false when defaulted. */
      draftFromSchema: boolean;
      errors: ValidationIssue[];
      /** Number of issues before `maxErrors` was applied. */
      total: number;
    }
  | {
      ok: false;
      /** Which input is at fault. */
      source: "document" | "schema";
      message: string;
      line?: number;
      column?: number;
    };

export interface ValidateOptions {
  /** Most issues to return; `total` still counts all of them. */
  maxErrors?: number;
}

const DEFAULT_MAX_ERRORS = 100;

const TYPES = new Set([
  "array",
  "boolean",
  "integer",
  "null",
  "number",
  "object",
  "string",
]);

/** Picks the validator draft from "$schema"; 2020-12 when absent or unknown. */
export function detectDraft(schema: unknown): {
  draft: ValidatorDraft;
  fromSchema: boolean;
} {
  const uri =
    schema !== null && typeof schema === "object" && !Array.isArray(schema)
      ? (schema as Record<string, unknown>).$schema
      : undefined;
  if (typeof uri === "string") {
    if (uri.includes("draft-04")) return { draft: "4", fromSchema: true };
    // Draft-06 is close enough to draft-07 for validation; the library has no
    // separate draft-06 mode.
    if (uri.includes("draft-07") || uri.includes("draft-06"))
      return { draft: "7", fromSchema: true };
    if (uri.includes("2019-09")) return { draft: "2019-09", fromSchema: true };
    if (uri.includes("2020-12")) return { draft: "2020-12", fromSchema: true };
  }
  return { draft: "2020-12", fromSchema: false };
}

// ---- Schema structure check ----------------------------------------------

const SUBSCHEMA_KEYS = [
  "additionalProperties",
  "additionalItems",
  "unevaluatedProperties",
  "unevaluatedItems",
  "not",
  "if",
  "then",
  "else",
  "contains",
  "propertyNames",
];
const SCHEMA_MAP_KEYS = [
  "properties",
  "patternProperties",
  "$defs",
  "definitions",
  "dependentSchemas",
];
const SCHEMA_LIST_KEYS = ["prefixItems", "allOf", "anyOf", "oneOf"];

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function escapeSegment(s: string): string {
  return s.replace(/~/g, "~0").replace(/\//g, "~1");
}

function compiles(pattern: string): string | null {
  try {
    new RegExp(pattern, "u");
    return null;
  } catch (err) {
    return (err as Error).message;
  }
}

/** Returns a description of the first structural problem, or null. */
export function checkSchema(schema: unknown, at = ""): string | null {
  const where = at === "" ? "the schema root" : `"${at}"`;
  if (typeof schema === "boolean") return null;
  if (!isPlainObject(schema))
    return `A schema must be a JSON object or true/false, but ${where} is ${
      Array.isArray(schema)
        ? "an array"
        : schema === null
          ? "null"
          : typeof schema
    }.`;

  const t = schema.type;
  if (t !== undefined) {
    const list = Array.isArray(t) ? t : [t];
    if (list.length === 0) return `"type" at ${where} is an empty list.`;
    for (const v of list)
      if (typeof v !== "string" || !TYPES.has(v))
        return `"type" at ${where} contains ${JSON.stringify(v)}, which is not a JSON Schema type (use ${[...TYPES].join(", ")}).`;
  }
  const req = schema.required;
  if (
    req !== undefined &&
    !(Array.isArray(req) && req.every((k) => typeof k === "string"))
  )
    return `"required" at ${where} must be a list of property names.`;
  if (schema.enum !== undefined && !Array.isArray(schema.enum))
    return `"enum" at ${where} must be a list.`;
  if (schema.$ref !== undefined && typeof schema.$ref !== "string")
    return `"$ref" at ${where} must be a string.`;
  if (schema.pattern !== undefined) {
    if (typeof schema.pattern !== "string")
      return `"pattern" at ${where} must be a string.`;
    const bad = compiles(schema.pattern);
    if (bad)
      return `"pattern" at ${where} is not a valid regular expression: ${bad}`;
  }

  for (const key of SUBSCHEMA_KEYS) {
    if (schema[key] === undefined) continue;
    const r = checkSchema(schema[key], `${at}/${key}`);
    if (r) return r;
  }
  for (const key of SCHEMA_MAP_KEYS) {
    const map = schema[key];
    if (map === undefined) continue;
    if (!isPlainObject(map))
      return `"${key}" at ${where} must be an object of schemas.`;
    for (const [name, sub] of Object.entries(map)) {
      if (key === "patternProperties") {
        const bad = compiles(name);
        if (bad)
          return `The patternProperties key ${JSON.stringify(name)} at ${where} is not a valid regular expression: ${bad}`;
      }
      const r = checkSchema(sub, `${at}/${key}/${escapeSegment(name)}`);
      if (r) return r;
    }
  }
  for (const key of SCHEMA_LIST_KEYS) {
    const list = schema[key];
    if (list === undefined) continue;
    if (!Array.isArray(list) || (key !== "prefixItems" && list.length === 0))
      return `"${key}" at ${where} must be a non-empty list of schemas.`;
    for (let i = 0; i < list.length; i++) {
      const r = checkSchema(list[i], `${at}/${key}/${i}`);
      if (r) return r;
    }
  }
  if (schema.items !== undefined) {
    const items = schema.items;
    if (Array.isArray(items)) {
      for (let i = 0; i < items.length; i++) {
        const r = checkSchema(items[i], `${at}/items/${i}`);
        if (r) return r;
      }
    } else {
      const r = checkSchema(items, `${at}/items`);
      if (r) return r;
    }
  }
  return null;
}

// ---- Locations -------------------------------------------------------------

/** "#/0/a~1b" (the library's URI-fragment pointer) -> ["0", "a/b"]. */
function segments(location: string): string[] {
  const body = location.startsWith("#") ? location.slice(1) : location;
  if (body === "") return [];
  return body
    .slice(1)
    .split("/")
    .map((s) => {
      let decoded = s;
      try {
        decoded = decodeURIComponent(s);
      } catch {
        // Keep the raw segment if it is not valid percent-encoding.
      }
      return decoded.replace(/~1/g, "/").replace(/~0/g, "~");
    });
}

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

/** Builds `$.a[0]["b c"]`, using the document to tell indexes from keys. */
function toPath(segs: string[], doc: unknown): string {
  let out = "$";
  let cur: unknown = doc;
  for (const s of segs) {
    if (Array.isArray(cur) && /^(0|[1-9]\d*)$/.test(s)) {
      out += `[${s}]`;
      cur = cur[Number(s)];
    } else {
      out += IDENTIFIER.test(s) ? `.${s}` : `[${JSON.stringify(s)}]`;
      cur = isPlainObject(cur) ? cur[s] : undefined;
    }
  }
  return out;
}

function toPointer(segs: string[]): string {
  return segs.map((s) => "/" + escapeSegment(s)).join("");
}

// ---- Messages ----------------------------------------------------------------

const COMBINATORS = new Set(["anyOf", "oneOf", "not"]);
const CHILD_KEYWORDS = new Set([
  "additionalProperties",
  "unevaluatedProperties",
  "additionalItems",
  "unevaluatedItems",
  "items",
  "prefixItems",
  "properties",
  "patternProperties",
]);

function plainMessage(u: OutputUnit): string {
  const e = u.error;
  let m: RegExpMatchArray | null;
  switch (u.keyword) {
    case "type":
      m = e.match(/^Instance type "([^"]+)" is invalid\. Expected (.+)\.$/);
      if (m) return `Expected ${m[2].replace(/"/g, "")}, got ${m[1]}.`;
      break;
    case "required":
      m = e.match(/required property (".*")\.$/);
      if (m) return `Missing required property ${m[1]}.`;
      break;
    case "format":
      m = e.match(/format (".*")\.$/);
      if (m) return `Not a valid ${m[1]} string.`;
      break;
    case "false":
      return "The schema here is false, so no value is allowed.";
  }
  return e;
}

/**
 * The validator reports a chain of errors for each failure, e.g. "Items did
 * not match schema" > "Property "id" does not match schema" > "Expected
 * integer". Keep the most specific one, except under anyOf/oneOf/not, where
 * the branch errors are confusing and the combinator error is clearer.
 */
function simplify(units: OutputUnit[], doc: unknown): ValidationIssue[] {
  const seen = new Set<string>();
  const list = units.filter((u) => {
    const key = `${u.instanceLocation}\u0000${u.keywordLocation}\u0000${u.error}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const combinators = list.filter((u) => COMBINATORS.has(u.keyword));
  const underCombinator = (u: OutputUnit) =>
    combinators.some(
      (c) => c !== u && u.keywordLocation.startsWith(c.keywordLocation + "/"),
    );
  const kept = list.filter((u) => !underCombinator(u));

  const issues: ValidationIssue[] = [];
  for (const u of kept) {
    if (u.keyword === "false") {
      // A rejected extra key ("additionalProperties": false) is reported once
      // here, at the key itself, instead of on its parent object.
      const segs = segments(u.instanceLocation);
      const parent = toPointer(segs.slice(0, -1));
      // The library reports the parent keyword just before this error.
      let viaParent: OutputUnit | undefined;
      for (let i = kept.indexOf(u) - 1; i >= 0 && !viaParent; i--) {
        const p = kept[i];
        if (
          CHILD_KEYWORDS.has(p.keyword) &&
          toPointer(segments(p.instanceLocation)) === parent
        )
          viaParent = p;
      }
      const name = segs[segs.length - 1];
      issues.push({
        pointer: toPointer(segs),
        path: toPath(segs, doc),
        keyword: viaParent ? viaParent.keyword : "false",
        message:
          viaParent && name !== undefined
            ? `${JSON.stringify(name)} is not allowed here.`
            : plainMessage(u),
      });
      continue;
    }
    const hasChild = kept.some(
      (c) =>
        c !== u &&
        (c.keywordLocation.startsWith(u.keywordLocation + "/") ||
          // The library gives boolean-schema errors the instance location as
          // their keyword location, so link them through the instance.
          (c.keyword === "false" &&
            CHILD_KEYWORDS.has(u.keyword) &&
            c.instanceLocation.startsWith(u.instanceLocation + "/") &&
            segments(c.instanceLocation).length ===
              segments(u.instanceLocation).length + 1)),
    );
    if (hasChild && !COMBINATORS.has(u.keyword)) continue;
    const segs = segments(u.instanceLocation);
    issues.push({
      pointer: toPointer(segs),
      path: toPath(segs, doc),
      keyword: u.keyword,
      message: plainMessage(u),
    });
  }
  return issues;
}

// ---- Entry point -------------------------------------------------------------

export function validateJson(
  documentText: string,
  schemaText: string,
  options: ValidateOptions = {},
): ValidateResult {
  const max = options.maxErrors ?? DEFAULT_MAX_ERRORS;

  const schemaParsed = parseJson(schemaText);
  if (!schemaParsed.ok)
    return {
      ok: false,
      source: "schema",
      message: schemaParsed.error.message,
      line: schemaParsed.error.line,
      column: schemaParsed.error.column,
    };
  const docParsed = parseJson(documentText);
  if (!docParsed.ok)
    return {
      ok: false,
      source: "document",
      message: docParsed.error.message,
      line: docParsed.error.line,
      column: docParsed.error.column,
    };

  const schema = schemaParsed.value;
  const doc = docParsed.value;

  try {
    const problem = checkSchema(schema);
    if (problem) return { ok: false, source: "schema", message: problem };

    const { draft, fromSchema } = detectDraft(schema);
    const validator = new Validator(
      schema as Record<string, unknown> | boolean,
      draft,
      false,
    );
    const r = validator.validate(doc);
    const issues = r.valid ? [] : simplify(r.errors, doc);
    return {
      ok: true,
      valid: r.valid,
      draft,
      draftFromSchema: fromSchema,
      errors: issues.slice(0, max),
      total: issues.length,
    };
  } catch (err) {
    if (err instanceof RangeError)
      return {
        ok: false,
        source: "document",
        message:
          "The document or schema is nested too deeply to validate in the browser.",
      };
    const msg = (err as Error).message ?? String(err);
    const ref = msg.match(/^Unresolved \$ref "([^"]*)"/);
    if (ref)
      return {
        ok: false,
        source: "schema",
        message: `The schema refers to "${ref[1]}", which is not defined in it. Schemas are never downloaded, so every $ref must point inside the pasted schema.`,
      };
    return {
      ok: false,
      source: "schema",
      message: `Could not validate: ${msg}`,
    };
  }
}
