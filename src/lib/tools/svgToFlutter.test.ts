import { describe, expect, it } from "vitest";
import { parseTransform, svgToFlutter } from "./svgToFlutter";

const OPTS = { className: "IconPainter", precision: 3 };

function convert(svg: string) {
  const r = svgToFlutter(svg, OPTS);
  if (!r.ok) throw new Error(r.error);
  return r;
}

const wrap = (inner: string, attrs = 'viewBox="0 0 24 24"') =>
  `<svg xmlns="http://www.w3.org/2000/svg" ${attrs}>${inner}</svg>`;

describe("svgToFlutter", () => {
  it("generates a CustomPainter that fits the viewBox", () => {
    const r = convert(wrap('<path d="M2 2h20v20H2z" fill="#1E88E5"/>'));
    expect(r.code).toContain("class IconPainter extends CustomPainter {");
    expect(r.code).toContain(
      "final scale = math.min(size.width / 24, size.height / 24);",
    );
    expect(r.code).toContain("..moveTo(2, 2)");
    expect(r.code).toContain("..close();");
    expect(r.code).toContain("Paint()..color = const Color(0xFF1E88E5)");
    expect(r.code).not.toContain("dart:typed_data");
    expect(r.viewBox).toEqual([0, 0, 24, 24]);
    expect(r.shapeCount).toBe(1);
  });

  it("accepts bare path data, filled black by default", () => {
    const r = convert("M0 0L10 0L10 10z");
    expect(r.code).toContain("const Color(0xFF000000)");
    expect(r.viewBox).toEqual([0, 0, 10, 10]);
  });

  it("translates a viewBox with an offset origin", () => {
    const r = convert(wrap('<circle r="5"/>', 'viewBox="-10 -5 20 10"'));
    expect(r.code).toContain("canvas.translate(10, 5);");
  });

  it("falls back to width and height without a viewBox", () => {
    expect(
      convert(wrap('<rect width="5" height="5"/>', 'width="40" height="20"'))
        .viewBox,
    ).toEqual([0, 0, 40, 20]);
  });

  it("emits arcs with Flutter's arcToPoint", () => {
    const r = convert(
      wrap('<path d="M0 0A5 3 30 1 0 10 0" fill="none" stroke="red"/>'),
    );
    expect(r.code).toContain(
      "..arcToPoint(const Offset(10, 0), radius: const Radius.elliptical(5, 3), rotation: 30, largeArc: true, clockwise: false);",
    );
    expect(r.code).toContain("..style = PaintingStyle.stroke");
  });

  it("draws zero-radius arcs as lines", () => {
    expect(
      convert(wrap('<path d="M0 0A0 5 0 0 1 10 0" stroke="red"/>')).code,
    ).toContain("..lineTo(10, 0);");
  });

  it("converts basic shapes", () => {
    const r = convert(
      wrap(
        '<rect x="1" y="1" width="10" height="6" rx="2"/><circle cx="5" cy="5" r="3"/><ellipse cx="5" cy="5" rx="3" ry="2"/><line x1="0" y1="0" x2="5" y2="5" stroke="#000"/><polyline points="0,0 5,5 10,0" fill="none" stroke="#000"/><polygon points="0,0 5,5 10,0"/>',
      ),
    );
    expect(r.shapeCount).toBe(6);
    expect(r.code).toContain("// rect");
    expect(r.code).toContain("const Radius.circular(2)");
    expect(r.code).toContain("const Radius.elliptical(3, 2)");
  });

  it("never fills a <line>", () => {
    const r = convert(
      wrap('<line x1="0" y1="0" x2="5" y2="5" stroke="#000"/>'),
    );
    expect(r.code.match(/drawPath/g)).toHaveLength(1);
    expect(r.code).toContain("PaintingStyle.stroke");
  });

  it("inherits group styles and applies opacity to alpha", () => {
    const r = convert(
      wrap(
        '<g fill="#FF0000" opacity="0.5"><path d="M0 0h5v5z" fill-opacity="0.5"/></g>',
      ),
    );
    // 255 * 0.5 * 0.5 = 63.75, rounds to 64 (0x40).
    expect(r.code).toContain("const Color(0x40FF0000)");
  });

  it("reads inline style declarations", () => {
    const r = convert(
      wrap(
        '<path d="M0 0h5v5z" style="fill:none; stroke: teal; stroke-width: 2; stroke-linecap: round; stroke-linejoin: bevel"/>',
      ),
    );
    expect(r.code).toContain("..strokeWidth = 2");
    expect(r.code).toContain("const Color(0xFF008080)");
    expect(r.code).toContain("StrokeCap.round");
    expect(r.code).toContain("StrokeJoin.bevel");
    expect(r.code.match(/drawPath/g)).toHaveLength(1);
  });

  it("sets evenodd fill type", () => {
    expect(
      convert(wrap('<path fill-rule="evenodd" d="M0 0h10v10H0zM2 2h6v6H2z"/>'))
        .code,
    ).toContain("fillType = PathFillType.evenOdd");
  });

  it("wraps transformed shapes in canvas.transform", () => {
    const r = convert(
      wrap(
        '<g transform="translate(5 5)"><rect width="2" height="2" transform="scale(2)"/></g>',
      ),
    );
    expect(r.code).toContain("import 'dart:typed_data';");
    expect(r.code).toContain(
      "canvas.transform(Float64List.fromList([2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 5, 5, 0, 1]));",
    );
    expect(r.code).toContain("canvas.restore();");
  });

  it("skips hidden and non-rendered elements", () => {
    const r = convert(
      wrap(
        '<defs><path id="a" d="M0 0h1v1z"/></defs><g display="none"><rect width="9" height="9"/></g><path d="M0 0h2v2z"/>',
      ),
    );
    expect(r.shapeCount).toBe(1);
    expect(r.warnings).toEqual([]);
  });

  it("warns about what it cannot convert", () => {
    const r = convert(
      wrap(
        '<style>.a{fill:red}</style><text>Hi</text><use href="#x"/><path class="a" d="M0 0h2v2z" fill="url(#g) blue"/><path d="M0 0h1v1z" fill="currentColor"/><image href="x.png"/>',
      ),
    );
    const all = r.warnings.join("\n");
    expect(all).toMatch(/<style> blocks/);
    expect(all).toMatch(/Text is not converted/);
    expect(all).toMatch(/<use>/);
    expect(all).toMatch(/class attributes/);
    expect(all).toMatch(/Gradient/);
    expect(all).toMatch(/currentColor/);
    expect(all).toMatch(/<image> is not supported/);
    // The gradient's fallback colour is used.
    expect(r.code).toContain("const Color(0xFF0000FF)");
  });

  it("reports malformed input", () => {
    expect(svgToFlutter("", OPTS).ok).toBe(false);
    const bad = svgToFlutter("<svg><path></svg>", OPTS);
    expect(bad.ok === false && bad.error).toMatch(/well-formed/);
    const empty = svgToFlutter(wrap('<path d="M0 0h1" fill="none"/>'), OPTS);
    expect(empty.ok === false && empty.error).toMatch(/none/);
    const path = svgToFlutter("M0 0 L", OPTS);
    expect(path.ok === false && path.error).toMatch(/Expected a number/);
  });

  it("falls back to a valid class name", () => {
    const r = svgToFlutter("M0 0h1v1z", {
      className: "bad name",
      precision: 2,
    });
    expect(r.ok && r.code).toContain("class SvgPainter extends");
  });

  it("rounds numbers to the requested precision", () => {
    const r = svgToFlutter("M0.123456 0L1 1", { className: "P", precision: 2 });
    expect(r.ok && r.code).toContain("..moveTo(0.12, 0)");
  });
});

