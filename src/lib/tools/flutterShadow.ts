// Flutter BoxShadow <-> CSS box-shadow conversion. Pure and local.
//
// The two use different blur units. CSS blurs with a Gaussian whose standard
// deviation is half the blur length (CSS Backgrounds 3, "box-shadow"). Flutter
// turns blurRadius into sigma with radius * 0.57735 + 0.5, or 0 for a radius
// of 0 (Shadow.convertRadiusToSigma in dart:ui, Flutter 3.47.7).

import { parseColor, type Rgba } from "./flutterColor";

export interface ShadowLayer {
  x: number;
  y: number;
  /** Flutter blurRadius. */
  blur: number;
  spread: number;
  color: Rgba;
}

export interface BoxSpec {
  width: number;
  height: number;
  radius: number;
  color: Rgba;
  shadows: ShadowLayer[];
}

export function flutterBlurToSigma(radius: number): number {
  return radius > 0 ? radius * 0.57735 + 0.5 : 0;
}

/** CSS blur length that gives the same Gaussian as a Flutter blurRadius. */
export function flutterBlurToCss(radius: number): number {
  return 2 * flutterBlurToSigma(radius);
}

/**
 * Flutter blurRadius for a CSS blur length. Flutter's smallest non-zero
 * sigma is 0.5 (a CSS blur of 1px), so shorter blurs map to 0 (sharp), and
 * 1px maps to the smallest radius the output keeps (0.01).
 */
export function cssBlurToFlutter(blur: number): number {
  if (blur < 1) return 0;
  return Math.max(0.01, (blur / 2 - 0.5) / 0.57735);
}

const argb = (n: number): Rgba => ({
  a: (n >>> 24) & 255,
  r: (n >>> 16) & 255,
  g: (n >>> 8) & 255,
  b: n & 255,
});

/**
 * kElevationToShadow from Flutter's material/shadows.dart (Flutter 3.47.7,
 * BSD-3-Clause), extracted from the SDK source.
 */
export const ELEVATION_SHADOWS: Record<number, ShadowLayer[]> = {
  1: [
    { x: 0, y: 2, blur: 1, spread: -1, color: argb(0x33000000) },
    { x: 0, y: 1, blur: 1, spread: 0, color: argb(0x24000000) },
    { x: 0, y: 1, blur: 3, spread: 0, color: argb(0x1f000000) },
  ],
  2: [
    { x: 0, y: 3, blur: 1, spread: -2, color: argb(0x33000000) },
    { x: 0, y: 2, blur: 2, spread: 0, color: argb(0x24000000) },
    { x: 0, y: 1, blur: 5, spread: 0, color: argb(0x1f000000) },
  ],
  3: [
    { x: 0, y: 3, blur: 3, spread: -2, color: argb(0x33000000) },
    { x: 0, y: 3, blur: 4, spread: 0, color: argb(0x24000000) },
    { x: 0, y: 1, blur: 8, spread: 0, color: argb(0x1f000000) },
  ],
  4: [
    { x: 0, y: 2, blur: 4, spread: -1, color: argb(0x33000000) },
    { x: 0, y: 4, blur: 5, spread: 0, color: argb(0x24000000) },
    { x: 0, y: 1, blur: 10, spread: 0, color: argb(0x1f000000) },
  ],
  6: [
    { x: 0, y: 3, blur: 5, spread: -1, color: argb(0x33000000) },
    { x: 0, y: 6, blur: 10, spread: 0, color: argb(0x24000000) },
    { x: 0, y: 1, blur: 18, spread: 0, color: argb(0x1f000000) },
  ],
  8: [
    { x: 0, y: 5, blur: 5, spread: -3, color: argb(0x33000000) },
    { x: 0, y: 8, blur: 10, spread: 1, color: argb(0x24000000) },
    { x: 0, y: 3, blur: 14, spread: 2, color: argb(0x1f000000) },
  ],
  9: [
    { x: 0, y: 5, blur: 6, spread: -3, color: argb(0x33000000) },
    { x: 0, y: 9, blur: 12, spread: 1, color: argb(0x24000000) },
    { x: 0, y: 3, blur: 16, spread: 2, color: argb(0x1f000000) },
  ],
  12: [
    { x: 0, y: 7, blur: 8, spread: -4, color: argb(0x33000000) },
    { x: 0, y: 12, blur: 17, spread: 2, color: argb(0x24000000) },
    { x: 0, y: 5, blur: 22, spread: 4, color: argb(0x1f000000) },
  ],
  16: [
    { x: 0, y: 8, blur: 10, spread: -5, color: argb(0x33000000) },
    { x: 0, y: 16, blur: 24, spread: 2, color: argb(0x24000000) },
    { x: 0, y: 6, blur: 30, spread: 5, color: argb(0x1f000000) },
  ],
  24: [
    { x: 0, y: 11, blur: 15, spread: -7, color: argb(0x33000000) },
    { x: 0, y: 24, blur: 38, spread: 3, color: argb(0x24000000) },
    { x: 0, y: 9, blur: 46, spread: 8, color: argb(0x1f000000) },
  ],
};

export type CssParse =
  | { ok: true; layers: ShadowLayer[]; warnings: string[] }
  | { ok: false; error: string };

/** Splits on commas that are not inside parentheses. */
function splitTop(text: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    else if (depth === 0 && (sep === " " ? /\s/.test(ch) : ch === sep)) {
      out.push(text.slice(start, i));
      start = i + 1;
    }
  }
  out.push(text.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

function length(token: string): number | null {
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+))(px)?$/i.exec(token);
  if (!m) return null;
  const n = Number(m[1]);
  // CSS allows a unitless length only for zero.
  return m[2] || n === 0 ? n : null;
}

