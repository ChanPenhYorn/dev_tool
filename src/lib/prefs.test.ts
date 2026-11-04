import { describe, expect, it } from "vitest";
import {
  isBoolean,
  loadPrefs,
  oneOf,
  PREFS_PREFIX,
  savePrefs,
  type PrefSchema,
} from "./prefs";

type P = { indent: 2 | 4 | "tab"; sortKeys: boolean };
const defaults: P = { indent: 2, sortKeys: false };
const schema: PrefSchema<P> = {
  indent: oneOf(2, 4, "tab"),
  sortKeys: isBoolean,
};

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
}

describe("loadPrefs", () => {
  it("returns defaults when nothing is stored", () => {
    expect(loadPrefs(memory(), "json", defaults, schema)).toEqual(defaults);
    expect(loadPrefs(null, "json", defaults, schema)).toEqual(defaults);
  });

  it("round-trips saved settings", () => {
    const s = memory();
    savePrefs(s, "json", { indent: "tab", sortKeys: true });
    expect(s.data[PREFS_PREFIX + "json"]).toBe(
      '{"indent":"tab","sortKeys":true}',
    );
    expect(loadPrefs(s, "json", defaults, schema)).toEqual({
      indent: "tab",
      sortKeys: true,
    });
  });

  it("keeps valid fields and drops invalid or unknown ones", () => {
    const s = memory({
      [PREFS_PREFIX + "json"]: '{"indent":3,"sortKeys":true,"input":"secret"}',
    });
    const got = loadPrefs(s, "json", defaults, schema);
    expect(got).toEqual({ indent: 2, sortKeys: true });
    expect(got).not.toHaveProperty("input");
  });

  it("falls back to defaults on malformed or non-object JSON", () => {
    for (const raw of ["{", "null", "[1]", '"x"', "42"]) {
      const s = memory({ [PREFS_PREFIX + "json"]: raw });
      expect(loadPrefs(s, "json", defaults, schema)).toEqual(defaults);
    }
  });

  it("falls back to defaults when storage throws", () => {
    const throwing = {
      getItem: () => {
        throw new Error("blocked");
      },
    };
    expect(loadPrefs(throwing, "json", defaults, schema)).toEqual(defaults);
  });
});

describe("savePrefs", () => {
  it("ignores storage that throws", () => {
    const throwing = {
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(() => savePrefs(throwing, "json", defaults)).not.toThrow();
    expect(() => savePrefs(null, "json", defaults)).not.toThrow();
  });
});
