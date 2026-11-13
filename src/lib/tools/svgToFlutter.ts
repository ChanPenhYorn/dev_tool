// Converts SVG markup or path data to a Flutter CustomPainter. Local only:
// the markup is parsed with DOMParser and never rendered or fetched.

import { parseColor, type Rgba } from "./flutterColor";
import {
  numberList,
  parsePathData,
  PathError,
  segBounds,
  type Seg,
} from "./svgPath";

export interface SvgOptions {
  className: string;
  /** Decimal places in the generated numbers. */
  precision: number;
}

export type SvgResult =
  | {
      ok: true;
      code: string;
      warnings: string[];
      viewBox: [number, number, number, number];
      shapeCount: number;
    }
  | { ok: false; error: string };

/** 2D affine matrix [a, b, c, d, e, f] as in SVG/CSS. */
type Matrix = [number, number, number, number, number, number];
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

function multiply(m: Matrix, n: Matrix): Matrix {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ];
}

const isIdentity = (m: Matrix) => m.every((v, i) => v === IDENTITY[i]);

export function parseTransform(text: string): Matrix {
  let m: Matrix = IDENTITY;
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
  const rest = text.replace(re, "").replace(/[\s,]/g, "");
  if (rest !== "") throw new Error(`Unsupported transform: "${text}"`);
  for (const [, fn, body] of text.matchAll(re)) {
    // numberList also splits "10-5" into 10 and -5, as browsers do.
    const v = numberList(body);
    const rad = (deg: number) => (deg * Math.PI) / 180;
    let t: Matrix;
    switch (fn) {
      case "matrix":
        if (v.length !== 6) throw new Error("matrix() takes six numbers");
        t = v as Matrix;
        break;
      case "translate":
        t = [1, 0, 0, 1, v[0] ?? 0, v[1] ?? 0];
        break;
      case "scale":
        t = [v[0] ?? 1, 0, 0, v[1] ?? v[0] ?? 1, 0, 0];
        break;
      case "rotate": {
        const a = rad(v[0] ?? 0);
        const r: Matrix = [
          Math.cos(a),
          Math.sin(a),
          -Math.sin(a),
          Math.cos(a),
          0,
          0,
        ];
        if (v.length === 3) {
          t = multiply(multiply([1, 0, 0, 1, v[1], v[2]], r), [
            1,
            0,
            0,
            1,
            -v[1],
            -v[2],
          ]);
        } else {
          t = r;
        }
        break;
      }
      case "skewX":
        t = [1, 0, Math.tan(rad(v[0] ?? 0)), 1, 0, 0];
        break;
      default:
        t = [1, Math.tan(rad(v[0] ?? 0)), 0, 1, 0, 0];
    }
    m = multiply(m, t);
  }
  return m;
}

interface Style {
  fill: string;
  stroke: string;
  strokeWidth: number;
  fillRule: string;
  fillOpacity: number;
  strokeOpacity: number;
  /** Product of the element's and its ancestors' opacity. */
  opacity: number;
  lineCap: string;
  lineJoin: string;
  miterLimit: number;
  /** Inherited: a child can be visible inside a hidden group. */
  visibility: string;
}

const DEFAULT_STYLE: Style = {
  fill: "black",
  stroke: "none",
  strokeWidth: 1,
  fillRule: "nonzero",
  fillOpacity: 1,
  strokeOpacity: 1,
  opacity: 1,
  lineCap: "butt",
  lineJoin: "miter",
  miterLimit: 4,
  visibility: "visible",
};

const SVG_NS = "http://www.w3.org/2000/svg";

/** Types the generated painter refers to; the class must not hide them. */
const FLUTTER_TYPES = new Set([
  "Canvas",
  "Color",
  "CustomPainter",
  "Float64List",
  "Offset",
  "Paint",
  "PaintingStyle",
  "Path",
  "PathFillType",
  "Radius",
  "RRect",
  "Rect",
  "Size",
  "StrokeCap",
  "StrokeJoin",
  "Object",
  "Widget",
]);
const LENGTH_ATTRS = [
  "x",
  "y",
  "width",
  "height",
  "rx",
  "ry",
  "r",
  "cx",
  "cy",
  "x1",
  "y1",
  "x2",
  "y2",
];
const SHAPES = new Set([
  "path",
  "rect",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
]);
const CONTAINERS = new Set(["svg", "g", "a"]);
/** Not rendered directly; skipped without a warning. */
const SILENT = new Set([
  "defs",
  "title",
  "desc",
  "metadata",
  "linearGradient",
  "radialGradient",
  "clipPath",
  "mask",
  "pattern",
  "symbol",
  "filter",
  "marker",
]);

