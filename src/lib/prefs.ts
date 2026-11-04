/**
 * Remembered tool settings (indent size, output style and similar choices).
 * Only option values are stored, never tool input or output. Each tool keeps
 * one JSON object under `devpenh-prefs:<tool>` in local storage. Unknown,
 * malformed or invalid values fall back to the defaults, so a stored value
 * from an older build can never break a tool.
 */
export const PREFS_PREFIX = "devpenh-prefs:";

export type PrefSchema<T extends Record<string, unknown>> = {
  [K in keyof T]: (value: unknown) => value is T[K];
};

type ReadStorage = Pick<Storage, "getItem"> | null | undefined;
type WriteStorage = Pick<Storage, "setItem"> | null | undefined;

/** Read stored settings for a tool, keeping only valid fields. */
export function loadPrefs<T extends Record<string, unknown>>(
  storage: ReadStorage,
  tool: string,
  defaults: T,
  schema: PrefSchema<T>,
): T {
  let raw: string | null = null;
  try {
    raw = storage?.getItem(PREFS_PREFIX + tool) ?? null;
  } catch {
    return defaults;
  }
  if (raw === null) return defaults;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return defaults;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
    return defaults;
  const out = { ...defaults };
  for (const key of Object.keys(schema) as (keyof T)[]) {
    const value = (parsed as Record<string, unknown>)[key as string];
    if (schema[key](value)) out[key] = value;
  }
  return out;
}

/** Save settings for a tool. Storage that throws is ignored. */
export function savePrefs<T extends Record<string, unknown>>(
  storage: WriteStorage,
  tool: string,
  prefs: T,
): void {
  try {
    storage?.setItem(PREFS_PREFIX + tool, JSON.stringify(prefs));
  } catch {
    // Private mode or blocked storage: settings simply are not remembered.
  }
}

/** Validator that accepts one of a fixed set of values. */
export function oneOf<const V extends readonly unknown[]>(
  ...values: V
): (value: unknown) => value is V[number] {
  return (value: unknown): value is V[number] => values.includes(value);
}

/** Validator for booleans. */
export function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}
