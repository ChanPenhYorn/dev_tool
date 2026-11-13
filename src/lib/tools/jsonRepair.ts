// Best-effort repair of almost-JSON text, entirely local and deterministic.
// Two strategies:
//  - Dart/Flutter Map.toString() output such as `{id: 7, name: Ada}`, where
//    neither keys nor values are quoted. Handled by our own parser.
//  - JavaScript/Python-style input (single quotes, unquoted keys, trailing
//    commas, comments, True/None, ...). Handled by the jsonrepair library.
// Results are suggestions: the caller shows them for review, never silently.

import { jsonrepair } from "jsonrepair";

export type RepairMethod = "dart-map" | "jsonrepair";

export type RepairResult =
  | { ok: true; output: string; methods: RepairMethod[]; notes: string[] }
  | { ok: false; error: string };

export function repairJson(input: string): RepairResult {
  const text = input.trim();
  if (text === "") return { ok: false, error: "Nothing to repair." };
  // Dart prints an object without toString() as "Instance of 'User'". The
  // field values are not in the text, so any "repair" would invent data.
  if (/Instance of '[^']*'/.test(text)) {
    return {
      ok: false,
      error:
        "The text contains \"Instance of '…'\", which is how Dart prints an object that has no toString(). Its fields are not in the log, so they cannot be recovered. Print jsonEncode(value) instead; jsonEncode calls the object's toJson() method.",
    };
  }

  const segments = splitSegments(text);
  if (segments.length === 0) {
    return single(repairChunk(text), []);
  }

  const notes: string[] = [];
  const labels = segments.map((s) => s.label).filter((l) => l !== "");
  if (segments.length === 1) {
    if (labels.length > 0)
      notes.push(`Removed the text "${labels[0]}" before the JSON value.`);
    if (segments[0].trailing)
      notes.push(
        `Removed the text "${segments[0].trailing}" after the JSON value.`,
      );
    return single(repairChunk(segments[0].body), notes);
  }

  const parts: string[] = [];
  const methods = new Set<RepairMethod>();
  for (const [i, seg] of segments.entries()) {
    const r = repairChunk(seg.body);
    if (!r.ok)
      return {
        ok: false,
        error: `Value ${i + 1}${seg.label ? ` ("${seg.label}")` : ""}: ${r.error}`,
      };
    parts.push(r.output);
    r.methods.forEach((m) => methods.add(m));
    notes.push(...r.notes);
  }
  notes.unshift(
    `The input contained ${segments.length} separate values${
      labels.length ? ` (${labels.map((l) => `"${l}"`).join(", ")})` : ""
    }; they were wrapped in an array in their original order.`,
  );
  return {
    ok: true,
    output: `[\n${parts.map((p) => indent(p)).join(",\n")}\n]`,
    methods: [...methods],
    notes: dedupe(notes),
  };
}

function single(r: RepairResult, extra: string[]): RepairResult {
  if (!r.ok) return r;
  return { ...r, notes: dedupe([...extra, ...r.notes]) };
}

function repairChunk(chunk: string): RepairResult {
  // Dart's Map/List toString never quotes strings, so a chunk without any
  // quote characters is treated as Dart output first.
  if (!/["']/.test(chunk) && /^[{[]/.test(chunk)) {
    const dart = parseDart(chunk);
    if (dart.ok) return dart;
  }
  try {
    const output = jsonrepair(chunk);
    const value: unknown = JSON.parse(output);
    if (typeof value === "string" && !/^["']/.test(chunk)) {
      return {
        ok: false,
        error:
          "This does not look like JSON, a JavaScript object or a Dart map.",
      };
    }
    return {
      ok: true,
      output,
      methods: ["jsonrepair"],
      notes: [
        "Repaired JavaScript/Python-style syntax (quotes, commas, comments, literals). Missing values may have been filled with null and unclosed brackets closed, so review the result.",
      ],
    };
  } catch (err) {
    // A quoted key ("a": ...) means the text was meant as JSON. The Dart
    // parser would keep the quotes inside keys and values ({"\"a\"": "+1"}),
    // which silently changes the data, so report the error instead.
    if (/^[{[]/.test(chunk) && !/"[^"\n]*"\s*:/.test(chunk)) {
      const dart = parseDart(chunk);
      if (dart.ok) return dart;
    }
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      error: `Could not repair this input automatically (${message}).`,
    };
  }
}

/* ------------------------------------------------------------------ */
/* Top-level segmentation: finds `{...}` / `[...]` blocks and the text   */
/* around them, e.g. `Headers: {...}` from a log line.                   */
/* ------------------------------------------------------------------ */

interface Segment {
  label: string;
  body: string;
  trailing: string;
}

export function splitSegments(text: string): Segment[] {
  const segments: Segment[] = [];
  let depth = 0;
  let start = -1;
  let gapStart = 0;
  // The quote character of the string being skipped, or "" outside one.
  let quote = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"') {
      quote = ch;
    } else if (ch === "'" && depth > 0 && startsValue(text, i)) {
      // A single-quoted JavaScript-style string. Apostrophes inside unquoted
      // Dart values (O'Brien) do not follow a delimiter, so they are skipped.
      quote = ch;
    } else if (ch === "{" || ch === "[") {
      if (depth === 0) start = i;
      depth++;
    } else if ((ch === "}" || ch === "]") && depth > 0) {
      depth--;
      if (depth === 0) {
        segments.push({
          label: cleanLabel(text.slice(gapStart, start)),
          body: text.slice(start, i + 1),
          trailing: "",
        });
        gapStart = i + 1;
      }
    }
  }
  if (depth !== 0) return []; // unbalanced: let jsonrepair try the whole text
  const rest = text.slice(gapStart).trim();
  if (segments.length > 0 && rest)
    segments[segments.length - 1].trailing = rest;
  return segments;
}