function attr(el: Element, name: string, css: Map<string, string>) {
  return css.get(name) ?? el.getAttribute(name);
}

function inlineStyle(el: Element): Map<string, string> {
  const map = new Map<string, string>();
  for (const decl of (el.getAttribute("style") ?? "").split(";")) {
    const i = decl.indexOf(":");
    if (i > 0) {
      map.set(
        decl.slice(0, i).trim().toLowerCase(),
        decl
          .slice(i + 1)
          .replace(/!important/, "")
          .trim(),
      );
    }
  }
  return map;
}

function num(value: string | null, fallback: number): number {
  if (value === null || value.trim() === "") return fallback;
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

function fraction(value: string | null, fallback: number): number {
  if (value === null) return fallback;
  const t = value.trim();
  const n = t.endsWith("%") ? parseFloat(t) / 100 : parseFloat(t);
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback;
}

function resolveStyle(el: Element, parent: Style): Style {
  const css = inlineStyle(el);
  const get = (n: string) => attr(el, n, css);
  const inherit = (v: string | null) =>
    v === null || v === "inherit" ? null : v;
  return {
    fill: inherit(get("fill")) ?? parent.fill,
    stroke: inherit(get("stroke")) ?? parent.stroke,
    strokeWidth: num(inherit(get("stroke-width")), parent.strokeWidth),
    fillRule: inherit(get("fill-rule")) ?? parent.fillRule,
    fillOpacity: fraction(inherit(get("fill-opacity")), parent.fillOpacity),
    strokeOpacity: fraction(
      inherit(get("stroke-opacity")),
      parent.strokeOpacity,
    ),
    opacity: parent.opacity * fraction(get("opacity"), 1),
    lineCap: inherit(get("stroke-linecap")) ?? parent.lineCap,
    lineJoin: inherit(get("stroke-linejoin")) ?? parent.lineJoin,
    miterLimit: num(inherit(get("stroke-miterlimit")), parent.miterLimit),
    visibility: inherit(get("visibility")) ?? parent.visibility,
  };
}

const points = numberList;

/** Converts a basic shape to path segments, following SVG 2 rules. */
function shapeSegs(el: Element): Seg[] {
  const n = (name: string) => num(el.getAttribute(name), 0);
  switch (el.localName) {
    case "path":
      return parsePathData(el.getAttribute("d") ?? "");
    case "rect": {
      const x = n("x");
      const y = n("y");
      const w = n("width");
      const h = n("height");
      if (w <= 0 || h <= 0) return [];
      const rxAttr = el.getAttribute("rx");
      const ryAttr = el.getAttribute("ry");
      let rx =
        rxAttr === null || rxAttr === "auto"
          ? null
          : Math.max(0, num(rxAttr, 0));
      let ry =
        ryAttr === null || ryAttr === "auto"
          ? null
          : Math.max(0, num(ryAttr, 0));
      if (rx === null) rx = ry ?? 0;
      if (ry === null) ry = rx;
      rx = Math.min(rx, w / 2);
      ry = Math.min(ry, h / 2);
      if (rx === 0 || ry === 0) {
        return [
          { c: "M", x, y },
          { c: "L", x: x + w, y },
          { c: "L", x: x + w, y: y + h },
          { c: "L", x, y: y + h },
          { c: "Z" },
        ];
      }
      const arc = (ax: number, ay: number): Seg => ({
        c: "A",
        rx: rx!,
        ry: ry!,
        rot: 0,
        large: false,
        sweep: true,
        x: ax,
        y: ay,
      });
      return [
        { c: "M", x: x + rx, y },
        { c: "L", x: x + w - rx, y },
        arc(x + w, y + ry),
        { c: "L", x: x + w, y: y + h - ry },
        arc(x + w - rx, y + h),
        { c: "L", x: x + rx, y: y + h },
        arc(x, y + h - ry),
        { c: "L", x, y: y + ry },
        arc(x + rx, y),
        { c: "Z" },
      ];
    }
    case "circle":
    case "ellipse": {
      const cx = n("cx");
      const cy = n("cy");
      const rx = el.localName === "circle" ? n("r") : n("rx");
      const ry = el.localName === "circle" ? n("r") : n("ry");
      if (rx <= 0 || ry <= 0) return [];
      const arc = (x: number, y: number): Seg => ({
        c: "A",
        rx,
        ry,
        rot: 0,
        large: false,
        sweep: true,
        x,
        y,
      });
      return [
        { c: "M", x: cx + rx, y: cy },
        arc(cx, cy + ry),
        arc(cx - rx, cy),
        arc(cx, cy - ry),
        arc(cx + rx, cy),
        { c: "Z" },
      ];
    }
    case "line":
      return [
        { c: "M", x: n("x1"), y: n("y1") },
        { c: "L", x: n("x2"), y: n("y2") },
      ];
    default: {
      // polyline, polygon
      const p = points(el.getAttribute("points"));
      if (p.length < 4) return [];
      const segs: Seg[] = [{ c: "M", x: p[0], y: p[1] }];
      for (let i = 2; i + 1 < p.length; i += 2) {
        segs.push({ c: "L", x: p[i], y: p[i + 1] });
      }
      if (el.localName === "polygon") segs.push({ c: "Z" });
      return segs;
    }
  }
}

interface Shape {
  segs: Seg[];
  style: Style;
  matrix: Matrix;
  /** <line> elements are never filled. */
  fillable: boolean;
  label: string;
}

class Collector {
  shapes: Shape[] = [];
  warnings = new Set<string>();

  walk(el: Element, style: Style, matrix: Matrix) {
    const name = el.localName;
    // Editor metadata (Inkscape, Sketch…) lives in other namespaces.
    if (el.namespaceURI !== SVG_NS) return;
    if (SILENT.has(name)) return;
    const css = inlineStyle(el);
    if (attr(el, "display", css) === "none") return;
    if (el.hasAttribute("class") && name !== "svg") {
      this.warnings.add(
        "class attributes are ignored, because <style> rules are not applied. Inline the styles as attributes.",
      );
    }
    let m = matrix;
    const t = el.getAttribute("transform");
    if (t) {
      try {
        m = multiply(matrix, parseTransform(t));
      } catch (e) {
        this.warnings.add((e as Error).message);
      }
    }
    if (
      el.getAttribute("clip-path") ||
      el.getAttribute("mask") ||
      el.getAttribute("filter")
    ) {
      this.warnings.add(
        "clip-path, mask and filter are not converted; shapes are drawn without them.",
      );
    }

    if (CONTAINERS.has(name)) {
      const s = resolveStyle(el, style);
      if (name === "svg" && el !== el.ownerDocument.documentElement) {
        this.warnings.add(
          "Nested <svg> elements are drawn as plain groups: their x, y and viewBox are ignored.",
        );
      }
      if (s.opacity < style.opacity && el.children.length > 1) {
        this.warnings.add(
          "Group opacity is applied to each shape separately, so overlapping shapes in a translucent group look slightly different than in a browser.",
        );
      }
      for (const child of Array.from(el.children)) this.walk(child, s, m);
      return;
    }
    if (name === "style") {
      this.warnings.add(
        "<style> blocks are ignored. Inline the styles as attributes.",
      );
      return;
    }
    if (name === "use") {
      this.warnings.add(
        "<use> elements are not resolved. Expand them in your editor first (for example Inkscape: Edit > Clone > Unlink Clone).",
      );
      return;
    }
    if (name === "text" || name === "tspan") {
      this.warnings.add(
        "Text is not converted. Convert text to paths in your editor first (Inkscape: Path > Object to Path; Figma: Outline stroke / Flatten).",
      );
      return;
    }
    if (!SHAPES.has(name)) {
      this.warnings.add(`<${name}> is not supported and was skipped.`);
      return;
    }
    const s = resolveStyle(el, style);
    if (s.visibility === "hidden" || s.visibility === "collapse") return;
    if (LENGTH_ATTRS.some((a) => el.getAttribute(a)?.trim().endsWith("%"))) {
      this.warnings.add(
        'Percentage lengths (for example width="50%") are read as plain numbers. Replace them with viewBox units.',
      );
    }
    let segs: Seg[];
    try {
      segs = shapeSegs(el);
    } catch (e) {
      if (!(e instanceof PathError)) throw e;
      if (e.partial.length === 0) {
        this.warnings.add(`A <path> was skipped: ${e.message}`);
        return;
      }
      // Browsers draw a path up to its first error, so do the same.
      this.warnings.add(
        `A <path> was cut short at an error (${e.message}); the part before it is drawn, as browsers do.`,
      );
      segs = e.partial;
    }
    if (segs.length === 0) return;
    // The id goes into a // comment, so keep it to one safe line.
    const id = el
      .getAttribute("id")
      ?.replace(/[^\w-]/g, "_")
      .slice(0, 40);
    this.shapes.push({
      segs,
      style: s,
      matrix: m,
      fillable: name !== "line",
      label: id ? `${name}#${id}` : name,
    });
  }
}

function paintColor(
  value: string,
  opacity: number,
  warnings: Set<string>,
): Rgba | null {
  const v = value.trim();
  if (v === "none" || v === "transparent") return null;
  if (v.startsWith("url(")) {
    warnings.add(
      "Gradient and pattern paints (url(#…)) are not converted. Those shapes use their fallback colour, or are skipped if there is none.",
    );
    const fallback = v.replace(/^url\([^)]*\)\s*/, "");
    return fallback ? paintColor(fallback, opacity, warnings) : null;
  }
  if (v === "currentColor" || v === "currentcolor") {
    warnings.add(
      "currentColor was drawn as black. Pass a colour to the painter if you need it themed.",
    );
    return { r: 0, g: 0, b: 0, a: Math.round(255 * opacity) };
  }
  const parsed = parseColor(v);
  if (!parsed.ok) {
    warnings.add(`Unknown colour "${v}" was skipped.`);
    return null;
  }
  return { ...parsed.color, a: Math.round(parsed.color.a * opacity) };
}

