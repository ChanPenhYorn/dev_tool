// Structural JSON diff. By default arrays are compared index by index, which
// matches how most APIs treat ordered lists; reordering shows up as changes.
// Options can ignore array order, match array items by a key, or skip keys.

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

export type ArrayMode = "index" | "unordered" | "key";

export interface DiffOptions {
  /**
   * index: compare position by position (default).
   * unordered: treat arrays as multisets; only unmatched items are reported.
   * key: match object items by `arrayKey` (e.g. "id"), then compare them;
   * items without that key are matched as in unordered mode.
   */
  arrayMode?: ArrayMode;
  arrayKey?: string;
  /** Object keys skipped at any depth, e.g. ["updatedAt", "requestId"]. */
  ignoreKeys?: readonly string[];
}

interface Ctx {
  arrayMode: ArrayMode;
  arrayKey: string;
  ignore: ReadonlySet<string>;
}

export function diffJson(
  left: unknown,
  right: unknown,
  options: DiffOptions = {},
): DiffEntry[] {
  const ctx: Ctx = {
    arrayMode: options.arrayMode ?? "index",
    arrayKey: options.arrayKey ?? "",
    ignore: new Set(options.ignoreKeys ?? []),
  };
  if (ctx.arrayMode === "key" && ctx.arrayKey === "")
    ctx.arrayMode = "unordered";
  const out: DiffEntry[] = [];
  walk(left, right, "$", out, ctx);
  return out;
}

/** Splits a comma- or newline-separated list of key names. */
export function parseKeyList(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((k) => k.trim())
    .filter((k) => k !== "");
}

function walk(
  a: unknown,
  b: unknown,
  path: string,
  out: DiffEntry[],
  ctx: Ctx,
) {
  const ta = jsonType(a);
  const tb = jsonType(b);

  if (ta !== tb) {
    out.push({ kind: "type-changed", path, left: a, right: b });
    return;
  }

  if (ta === "array") {
    const xs = a as unknown[];
    const ys = b as unknown[];
    if (ctx.arrayMode === "index") walkByIndex(xs, ys, path, out, ctx);
    else if (ctx.arrayMode === "key") walkByKey(xs, ys, path, out, ctx);
    else
      walkUnordered(
        xs.map((_, i) => i),
        ys.map((_, i) => i),
        xs,
        ys,
        path,
        out,
        ctx,
      );
    return;
  }

  if (ta === "object") {
    const x = a as Record<string, unknown>;
    const y = b as Record<string, unknown>;
    for (const key of Object.keys(x)) {
      if (ctx.ignore.has(key)) continue;
      const p = childPath(path, key);
      if (Object.hasOwn(y, key)) walk(x[key], y[key], p, out, ctx);
      else out.push({ kind: "removed", path: p, left: x[key] });
    }
    for (const key of Object.keys(y)) {
      if (ctx.ignore.has(key)) continue;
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

function walkByIndex(
  xs: unknown[],
  ys: unknown[],
  path: string,
  out: DiffEntry[],
  ctx: Ctx,
) {
  const shared = Math.min(xs.length, ys.length);
  for (let i = 0; i < shared; i++)
    walk(xs[i], ys[i], childPath(path, i), out, ctx);
  for (let i = shared; i < xs.length; i++) {
    out.push({ kind: "removed", path: childPath(path, i), left: xs[i] });
  }
  for (let i = shared; i < ys.length; i++) {
    out.push({ kind: "added", path: childPath(path, i), right: ys[i] });
  }
}

/**
 * Pairs items that are equal (under the same options) regardless of position.
 * Unpaired items are reported as removed or added at their original index.
 */
function walkUnordered(
  left: number[],
  right: number[],
  xs: unknown[],
  ys: unknown[],
  path: string,
  out: DiffEntry[],
  ctx: Ctx,
) {
  const pending = new Map<string, number[]>();
  for (const j of right) {
    const c = canonical(ys[j], ctx);
    const list = pending.get(c);
    if (list) list.push(j);
    else pending.set(c, [j]);
  }
  const matched = new Set<number>();
  // A read position per bucket instead of Array.shift(), which is O(n) and
  // made many repeated items quadratic.
  const next = new Map<string, number>();
  for (const i of left) {
    const c = canonical(xs[i], ctx);
    const list = pending.get(c);
    const at = next.get(c) ?? 0;
    const j = list && at < list.length ? list[at] : undefined;
    if (j !== undefined) next.set(c, at + 1);
    if (j === undefined) {
      out.push({ kind: "removed", path: childPath(path, i), left: xs[i] });
    } else {
      matched.add(j);
    }
  }
  for (const j of right) {
    if (!matched.has(j)) {
      out.push({ kind: "added", path: childPath(path, j), right: ys[j] });
    }
  }
}

function walkByKey(
  xs: unknown[],
  ys: unknown[],
  path: string,
  out: DiffEntry[],
  ctx: Ctx,
) {
  const key = ctx.arrayKey;
  const byKey = new Map<string, number>();
  const rightRest: number[] = [];
  ys.forEach((y, j) => {
    const id = itemKey(y, key);
    if (id === undefined || byKey.has(id)) rightRest.push(j);
    else byKey.set(id, j);
  });
  const leftRest: number[] = [];
  const seen = new Set<string>();
  xs.forEach((x, i) => {
    const id = itemKey(x, key);
    if (id === undefined || seen.has(id)) {
      leftRest.push(i);
      return;
    }
    seen.add(id);
    const j = byKey.get(id);
    const p = `${path}[?(@${childPath("", key)}==${id})]`;
    if (j === undefined) out.push({ kind: "removed", path: p, left: x });
    else {
      byKey.delete(id);
      walk(x, ys[j], p, out, ctx);
    }
  });
  for (const [id, j] of byKey) {
    const p = `${path}[?(@${childPath("", key)}==${id})]`;
    out.push({ kind: "added", path: p, right: ys[j] });
  }
  if (leftRest.length > 0 || rightRest.length > 0)
    walkUnordered(leftRest, rightRest, xs, ys, path, out, ctx);
}

/** The match key of an array item as JSON text, if it has a primitive one. */
function itemKey(item: unknown, key: string): string | undefined {
  if (jsonType(item) !== "object") return undefined;
  const obj = item as Record<string, unknown>;
  if (!Object.hasOwn(obj, key)) return undefined;
  const t = jsonType(obj[key]);
  return t === "string" || t === "number" || t === "boolean"
    ? JSON.stringify(obj[key])
    : undefined;
}

/**
 * Text that is identical for values the diff would treat as equal: object
 * keys sorted and ignored keys dropped. Arrays keep their order in index
 * mode, otherwise their items are sorted.
 */
function canonical(value: unknown, ctx: Ctx): string {
  const t = jsonType(value);
  if (t === "array") {
    const items = (value as unknown[]).map((v) => canonical(v, ctx));
    if (ctx.arrayMode !== "index") items.sort();
    return `[${items.join(",")}]`;
  }
  if (t === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj)
      .filter((k) => !ctx.ignore.has(k))
      .sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(obj[k], ctx)}`).join(",")}}`;
  }
  return JSON.stringify(value);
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