/** Whether position i follows `{`, `[`, `,` or `:`, ignoring whitespace. */
function startsValue(text: string, i: number): boolean {
  let j = i - 1;
  while (j >= 0 && /\s/.test(text[j])) j--;
  return j >= 0 && "{[,:".includes(text[j]);
}

function cleanLabel(s: string): string {
  return s
    .trim()
    .replace(/[:=]\s*$/, "")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Dart Map/List toString parser                                         */
/* ------------------------------------------------------------------ */

type Node =
  | { t: "raw"; v: string } // already-valid JSON scalar text
  | { t: "obj"; e: [string, Node][] }
  | { t: "arr"; e: Node[] };

class DartError extends Error {}

/** `, key: ` — the only comma that ends an unquoted map value. */
const NEXT_KEY = /^,\s*[^\s,{}[\]:][^,{}[\]:]*:\s/;
const NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/;

export function parseDart(text: string): RepairResult {
  let i = 0;
  const notes = new Set<string>();

  const ws = () => {
    while (i < text.length && /\s/.test(text[i])) i++;
  };

  const scalar = (raw: string): Node => {
    const v = raw.trim();
    if (v === "null" || v === "true" || v === "false") return { t: "raw", v };
    if (NUMBER.test(v)) {
      notes.add(
        "Unquoted values that look like numbers, true, false or null were converted to those types; check any that were meant to be text (for example IDs or phone numbers).",
      );
      return { t: "raw", v };
    }
    return { t: "raw", v: JSON.stringify(v) };
  };

  const value = (inList: boolean): Node => {
    ws();
    if (text[i] === "{") return map();
    if (text[i] === "[") return list();
    const startPos = i;
    while (i < text.length) {
      const ch = text[i];
      if (
        inList
          ? ch === "," || ch === "]"
          : ch === "}" || (ch === "," && NEXT_KEY.test(text.slice(i)))
      )
        break;
      if (!inList && ch === ",")
        notes.add(
          "Some values contain commas; check that they were split correctly.",
        );
      i++;
    }
    return scalar(text.slice(startPos, i));
  };

  const map = (): Node => {
    i++; // {
    const e: [string, Node][] = [];
    ws();
    if (text[i] === "}") {
      i++;
      return { t: "obj", e };
    }
    for (;;) {
      ws();
      const keyStart = i;
      while (
        i < text.length &&
        !(text[i] === ":" && /\s|$/.test(text[i + 1] ?? ""))
      ) {
        if (text[i] === "}" || text[i] === "{")
          throw new DartError("Expected `key: value`.");
        i++;
      }
      if (i >= text.length) throw new DartError("Missing `:` after a key.");
      const key = text.slice(keyStart, i).trim();
      if (key === "") throw new DartError("Empty key.");
      i++; // :
      e.push([key, value(false)]);
      ws();
      if (text[i] === ",") {
        i++;
        continue;
      }
      if (text[i] === "}") {
        i++;
        return { t: "obj", e };
      }
      throw new DartError("Expected `,` or `}`.");
    }
  };

  const list = (): Node => {
    i++; // [
    const e: Node[] = [];
    ws();
    if (text[i] === "]") {
      i++;
      return { t: "arr", e };
    }
    for (;;) {
      e.push(value(true));
      ws();
      if (text[i] === ",") {
        i++;
        continue;
      }
      if (text[i] === "]") {
        i++;
        return { t: "arr", e };
      }
      throw new DartError("Expected `,` or `]`.");
    }
  };

  try {
    ws();
    if (text[i] !== "{" && text[i] !== "[")
      throw new DartError("Not a map or list.");
    const root = value(false);
    ws();
    if (i < text.length)
      throw new DartError("Unexpected text after the value.");
    const keys = new Set<string>();
    collectDuplicateKeys(root, keys);
    if (keys.size)
      notes.add(
        `Duplicate keys found (${[...keys].join(", ")}); JSON parsers keep only the last value.`,
      );
    return {
      ok: true,
      output: serialize(root),
      methods: ["dart-map"],
      notes: [
        "Read as Dart/Flutter Map.toString() output: quotes were added around keys and text values.",
        ...notes,
      ],
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function collectDuplicateKeys(n: Node, out: Set<string>) {
  if (n.t === "obj") {
    const seen = new Set<string>();
    for (const [k, v] of n.e) {
      if (seen.has(k)) out.add(k);
      seen.add(k);
      collectDuplicateKeys(v, out);
    }
  } else if (n.t === "arr") {
    n.e.forEach((v) => collectDuplicateKeys(v, out));
  }
}

/** Serializes with 2-space indentation, keeping number literals verbatim. */
function serialize(n: Node, depth = 0): string {
  const pad = "  ".repeat(depth + 1);
  const end = "  ".repeat(depth);
  if (n.t === "raw") return n.v;
  if (n.t === "arr") {
    if (n.e.length === 0) return "[]";
    return `[\n${n.e.map((v) => pad + serialize(v, depth + 1)).join(",\n")}\n${end}]`;
  }
  if (n.e.length === 0) return "{}";
  return `{\n${n.e.map(([k, v]) => `${pad}${JSON.stringify(k)}: ${serialize(v, depth + 1)}`).join(",\n")}\n${end}}`;
}

function indent(s: string): string {
  return s
    .split("\n")
    .map((l) => `  ${l}`)
    .join("\n");
}

function dedupe(xs: string[]): string[] {
  return [...new Set(xs)];
}