function fmt(n: number, precision: number): string {
  if (!Number.isFinite(n)) throw new RangeError("non-finite");
  const s = Number(n.toFixed(precision)).toString();
  return s === "-0" ? "0" : s;
}

const hex2 = (n: number) => n.toString(16).padStart(2, "0").toUpperCase();
const dartColor = (c: Rgba) =>
  `Color(0x${hex2(c.a)}${hex2(c.r)}${hex2(c.g)}${hex2(c.b)})`;

function pathCode(segs: Seg[], f: (n: number) => string): string[] {
  const lines: string[] = [];
  for (const s of segs) {
    switch (s.c) {
      case "M":
        lines.push(`..moveTo(${f(s.x)}, ${f(s.y)})`);
        break;
      case "L":
        lines.push(`..lineTo(${f(s.x)}, ${f(s.y)})`);
        break;
      case "C":
        lines.push(
          `..cubicTo(${f(s.x1)}, ${f(s.y1)}, ${f(s.x2)}, ${f(s.y2)}, ${f(s.x)}, ${f(s.y)})`,
        );
        break;
      case "Q":
        lines.push(
          `..quadraticBezierTo(${f(s.x1)}, ${f(s.y1)}, ${f(s.x)}, ${f(s.y)})`,
        );
        break;
      case "A": {
        // SVG draws a straight line when a radius is zero.
        if (s.rx === 0 || s.ry === 0) {
          lines.push(`..lineTo(${f(s.x)}, ${f(s.y)})`);
          break;
        }
        const radius =
          s.rx === s.ry
            ? `const Radius.circular(${f(s.rx)})`
            : `const Radius.elliptical(${f(s.rx)}, ${f(s.ry)})`;
        const opts = [`radius: ${radius}`];
        if (s.rot !== 0) opts.push(`rotation: ${f(s.rot)}`);
        if (s.large) opts.push("largeArc: true");
        if (!s.sweep) opts.push("clockwise: false");
        lines.push(
          `..arcToPoint(const Offset(${f(s.x)}, ${f(s.y)}), ${opts.join(", ")})`,
        );
        break;
      }
      case "Z":
        lines.push("..close()");
        break;
    }
  }
  return lines;
}

