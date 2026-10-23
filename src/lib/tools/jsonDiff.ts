// Structural JSON diff. Arrays are compared index by index, which matches
// how most APIs treat ordered lists; reordering shows up as changes.

export type DiffKind = "added" | "removed" | "changed" | "type-changed";

export interface DiffEntry {
  kind: DiffKind;
  /** JSONPath-style location, e.g. $.user.roles[0] or $["first name"]. */
  path: string;
  left?: unknown;
  right?: unknown;
}

export type JsonType =
  "null" | "array" | "object" | "string" | "number" | "boolean";

export function jsonType(value: unknown): JsonType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value as JsonType;
}

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

export function childPath(parent: string, key: string | number): string {
  if (typeof key === "number") return `${parent}[${key}]`;
  return IDENTIFIER.test(key)
    ? `${parent}.${key}`
    : `${parent}[${JSON.stringify(key)}]`;
}

export function diffJson(left: unknown, right: unknown): DiffEntry[] {
  const out: DiffEntry[] = [];
  walk(left, right, "$", out);
  return out;
}

function walk(a: unknown, b: unknown, path: string, out: DiffEntry[]) {
  const ta = jsonType(a);
  const tb = jsonType(b);

  if (ta !== tb) {
    out.push({ kind: "type-changed", path, left: a, right: b });
    return;
  }

  if (ta === "array") {
    const xs = a as unknown[];
    const ys = b as unknown[];
    const shared = Math.min(xs.length, ys.length);
    for (let i = 0; i < shared; i++)
      walk(xs[i], ys[i], childPath(path, i), out);
    for (let i = shared; i < xs.length; i++) {
      out.push({ kind: "removed", path: childPath(path, i), left: xs[i] });
    }
    for (let i = shared; i < ys.length; i++) {
      out.push({ kind: "added", path: childPath(path, i), right: ys[i] });
    }
    return;
  }

  if (ta === "object") {
    const x = a as Record<string, unknown>;
    const y = b as Record<string, unknown>;
    for (const key of Object.keys(x)) {
      const p = childPath(path, key);
      if (Object.hasOwn(y, key)) walk(x[key], y[key], p, out);
      else out.push({ kind: "removed", path: p, left: x[key] });
    }
    for (const key of Object.keys(y)) {
      if (!Object.hasOwn(x, key)) {
        out.push({ kind: "added", path: childPath(path, key), right: y[key] });
      }
    }
    return;
  }

  // === treats -0 and 0 as equal (JSON.stringify prints both as 0).
  if (a !== b) {
    out.push({ kind: "changed", path, left: a, right: b });
  }
}

export function summarize(entries: DiffEntry[]): Record<DiffKind, number> {
  const counts: Record<DiffKind, number> = {
    added: 0,
    removed: 0,
    changed: 0,
    "type-changed": 0,
  };
  for (const e of entries) counts[e.kind]++;
  return counts;
}

/** Compact single-line preview of a JSON value for the diff table. */
export function preview(value: unknown, max = 120): string {
  if (value === undefined) return "";
  const text = JSON.stringify(value);
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}