/** Parses a CSS box-shadow value, with or without the property name. */
export function parseCssBoxShadow(input: string): CssParse {
  const text = input
    .trim()
    .replace(/^box-shadow\s*:/i, "")
    .replace(/;\s*$/, "")
    .trim();
  if (text === "") return { ok: false, error: "Paste a CSS box-shadow value." };
  if (text.toLowerCase() === "none")
    return { ok: true, layers: [], warnings: [] };

  const layers: ShadowLayer[] = [];
  const warnings: string[] = [];
  for (const part of splitTop(text, ",")) {
    const tokens = splitTop(part, " ");
    const lengths: number[] = [];
    let color: Rgba | null = null;
    let inset = false;
    for (const t of tokens) {
      if (t.toLowerCase() === "inset") {
        inset = true;
        continue;
      }
      const len = length(t);
      if (len !== null) {
        lengths.push(len);
        continue;
      }
      if (/^[+-]?(?:\d|\.\d)/.test(t)) {
        return {
          ok: false,
          error: `"${t}" is not supported. Use px values (only 0 may have no unit).`,
        };
      }
      const c = parseColor(t);
      if (!c.ok)
        return { ok: false, error: `Unknown colour or keyword "${t}".` };
      color = c.color;
    }
    if (lengths.length < 2 || lengths.length > 4) {
      return {
        ok: false,
        error: `"${part}" needs 2 to 4 lengths: x, y, blur and spread.`,
      };
    }
    if ((lengths[2] ?? 0) < 0) {
      return { ok: false, error: "A negative blur is not allowed in CSS." };
    }
    if (inset) {
      warnings.push(
        "Inset shadows were skipped: BoxShadow has no inset mode. Draw an inner shadow with a CustomPainter or a package instead.",
      );
      continue;
    }
    const blur = lengths[2] ?? 0;
    if (blur > 0 && blur < 1) {
      warnings.push(
        "Blurs under 1px have no Flutter equivalent and were drawn sharp (blurRadius 0).",
      );
    }
    layers.push({
      x: lengths[0],
      y: lengths[1],
      blur: cssBlurToFlutter(blur),
      spread: lengths[3] ?? 0,
      // CSS uses currentColor when no colour is given; black is the usual text colour.
      color: color ?? { r: 0, g: 0, b: 0, a: 255 },
    });
    if (!color)
      warnings.push(
        "A shadow without a colour uses currentColor in CSS; black was used.",
      );
  }
  return { ok: true, layers, warnings: [...new Set(warnings)] };
}

const hex2 = (n: number) => n.toString(16).padStart(2, "0").toUpperCase();
export const dartColor = (c: Rgba) =>
  `Color(0x${hex2(c.a)}${hex2(c.r)}${hex2(c.g)}${hex2(c.b)})`;

/** Up to two decimals, without trailing zeros. */
export function num(n: number): string {
  const s = Number(n.toFixed(2)).toString();
  return s === "-0" ? "0" : s;
}

/** One BoxShadow inside a const BoxDecoration, so no inner const. */
function boxShadowDart(s: ShadowLayer, indent: string): string {
  const args = [`color: ${dartColor(s.color)}`];
  if (s.x !== 0 || s.y !== 0)
    args.push(`offset: Offset(${num(s.x)}, ${num(s.y)})`);
  if (s.blur !== 0) args.push(`blurRadius: ${num(s.blur)}`);
  if (s.spread !== 0) args.push(`spreadRadius: ${num(s.spread)}`);
  return `${indent}BoxShadow(\n${args.map((a) => `${indent}  ${a},`).join("\n")}\n${indent}),`;
}

/**
 * A Container with this decoration. Elevation presets use kElevationToShadow.
 * Flutter paints a spread shadow with the box's own corner radius (it does
 * not grow the radius like CSS), see BoxDecoration's _paintShadows.
 */
export function boxDecorationDart(spec: BoxSpec, elevation?: number): string {
  // kElevationToShadow is a runtime map lookup, so only a decoration without
  // it can be const; then the nested values need no const of their own.
  const isConst = elevation === undefined;
  const lines = [
    "Container(",
    `  width: ${num(spec.width)},`,
    `  height: ${num(spec.height)},`,
    `  decoration: ${isConst ? "const " : ""}BoxDecoration(`,
    `    color: ${isConst ? "" : "const "}${dartColor(spec.color)},`,
  ];
  if (spec.radius > 0) {
    lines.push(
      `    borderRadius: ${isConst ? "" : "const "}BorderRadius.all(Radius.circular(${num(spec.radius)})),`,
    );
  }
  if (elevation !== undefined) {
    lines.push(`    boxShadow: kElevationToShadow[${elevation}],`);
  } else if (spec.shadows.length > 0) {
    lines.push("    boxShadow: [");
    for (const s of spec.shadows) lines.push(boxShadowDart(s, "      "));
    lines.push("    ],");
  }
  lines.push("  ),", ")");
  return lines.join("\n");
}

export interface PreviewLayer {
  /** Position relative to the box's top-left corner, in logical pixels. */
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
  /** Gaussian standard deviation, for CSS filter: blur(). */
  sigma: number;
  color: Rgba;
}

/**
 * Shadow layers drawn the way Flutter's BoxDecoration paints them: the box
 * rect shifted by the offset, inflated by the spread, with the box's own
 * corner radius, blurred with Flutter's sigma. Painted in list order.
 */
export function previewLayers(spec: BoxSpec): PreviewLayer[] {
  return spec.shadows.map((s) => ({
    left: s.x - s.spread,
    top: s.y - s.spread,
    width: Math.max(0, spec.width + 2 * s.spread),
    height: Math.max(0, spec.height + 2 * s.spread),
    radius: spec.radius,
    sigma: flutterBlurToSigma(s.blur),
    color: s.color,
  }));
}
