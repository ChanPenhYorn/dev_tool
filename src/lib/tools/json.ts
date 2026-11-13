// Pure JSON helpers used by the JSON Formatter and JSON Diff tools.
// Everything here runs in the browser; nothing is sent anywhere.

import { locateJsonError } from "./jsonLocate";

export type Indent = 2 | 4 | "tab";

export interface JsonParseError {
  message: string;
  /** 1-based line number, when the engine reports a position. */
  line?: number;
  /** 1-based column number, when the engine reports a position. */
  column?: number;
}

export type ParseResult =
  { ok: true; value: unknown } | { ok: false; error: JsonParseError };

/** Inputs above this size get a warning; formatting still runs. */
export const LARGE_INPUT_BYTES = 5 * 1024 * 1024;

export function parseJson(input: string): ParseResult {
  if (input.trim() === "") {
    return { ok: false, error: { message: "Input is empty." } };
  }
  try {
    return { ok: true, value: JSON.parse(input) };
  } catch (err) {
    return { ok: false, error: describeParseError(input, err) };
  }
}

/**
 * Turns a parse failure into a message with line/column. Our own scanner
 * gives consistent results across browsers; if it cannot pinpoint the
 * problem we fall back to the engine's message, which differs by engine:
 * V8 reports "at position N" / "(line L column C)", SpiderMonkey reports
 * "at line L column C", and JavaScriptCore often gives no position.
 */
export function describeParseError(
  input: string,
  err: unknown,
): JsonParseError {
  const located = locateJsonError(input);
  if (located) {
    return {
      message: located.message,
      ...offsetToLineColumn(input, located.offset),
    };
  }
  return describeEngineError(input, err);
}

export function describeEngineError(
  input: string,
  err: unknown,
): JsonParseError {
  const raw = err instanceof Error ? err.message : String(err);
  const message = raw.replace(/^JSON\.parse:\s*/, "");

  const lineCol = /line (\d+) column (\d+)/i.exec(raw);
  if (lineCol) {
    return {
      message,
      line: Number(lineCol[1]),
      column: Number(lineCol[2]),
    };
  }

  const pos = /position (\d+)/i.exec(raw);
  if (pos) {
    return { message, ...offsetToLineColumn(input, Number(pos[1])) };
  }

  if (/unexpected end/i.test(raw)) {
    return { message, ...offsetToLineColumn(input, input.length) };
  }

  return { message };
}

export function offsetToLineColumn(
  input: string,
  offset: number,
): { line: number; column: number } {
  const clamped = Math.max(0, Math.min(offset, input.length));
  let line = 1;
  let lastNewline = -1;
  for (let i = 0; i < clamped; i++) {
    if (input.charCodeAt(i) === 10) {
      line++;
      lastNewline = i;
    }
  }
  return { line, column: clamped - lastNewline };
}

export function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      // defineProperty so a "__proto__" key stays a key, as in JSON.parse.
      Object.defineProperty(sorted, key, {
        value: sortKeysDeep((value as Record<string, unknown>)[key]),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    return sorted;
  }
  return value;
}

export function formatJson(
  value: unknown,
  options: { indent?: Indent; sortKeys?: boolean } = {},
): string {
  const { indent = 2, sortKeys = false } = options;
  const data = sortKeys ? sortKeysDeep(value) : value;
  return JSON.stringify(data, null, indent === "tab" ? "\t" : indent);
}

export function minifyJson(value: unknown): string {
  return JSON.stringify(value);
}

/**
 * Reduces a JSON number literal to sign, significant digits and exponent, so
 * `1.0`, `1e0` and `10e-1` compare equal. Returns null for anything that is
 * not a plain decimal literal (for example "Infinity").
 */
function canonicalNumber(literal: string): string | null {
  const m = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(literal);
  if (!m) return null;
  const [, sign, int, frac = "", exp = "0"] = m;
  let digits = (int + frac).replace(/^0+/, "");
  if (!digits) return `${sign}0`;
  let e = Number(exp) - frac.length;
  const trimmed = digits.replace(/0+$/, "");
  e += digits.length - trimmed.length;
  digits = trimmed;
  return `${sign}${digits}e${e}`;
}

/**
 * How a number literal comes out after JSON.parse and JSON.stringify, for
 * warnings: "1e400" becomes "null", "-0" becomes "0".
 */
export function reformattedNumber(literal: string): string {
  return JSON.stringify(Number(literal));
}

/**
 * Finds number literals whose value JSON.parse cannot keep: integers beyond
 * Number.MAX_SAFE_INTEGER, digits beyond double precision, values that
 * overflow to Infinity (JSON.stringify writes null) or underflow to 0, and
 * -0. Formatting or comparing them would silently change the data. Only the
 * spelling-preserving changes (1.0 to 1, 1E2 to 100) are not reported.
 * Scans the raw text and skips strings.
 */
export function findLossyNumbers(input: string, limit = 5): string[] {
  const found: string[] = [];
  let i = 0;
  const n = input.length;
  while (i < n && found.length < limit) {
    const ch = input[i];
    if (ch === '"') {
      i++;
      while (i < n && input[i] !== '"') {
        i += input[i] === "\\" ? 2 : 1;
      }
      i++;
      continue;
    }
    if (ch === "-" || (ch >= "0" && ch <= "9")) {
      let j = i + 1;
      while (j < n && /[0-9.eE+-]/.test(input[j])) j++;
      const literal = input.slice(i, j);
      const before = canonicalNumber(literal);
      if (before !== null) {
        const after = canonicalNumber(reformattedNumber(literal));
        if (after !== before && !found.includes(literal)) found.push(literal);
      }
      i = j;
      continue;
    }
    i++;
  }
  return found;
}

/**
 * JSON.parse accepts nesting far deeper than the recursive formatters and
 * walkers can handle; they throw RangeError (call stack exceeded) instead.
 */
export const TOO_DEEP_MESSAGE =
  "This JSON is valid but nested too deeply (thousands of levels) for the browser to process. Nothing was changed.";

export function isTooDeep(err: unknown): boolean {
  return err instanceof RangeError;
}

export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export interface JsonStats {
  objects: number;
  arrays: number;
  keys: number;
  maxDepth: number;
}

export function jsonStats(value: unknown): JsonStats {
  const stats: JsonStats = { objects: 0, arrays: 0, keys: 0, maxDepth: 0 };
  const walk = (node: unknown, depth: number) => {
    if (depth > stats.maxDepth) stats.maxDepth = depth;
    if (Array.isArray(node)) {
      stats.arrays++;
      for (const item of node) walk(item, depth + 1);
    } else if (node !== null && typeof node === "object") {
      stats.objects++;
      for (const [, child] of Object.entries(node)) {
        stats.keys++;
        walk(child, depth + 1);
      }
    }
  };
  walk(value, 0);
  return stats;
}
