import { describe, expect, it } from "vitest";
import {
  CSS_NAMED_COLORS,
  formatColor,
  parseColor,
  unitFraction,
  type Rgba,
} from "./flutterColor";

function color(input: string): Rgba {
  const r = parseColor(input);
  if (!r.ok) throw new Error(r.error);
  return r.color;
}

const BLUE = { r: 30, g: 136, b: 229, a: 255 };
const BLUE_HALF = { r: 30, g: 136, b: 229, a: 128 };

describe("parseColor", () => {
  it("reads CSS hex in every length", () => {
    expect(color("#1E88E5")).toEqual(BLUE);
    expect(color("1e88e5")).toEqual(BLUE);
    expect(color("#1E88E580")).toEqual(BLUE_HALF);
    expect(color("#fff")).toEqual({ r: 255, g: 255, b: 255, a: 255 });
    expect(color("#0008")).toEqual({ r: 0, g: 0, b: 0, a: 136 });
  });

  it("warns that 8-digit hex is read alpha-last", () => {
    const r = parseColor("#1E88E580");
    expect(r.ok && r.warning).toMatch(/RRGGBBAA/);
  });

  it("reads Flutter literals alpha-first", () => {
    expect(color("Color(0x801E88E5)")).toEqual(BLUE_HALF);
    expect(color("const Color(0xFF1E88E5);")).toEqual(BLUE);
    expect(color("0xff1e88e5")).toEqual(BLUE);
  });

  it("reads a 6-digit Flutter literal as transparent, with a warning", () => {
    const r = parseColor("Color(0x1E88E5)");
    expect(r.ok && r.color).toEqual({ ...BLUE, a: 0 });
    expect(r.ok && r.warning).toMatch(/0xFF1E88E5/);
  });

  it("reads Flutter constructors", () => {
    expect(color("Color.fromARGB(128, 30, 136, 229)")).toEqual(BLUE_HALF);
    expect(color("Color.fromRGBO(30, 136, 229, 0.5)")).toEqual(BLUE_HALF);
    // Flutter 3.47.7: fromRGBO(…, 0.1) gives alpha 0x1A.
    expect(color("Color.fromRGBO(30, 136, 229, 0.1)").a).toBe(0x1a);
    expect(parseColor("Color.fromARGB(256, 0, 0, 0)").ok).toBe(false);
    expect(parseColor("Color.fromRGBO(0, 0, 0, 2)").ok).toBe(false);
  });

  it("reads rgb() in modern and legacy syntax", () => {
    expect(color("rgb(30 136 229)")).toEqual(BLUE);
    expect(color("rgb(30, 136, 229)")).toEqual(BLUE);
    expect(color("rgba(30, 136, 229, 0.5)")).toEqual(BLUE_HALF);
    expect(color("rgb(30 136 229 / 50%)")).toEqual(BLUE_HALF);
    expect(color("rgb(100% 0% 0%)")).toEqual({ r: 255, g: 0, b: 0, a: 255 });
  });

  it("reads hsl()", () => {
    // Matches Chrome, which rounds 212.5 up.
    expect(color("hsl(50 100% 50%)")).toEqual({ r: 255, g: 213, b: 0, a: 255 });
    expect(color("hsl(50 120% 50%)")).toEqual({ r: 255, g: 213, b: 0, a: 255 });
    expect(color("hsl(0 100% 50%)")).toEqual({ r: 255, g: 0, b: 0, a: 255 });
    expect(color("hsl(120, 100%, 25%)")).toEqual({
      r: 0,
      g: 128,
      b: 0,
      a: 255,
    });
    expect(color("hsla(240, 100%, 50%, 0.5)")).toEqual({
      r: 0,
      g: 0,
      b: 255,
      a: 128,
    });
  });

  it("reads CSS names", () => {
    expect(color("teal")).toEqual({ r: 0, g: 128, b: 128, a: 255 });
    expect(color("RebeccaPurple")).toEqual({ r: 102, g: 51, b: 153, a: 255 });
    expect(color("transparent")).toEqual({ r: 0, g: 0, b: 0, a: 0 });
    // 148 named colours plus transparent; checked against Chrome's canvas
    // parser on 2026-10-30.
    expect(Object.keys(CSS_NAMED_COLORS)).toHaveLength(149);
  });

  it("rejects input it cannot read", () => {
    expect(parseColor("constructor").ok).toBe(false);
    expect(parseColor("__proto__").ok).toBe(false);
    expect(parseColor("toString").ok).toBe(false);
    expect(parseColor("").ok).toBe(false);
    expect(parseColor("#12345").ok).toBe(false);
    expect(parseColor("Color(0x123)").ok).toBe(false);
    expect(parseColor("rgb(1 2)").ok).toBe(false);
    expect(parseColor("bluish").ok).toBe(false);
  });
});

describe("unitFraction", () => {
  it("round-trips every 8-bit value through round(x * 255)", () => {
    for (let v = 0; v <= 255; v++) {
      expect(Math.round(Number(unitFraction(v)) * 255)).toBe(v);
    }
  });

  it("uses short decimals", () => {
    expect(unitFraction(128)).toBe("0.5");
    expect(unitFraction(255)).toBe("1.0");
    expect(unitFraction(0)).toBe("0.0");
  });
});

describe("formatColor", () => {
  const codes = (c: Rgba) =>
    Object.fromEntries(formatColor(c).map((o) => [o.label, o.code]));

  it("formats an opaque colour", () => {
    const out = codes(BLUE);
    expect(out["Flutter Color"]).toBe("Color(0xFF1E88E5)");
    expect(out["Color.fromARGB"]).toBe("Color.fromARGB(255, 30, 136, 229)");
    expect(out["Color.fromRGBO"]).toBe("Color.fromRGBO(30, 136, 229, 1.0)");
    expect(out["CSS hex"]).toBe("#1E88E5");
    expect(out["CSS rgb()"]).toBe("rgb(30 136 229)");
    expect(out["CSS hsl() (rounded)"]).toBe("hsl(208 79% 51%)");
    expect(out["Android XML (#AARRGGBB)"]).toBe("#FF1E88E5");
    expect(out["Opacity with withValues"]).toBeUndefined();
  });

  it("formats a translucent colour", () => {
    const out = codes(BLUE_HALF);
    expect(out["Flutter Color"]).toBe("Color(0x801E88E5)");
    expect(out["Color.fromRGBO"]).toBe("Color.fromRGBO(30, 136, 229, 0.5)");
    expect(out["Opacity with withValues"]).toBe(
      "Color(0xFF1E88E5).withValues(alpha: 0.5)",
    );
    expect(out["CSS hex"]).toBe("#1E88E580");
    expect(out["CSS rgb()"]).toBe("rgb(30 136 229 / 0.5)");
  });

  it("round-trips through its own outputs", () => {
    for (const c of [BLUE, BLUE_HALF, { r: 1, g: 2, b: 3, a: 4 }]) {
      for (const { label, code } of formatColor(c)) {
        if (label.startsWith("Color.from (") || label.startsWith("Opacity")) {
          continue;
        }
        if (label.startsWith("Android")) continue;
        expect(color(code), `${label}: ${code}`).toEqual(
          label === "CSS hsl() (rounded)" ? expect.anything() : c,
        );
      }
    }
  });
});
