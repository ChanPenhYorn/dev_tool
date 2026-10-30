import { describe, expect, it } from "vitest";
import {
  boxDecorationDart,
  cssBlurToFlutter,
  ELEVATION_SHADOWS,
  flutterBlurToCss,
  flutterBlurToSigma,
  parseCssBoxShadow,
  previewLayers,
  type BoxSpec,
} from "./flutterShadow";

const BLACK = { r: 0, g: 0, b: 0, a: 255 };

describe("blur conversion", () => {
  it("follows Shadow.convertRadiusToSigma", () => {
    expect(flutterBlurToSigma(0)).toBe(0);
    expect(flutterBlurToSigma(10)).toBeCloseTo(6.2735, 4);
  });

  it("round-trips CSS blur lengths of 1px and more", () => {
    for (const blur of [2, 7.5, 20, 64]) {
      expect(flutterBlurToCss(cssBlurToFlutter(blur))).toBeCloseTo(blur, 9);
    }
    expect(cssBlurToFlutter(0.5)).toBe(0);
    // 1px is sigma 0.5, the smallest Flutter blur; it must not become sharp.
    expect(cssBlurToFlutter(1)).toBe(0.01);
  });
});

describe("parseCssBoxShadow", () => {
  it("reads several layers, with colours anywhere in a layer", () => {
    const r = parseCssBoxShadow(
      "box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25), #1E88E5 2px 2px;",
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.layers).toHaveLength(2);
    expect(r.layers[0]).toMatchObject({ x: 0, y: 4, spread: 0 });
    expect(r.layers[0].blur).toBeCloseTo(cssBlurToFlutter(12), 9);
    expect(r.layers[0].color).toEqual({ r: 0, g: 0, b: 0, a: 64 });
    expect(r.layers[1]).toMatchObject({ x: 2, y: 2, blur: 0, spread: 0 });
    expect(r.warnings).toEqual([]);
  });

  it("reads spread and negative offsets", () => {
    const r = parseCssBoxShadow("-3px -3px 6px -2px black");
    expect(r.ok && r.layers[0]).toMatchObject({ x: -3, y: -3, spread: -2 });
  });

  it("skips inset layers with a warning", () => {
    const r = parseCssBoxShadow("inset 0 2px 4px black, 0 1px 2px black");
    expect(r.ok && r.layers).toHaveLength(1);
    expect(r.ok && r.warnings.join()).toMatch(/Inset/);
  });

  it("uses black for a layer without a colour, with a warning", () => {
    const r = parseCssBoxShadow("0 2px 4px");
    expect(r.ok && r.layers[0].color).toEqual(BLACK);
    expect(r.ok && r.warnings.join()).toMatch(/currentColor/);
  });

  it("treats none as no shadow", () => {
    expect(parseCssBoxShadow("none")).toEqual({
      ok: true,
      layers: [],
      warnings: [],
    });
  });

  it("rejects units other than px and malformed layers", () => {
    expect(parseCssBoxShadow("0 2em 4px black").ok).toBe(false);
    expect(parseCssBoxShadow("2 2 4px black").ok).toBe(false);
    expect(parseCssBoxShadow("2px black").ok).toBe(false);
    expect(parseCssBoxShadow("0 0 -4px black").ok).toBe(false);
    expect(parseCssBoxShadow("0 0 4px bluish").ok).toBe(false);
    expect(parseCssBoxShadow("").ok).toBe(false);
  });
});

const SPEC: BoxSpec = {
  width: 120,
  height: 80,
  radius: 12,
  color: { r: 255, g: 255, b: 255, a: 255 },
  shadows: [
    { x: 0, y: 4, blur: 10, spread: -1, color: { r: 0, g: 0, b: 0, a: 64 } },
  ],
};

describe("boxDecorationDart", () => {
  it("writes a const decoration", () => {
    expect(boxDecorationDart(SPEC)).toBe(
      [
        "Container(",
        "  width: 120,",
        "  height: 80,",
        "  decoration: const BoxDecoration(",
        "    color: Color(0xFFFFFFFF),",
        "    borderRadius: BorderRadius.all(Radius.circular(12)),",
        "    boxShadow: [",
        "      BoxShadow(",
        "        color: Color(0x40000000),",
        "        offset: Offset(0, 4),",
        "        blurRadius: 10,",
        "        spreadRadius: -1,",
        "      ),",
        "    ],",
        "  ),",
        ")",
      ].join("\n"),
    );
  });

  it("uses kElevationToShadow for presets", () => {
    const code = boxDecorationDart(
      { ...SPEC, shadows: ELEVATION_SHADOWS[4] },
      4,
    );
    expect(code).toContain("  decoration: BoxDecoration(");
    expect(code).toContain("    color: const Color(0xFFFFFFFF),");
    expect(code).toContain("const BorderRadius.all(Radius.circular(12))");
    expect(code).toContain("boxShadow: kElevationToShadow[4],");
  });

  it("omits zero offsets, blur and spread", () => {
    const code = boxDecorationDart({
      ...SPEC,
      radius: 0,
      shadows: [{ x: 0, y: 0, blur: 0, spread: 0, color: BLACK }],
    });
    expect(code).not.toMatch(/offset|blurRadius|spreadRadius|borderRadius/);
  });
});

describe("ELEVATION_SHADOWS", () => {
  it("has Flutter's elevations, three layers each", () => {
    expect(Object.keys(ELEVATION_SHADOWS).map(Number)).toEqual([
      1, 2, 3, 4, 6, 8, 9, 12, 16, 24,
    ]);
    for (const layers of Object.values(ELEVATION_SHADOWS)) {
      expect(layers.map((l) => l.color.a)).toEqual([0x33, 0x24, 0x1f]);
    }
  });
});

describe("previewLayers", () => {
  it("inflates by the spread but keeps the box's corner radius", () => {
    const [l] = previewLayers({
      ...SPEC,
      shadows: [{ ...SPEC.shadows[0], spread: 5 }],
    });
    expect(l).toMatchObject({
      left: -5,
      top: -1,
      width: 130,
      height: 90,
      radius: 12,
    });
    expect(l.sigma).toBeCloseTo(flutterBlurToSigma(10), 9);
  });
});