describe("svgToFlutter: review fixes (2026-10-30)", () => {
  it("splits numbers separated only by a sign", () => {
    const r = convert(wrap('<polygon points="0,0 10-5 10,10"/>'));
    expect(r.code).toContain("..lineTo(10, -5)");
  });

  it("reads sign-separated transform arguments", () => {
    const r = convert(
      wrap('<rect width="2" height="2" transform="translate(10-5)"/>'),
    );
    expect(r.warnings).toEqual([]);
    expect(r.code).toContain("0, 0, 1, 0, 10, -5, 0, 1]");
  });

  it("rejects numbers Dart cannot represent", () => {
    const path = svgToFlutter(wrap('<path d="M1e400 0L1 1"/>'), OPTS);
    expect(path.ok).toBe(false);
    const huge = svgToFlutter(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1e400" height="10"><rect width="5" height="5"/></svg>',
      OPTS,
    );
    expect(huge.ok && huge.code).not.toMatch(/Infinity|NaN/);
  });

  it("keeps ids on one comment line", () => {
    const r = convert(
      wrap('<rect id="x&#10;}&#10;void boom() {" width="5" height="5"/>'),
    );
    expect(r.code).toContain("// rect#x___void_boom");
    expect(r.code).not.toContain("void boom");
  });

  it("keeps small transforms and stroke widths at low precision", () => {
    const r = svgToFlutter(
      wrap(
        '<g transform="scale(0.1)"><path d="M0 0h50v50z" fill="none" stroke="#000" stroke-width="0.4"/></g>',
      ),
      { className: "P", precision: 0 },
    );
    expect(r.ok && r.code).toContain("[0.1, 0, 0, 0, 0, 0.1,");
    expect(r.ok && r.code).toContain("..strokeWidth = 0.4");
  });

  it("inherits visibility, so a visible child of a hidden group is drawn", () => {
    const r = convert(
      wrap(
        '<g visibility="hidden"><path visibility="visible" d="M0 0h9v9z"/><path d="M0 0h2v2z"/></g>',
      ),
    );
    expect(r.shapeCount).toBe(1);
  });

  it("warns about nested svg, group opacity and percentages", () => {
    const r = convert(
      wrap(
        '<svg x="5"><rect width="2" height="2"/></svg><g opacity="0.5"><rect width="2" height="2"/><rect width="50%" height="2"/></g>',
      ),
    );
    const all = r.warnings.join("\n");
    expect(all).toMatch(/Nested <svg>/);
    expect(all).toMatch(/Group opacity/);
    expect(all).toMatch(/Percentage lengths/);
  });

  it("draws a path up to its first error, like browsers", () => {
    const r = convert(wrap('<path d="M0 0L10 0L10 10X"/>'));
    expect(r.code).toContain("..lineTo(10, 10)");
    expect(r.warnings.join()).toMatch(/cut short/);
  });

  it("does not treat Object.prototype names as colours", () => {
    const r = convert(
      wrap(
        '<rect width="5" height="5" fill="constructor"/><rect width="2" height="2"/>',
      ),
    );
    expect(r.shapeCount).toBe(1);
    expect(r.warnings.join()).toMatch(/Unknown colour "constructor"/);
  });
});

