// Structural JSON diff. By default arrays are compared index by index, which
// matches how most APIs treat ordered lists; reordering shows up as changes.
// Options can pair array items regardless of order, or by an ID field, and
// skip keys such as timestamps.

export type DiffKind = "added" | "removed" | "changed" | "type-changed";

export interface DiffEntry {
  kind: DiffKind;
  /** JSONPath-style location, e.g. $.user.roles[0] or $["first name"]. */
  path: string;
  left?: unknown;
  right?: unknown;
}

/** How array items are paired before they are compared. */
export type ArrayMode = "index" | "unordered" | "key";

export interface DiffOptions {
  /**
   * "index" compares items at the same position. "unordered" treats arrays as
   * multisets: equal items match wherever they are, and the rest are reported
   * as removed or added. "key" pairs object items by the value of `matchKey`.
   */
  arrays?: ArrayMode;
  /** Object key that pairs array items in "key" mode. Defaults to "id". */
  matchKey?: string;
  /** Object keys skipped at every depth, such as timestamps or request IDs. */
  ignoreKeys?: readonly string[];
}

interface Context {
  arrays: ArrayMode;
  matchKey: string;
  ignore: Set<string>;
  out: DiffEntry[];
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

export function diffJson(
  left: unknown,
  right: unknown,
  options: DiffOptions = {},
): DiffEntry[] {
  const ctx: Context = {
    arrays: options.arrays ?? "index",
    matchKey: options.matchKey ?? "id",
    ignore: new Set(options.ignoreKeys),
    out: [],
  };
  walk(left, right, "$", ctx);
  return ctx.out;
}

function walk(a: unknown, b: unknown, path: string, ctx: Context) {
  const { out } = ctx;
  const ta = jsonType(a);
  const tb = jsonType(b);

  if (ta !== tb) {
    out.push({ kind: "type-changed", path, left: a, right: b });
    return;
  }

  if (ta === "array") {
    const xs = a as unknown[];
    const ys = b as unknown[];
    if (ctx.arrays === "unordered") diffUnordered(xs, ys, path, ctx);
    else if (ctx.arrays === "key") diffByKey(xs, ys, path, ctx);
    else {
      diffByIndex(
        xs.map((_, i) => i),
        ys.map((_, i) => i),
        xs,
        ys,
        path,
        ctx,
      );
    }
    return;
  }

  if (ta === "object") {
    const x = a as Record<string, unknown>;
    const y = b as Record<string, unknown>;
    for (const key of Object.keys(x)) {
      if (ctx.ignore.has(key)) continue;
      const p = childPath(path, key);
      if (Object.hasOwn(y, key)) walk(x[key], y[key], p, ctx);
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

/**
 * Pairs the listed items in order: the first left index with the first right
 * index, and so on. Paths use each item's own index in its array.
 */
function diffByIndex(
  li: number[],
  ri: number[],
  xs: unknown[],
  ys: unknown[],
  path: string,
  ctx: Context,
) {
  const shared = Math.min(li.length, ri.length);
  for (let n = 0; n < shared; n++) {
    walk(xs[li[n]], ys[ri[n]], childPath(path, li[n]), ctx);
  }
  for (const i of li.slice(shared)) {
    ctx.out.push({ kind: "removed", path: childPath(path, i), left: xs[i] });
  }
  for (const j of ri.slice(shared)) {
    ctx.out.push({ kind: "added", path: childPath(path, j), right: ys[j] });
  }
}

/**
 * Multiset comparison: each left item takes the first unused equal right
 * item. Unmatched items are reported whole, at their own index, because
 * there is no reliable way to tell which left item a changed one came from.
 */
function diffUnordered(
  xs: unknown[],
  ys: unknown[],
  path: string,
  ctx: Context,
) {
  const pool = new Map<string, number[]>();
  ys.forEach((y, j) => {
    const k = canonical(y, ctx);
    const list = pool.get(k);
    if (list) list.push(j);
    else pool.set(k, [j]);
  });
  const matched = new Set<number>();
  xs.forEach((x, i) => {
    const j = pool.get(canonical(x, ctx))?.shift();
    if (j === undefined) {
      ctx.out.push({ kind: "removed", path: childPath(path, i), left: x });
    } else matched.add(j);
  });
  ys.forEach((y, j) => {
    if (!matched.has(j)) {
      ctx.out.push({ kind: "added", path: childPath(path, j), right: y });
    }
  });
}

/**
 * Pairs object items by their `matchKey` value and reports them with an
 * RFC 9535 filter path such as $.users[?@.id==2]. Repeated key values pair
 * in order of appearance. Items without a usable key are compared by
 * position among themselves.
 */
function diffByKey(xs: unknown[], ys: unknown[], path: string, ctx: Context) {
  const filter = (k: string) =>
    `${path}[?${childPath("@", ctx.matchKey)}==${k}]`;
  const byKey = new Map<string, number[]>();
  const looseRight: number[] = [];
  ys.forEach((y, j) => {
    const k = keyOf(y, ctx.matchKey);
    const list = k === undefined ? undefined : byKey.get(k);
    if (k === undefined) looseRight.push(j);
    else if (list) list.push(j);
    else byKey.set(k, [j]);
  });
  const looseLeft: number[] = [];
  xs.forEach((x, i) => {
    const k = keyOf(x, ctx.matchKey);
    if (k === undefined) {
      looseLeft.push(i);
      return;
    }
    const j = byKey.get(k)?.shift();
    if (j === undefined) {
      ctx.out.push({ kind: "removed", path: filter(k), left: x });
    } else walk(x, ys[j], filter(k), ctx);
  });
  for (const [k, js] of byKey) {
    for (const j of js) {
      ctx.out.push({ kind: "added", path: filter(k), right: ys[j] });
    }
  }
  diffByIndex(looseLeft, looseRight, xs, ys, path, ctx);
}

/** The JSON text of an item's key value, if it is an object with a scalar one. */
function keyOf(item: unknown, key: string): string | undefined {
  if (jsonType(item) !== "object") return undefined;
  const obj = item as Record<string, unknown>;
  if (!Object.hasOwn(obj, key)) return undefined;
  const v = obj[key];
  return v === null || typeof v === "object" ? undefined : JSON.stringify(v);
}

/**
 * A string that is equal for values the unordered comparison treats as
 * equal: object keys sorted, ignored keys dropped and array items sorted.
 */
function canonical(value: unknown, ctx: Context): string {
  if (Array.isArray(value)) {
    return `[${value
      .map((v) => canonical(v, ctx))
      .sort()
      .join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj)
      .filter((k) => !ctx.ignore.has(k))
      .sort();
    return `{${keys
      .map((k) => `${JSON.stringify(k)}:${canonical(obj[k], ctx)}`)
      .join(",")}}`;
  }
  // JSON.stringify prints -0 as 0, matching the === comparison in walk.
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
