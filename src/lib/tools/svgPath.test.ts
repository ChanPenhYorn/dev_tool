import { describe, expect, it } from "vitest";
import { parsePathData, segBounds } from "./svgPath";

describe("parsePathData", () => {
  it("converts relative commands and H/V to absolute", () => {
    expect(parsePathData("m10 10 h5 v5 l-5 0 z")).toEqual([
      { c: "M", x: 10, y: 10 },
      { c: "L", x: 15, y: 10 },
      { c: "L", x: 15, y: 15 },
      { c: "L", x: 10, y: 15 },
      { c: "Z" },
    ]);
  });

  it("treats extra pairs after a moveto as linetos", () => {
    expect(parsePathData("M0 0 10 0 10 10")).toEqual([
      { c: "M", x: 0, y: 0 },
      { c: "L", x: 10, y: 0 },
      { c: "L", x: 10, y: 10 },
    ]);
    expect(parsePathData("m5 5 1 1").at(-1)).toEqual({ c: "L", x: 6, y: 6 });
  });

  it("reads compact numbers", () => {
    expect(parsePathData("M10-5l.5.5-1e1-1.5E0")).toEqual([
      { c: "M", x: 10, y: -5 },
      { c: "L", x: 10.5, y: -4.5 },
      { c: "L", x: 0.5, y: -6 },
    ]);
  });

  it("expands S and T with reflected control points", () => {
    const segs = parsePathData("M0 0 C10 0 20 10 30 10 S50 20 60 10");
    expect(segs[2]).toEqual({
      c: "C",
      x1: 40,
      y1: 10,
      x2: 50,
      y2: 20,
      x: 60,
      y: 10,
    });
    const q = parsePathData("M0 0 Q10 10 20 0 T40 0");
    expect(q[2]).toEqual({ c: "Q", x1: 30, y1: -10, x: 40, y: 0 });
    // S without a preceding curve uses the current point.
    expect(parsePathData("M5 5 S10 10 20 20")[1]).toEqual({
      c: "C",
      x1: 5,
      y1: 5,
      x2: 10,
      y2: 10,
      x: 20,
      y: 20,
    });
  });

  it("reads arc flags written without separators", () => {
    expect(parsePathData("M0 0a10 10 0 0110 10")[1]).toEqual({
      c: "A",
      rx: 10,
      ry: 10,
      rot: 0,
      large: false,
      sweep: true,
      x: 10,
      y: 10,
    });
  });

  it("returns to the subpath start after Z", () => {
    expect(parsePathData("M10 10 L20 10 Z l5 5").at(-1)).toEqual({
      c: "L",
      x: 15,
      y: 15,
    });
  });

  it("reports errors with a position", () => {
    expect(() => parsePathData("L10 10")).toThrow(/must start with a moveto/);
    expect(() => parsePathData("M10 10 L20")).toThrow(/position/);
    expect(() => parsePathData("M0 0 A10 10 0 2 1 5 5")).toThrow(/arc flag/);
    expect(parsePathData("  ")).toEqual([]);
  });
});

describe("segBounds", () => {
  it("covers end and control points", () => {
    expect(segBounds(parsePathData("M10 20 C0 0 50 0 40 30"))).toEqual([
      0, 0, 50, 30,
    ]);
    expect(segBounds([])).toBeNull();
  });
});