describe("parseTransform", () => {
  it("composes left to right", () => {
    const m = parseTransform("translate(10 0) scale(2)");
    expect(m).toEqual([2, 0, 0, 2, 10, 0]);
  });

  it("rotates around a point", () => {
    const m = parseTransform("rotate(90 10 10)").map(
      (v) => Math.round(v * 1e9) / 1e9,
    );
    expect(m).toEqual([0, 1, -1, 0, 20, 0]);
  });

  it("rejects unknown functions", () => {
    expect(() => parseTransform("perspective(3)")).toThrow(/Unsupported/);
  });
});

describe("audit regressions", () => {
  it("draws an <svg> pasted from HTML without xmlns", () => {
    const r = convert(
      '<svg viewBox="0 0 10 10"><rect width="5" height="5"/></svg>',
    );
    expect(r.code).toContain("..lineTo(5, 5)");
  });

  it("does not round a small viewBox to zero", () => {
    const r = svgToFlutter(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 0.4 0.4"><rect width="0.2" height="0.2"/></svg>',
      { className: "IconPainter", precision: 0 },
    );
    if (!r.ok) throw new Error(r.error);
    expect(r.code).not.toMatch(/size\.width \/ 0[,)]/);
    expect(r.code).toContain("size.width / 0.4");
  });

  it("does not name the painter after a Flutter type it uses", () => {
    for (const name of ["Path", "Paint", "Canvas", "Size"]) {
      const r = svgToFlutter(wrap('<path d="M0 0h1v1z"/>'), {
        className: name,
        precision: 2,
      });
      if (!r.ok) throw new Error(r.error);
      expect(r.code).toContain(`class ${name}Painter extends CustomPainter`);
    }
  });
});