const CAPS: Record<string, string> = {
  round: "StrokeCap.round",
  square: "StrokeCap.square",
};
const JOINS: Record<string, string> = {
  round: "StrokeJoin.round",
  bevel: "StrokeJoin.bevel",
};

function rootViewBox(
  svg: Element,
  shapes: Shape[],
): [number, number, number, number] | null {
  const vb = points(svg.getAttribute("viewBox"));
  if (vb.length === 4 && vb[2] > 0 && vb[3] > 0)
    return vb as [number, number, number, number];
  // A percentage size has no fixed user-unit size; fall back to the bounds.
  const dim = (v: string | null) =>
    v && !v.trim().endsWith("%") ? parseFloat(v) : NaN;
  const w = dim(svg.getAttribute("width"));
  const h = dim(svg.getAttribute("height"));
  if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
    return [0, 0, w, h];
  }
  return segBounds(shapes.flatMap((s) => s.segs));
}

export function svgToFlutter(input: string, options: SvgOptions): SvgResult {
  try {
    return convert(input, options);
  } catch (e) {
    if (e instanceof RangeError) {
      return {
        ok: false,
        error:
          "Some numbers are too large to write as Dart doubles. Check the viewBox and coordinates.",
      };
    }
    throw e;
  }
}

function convert(input: string, options: SvgOptions): SvgResult {
  const text = input.trim();
  if (text === "")
    return { ok: false, error: "Paste SVG markup or path data." };
  let className = /^[A-Z][A-Za-z0-9_]*$/.test(options.className)
    ? options.className
    : "SvgPainter";
  // A class named after a type the generated code uses would hide it.
  if (FLUTTER_TYPES.has(className)) className = `${className}Painter`;
  const f = (n: number) => fmt(n, options.precision);
  // Matrices and stroke settings are small numbers where rounding to the
  // chosen precision could zero them out, so they keep at least 4 places.
  const fx = (n: number) => fmt(n, Math.max(4, options.precision));

  let svg: Element;
  const collector = new Collector();
  if (!text.startsWith("<")) {
    // Bare path data.
    try {
      const segs = parsePathData(text);
      if (segs.length === 0)
        return { ok: false, error: "The path data is empty." };
      collector.shapes.push({
        segs,
        style: DEFAULT_STYLE,
        matrix: IDENTITY,
        fillable: true,
        label: "path",
      });
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
    svg = new DOMParser().parseFromString(
      "<svg xmlns='http://www.w3.org/2000/svg'/>",
      "image/svg+xml",
    ).documentElement;
  } else {
    let doc = new DOMParser().parseFromString(text, "image/svg+xml");
    // <svg> copied from an HTML page usually has no xmlns. As XML that root
    // is not in the SVG namespace, so nothing inside it would be drawn.
    if (
      doc.documentElement?.localName === "svg" &&
      doc.documentElement.namespaceURI === null
    ) {
      doc = new DOMParser().parseFromString(
        text.replace(/<svg\b/, `<svg xmlns="${SVG_NS}"`),
        "image/svg+xml",
      );
    }
    const err = doc.getElementsByTagName("parsererror")[0];
    if (err) {
      return {
        ok: false,
        error:
          "This is not well-formed SVG/XML. Check for unclosed tags or a missing xmlns attribute.",
      };
    }
    svg = doc.documentElement;
    if (svg.localName !== "svg") {
      return { ok: false, error: "The root element must be <svg>." };
    }
    collector.walk(svg, DEFAULT_STYLE, IDENTITY);
  }

  const warnings = collector.warnings;
  const vb = rootViewBox(svg, collector.shapes);
  if (!vb || collector.shapes.length === 0) {
    return { ok: false, error: "No drawable shapes were found." };
  }

  const body: string[] = [];
  let usesTransform = false;
  let drawn = 0;
  collector.shapes.forEach((shape, i) => {
    const st = shape.style;
    const fill = shape.fillable
      ? paintColor(st.fill, st.fillOpacity * st.opacity, warnings)
      : null;
    const stroke =
      st.strokeWidth > 0
        ? paintColor(st.stroke, st.strokeOpacity * st.opacity, warnings)
        : null;
    if (!fill && !stroke) return;
    drawn++;
    const name = `path${i}`;
    body.push(`    // ${shape.label}`);
    const transformed = !isIdentity(shape.matrix);
    if (transformed) {
      usesTransform = true;
      const [a, b, c, d, e, g] = shape.matrix.map(fx);
      body.push("    canvas.save();");
      body.push(
        `    canvas.transform(Float64List.fromList([${a}, ${b}, 0, 0, ${c}, ${d}, 0, 0, 0, 0, 1, 0, ${e}, ${g}, 0, 1]));`,
      );
    }
    body.push(`    final ${name} = Path()`);
    const lines = pathCode(shape.segs, f);
    lines[lines.length - 1] += ";";
    body.push(...lines.map((l) => `      ${l}`));
    if (fill && st.fillRule === "evenodd") {
      body.push(`    ${name}.fillType = PathFillType.evenOdd;`);
    }
    if (fill) {
      body.push(
        `    canvas.drawPath(${name}, Paint()..color = const ${dartColor(fill)});`,
      );
    }
    if (stroke) {
      const p = [
        "Paint()",
        "..style = PaintingStyle.stroke",
        `..strokeWidth = ${fx(st.strokeWidth)}`,
        `..color = const ${dartColor(stroke)}`,
      ];
      if (CAPS[st.lineCap]) p.push(`..strokeCap = ${CAPS[st.lineCap]}`);
      if (JOINS[st.lineJoin]) p.push(`..strokeJoin = ${JOINS[st.lineJoin]}`);
      if (st.lineJoin === "miter" && st.miterLimit !== 4) {
        p.push(`..strokeMiterLimit = ${fx(st.miterLimit)}`);
      }
      body.push(`    canvas.drawPath(`);
      body.push(`      ${name},`);
      body.push(`      ${p.join("\n        ")},`);
      body.push(`    );`);
    }
    if (transformed) body.push("    canvas.restore();");
  });
  if (drawn === 0) {
    return { ok: false, error: "Every shape has fill and stroke set to none." };
  }

  const [vx, vy, vw, vh] = vb;
  const fit = [
    `    // Scale the ${fx(vw)} × ${fx(vh)} viewBox to fit, centred (like SVG's default preserveAspectRatio).`,
    `    final scale = math.min(size.width / ${fx(vw)}, size.height / ${fx(vh)});`,
    `    canvas.translate((size.width - ${fx(vw)} * scale) / 2, (size.height - ${fx(vh)} * scale) / 2);`,
    "    canvas.scale(scale);",
  ];
  // The viewBox keeps at least 4 decimals: a 0 0 0.4 0.4 viewBox rounded to
  // the coordinate precision could become 0 and divide by zero.
  if (vx !== 0 || vy !== 0)
    fit.push(`    canvas.translate(${fx(-vx)}, ${fx(-vy)});`);

  const imports = ["import 'dart:math' as math;"];
  if (usesTransform) imports.push("import 'dart:typed_data';");
  imports.push("", "import 'package:flutter/widgets.dart';");

  const code = [
    ...imports,
    "",
    `/// Generated from SVG by DevPenh (devpenh.com).`,
    `/// Usage: CustomPaint(size: const Size(${fx(vw)}, ${fx(vh)}), painter: const ${className}())`,
    `class ${className} extends CustomPainter {`,
    `  const ${className}();`,
    "",
    "  @override",
    "  void paint(Canvas canvas, Size size) {",
    ...fit,
    "",
    ...body,
    "  }",
    "",
    "  @override",
    `  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;`,
    "}",
    "",
  ].join("\n");

  return {
    ok: true,
    code,
    warnings: [...warnings],
    viewBox: vb,
    shapeCount: drawn,
  };
}
