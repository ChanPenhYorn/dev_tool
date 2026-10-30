// SVG path data parser. Pure and local.
//
// Parses the full path grammar (SVG 1.1 / SVG 2 "d" attribute) and returns
// absolute commands with smooth curves expanded, so a renderer only needs
// moveTo, lineTo, cubicTo, quadraticBezierTo, arcToPoint and close.

export type Seg =
  | { c: "M"; x: number; y: number }
  | { c: "L"; x: number; y: number }
  | {
      c: "C";
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      x: number;
      y: number;
    }
  | { c: "Q"; x1: number; y1: number; x: number; y: number }
  | {
      c: "A";
      rx: number;
      ry: number;
      rot: number;
      large: boolean;
      sweep: boolean;
      x: number;
      y: number;
    }
  | { c: "Z" };

export class PathError extends Error {
  /** Segments parsed before the error; browsers still draw these. */
  partial: Seg[] = [];
}

const NUMBER = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/g;

/**
 * Numbers in a list such as points="0,0 10-5", where a sign also separates
 * numbers. Non-finite values (1e400) are dropped.
 */
export function numberList(text: string | null): number[] {
  return (
    (text ?? "")
      .match(NUMBER)
      ?.map(Number)
      .filter((n) => Number.isFinite(n)) ?? []
  );
}

const ARG_COUNT: Record<string, number> = {
  M: 2,
  L: 2,
  H: 1,
  V: 1,
  C: 6,
  S: 4,
  Q: 4,
  T: 2,
  A: 7,
  Z: 0,
};

class Scanner {
  i = 0;
  constructor(private s: string) {}

  skipSeparators() {
    while (this.i < this.s.length && /[\s,]/.test(this.s[this.i])) this.i++;
  }

  done() {
    this.skipSeparators();
    return this.i >= this.s.length;
  }

  peekCommand(): string | null {
    this.skipSeparators();
    const ch = this.s[this.i];
    return ch && /[MmZzLlHhVvCcSsQqTtAa]/.test(ch) ? ch : null;
  }

  number(): number {
    this.skipSeparators();
    const m = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(
      this.s.slice(this.i),
    );
    if (!m) {
      throw new PathError(
        `Expected a number at position ${this.i + 1}: "${this.s.slice(this.i, this.i + 12)}"`,
      );
    }
    this.i += m[0].length;
    const n = Number(m[0]);
    if (!Number.isFinite(n)) {
      throw new PathError(`Number out of range: "${m[0]}"`);
    }
    return n;
  }

  /** Arc flags are a single 0 or 1 and may be written without separators. */
  flag(): boolean {
    this.skipSeparators();
    const ch = this.s[this.i];
    if (ch !== "0" && ch !== "1") {
      throw new PathError(
        `Expected an arc flag (0 or 1) at position ${this.i + 1}`,
      );
    }
    this.i++;
    return ch === "1";
  }
}

export function parsePathData(d: string): Seg[] {
  const sc = new Scanner(d);
  const out: Seg[] = [];
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  // Reflection points for S and T.
  let lastC: [number, number] | null = null;
  let lastQ: [number, number] | null = null;
  let cmd: string | null = null;

  if (sc.done()) return out;
  if (!/^[Mm]$/.test(sc.peekCommand() ?? "")) {
    throw new PathError(
      'Path data must start with a moveto command ("M" or "m").',
    );
  }

  try {
    parseCommands();
  } catch (e) {
    if (e instanceof PathError) e.partial = out;
    throw e;
  }
  return out;

  function parseCommands() {
    while (!sc.done()) {
      const next = sc.peekCommand();
      if (next) {
        cmd = next;
        sc.i++;
      } else if (cmd === null || cmd === "Z" || cmd === "z") {
        throw new PathError(`Unexpected "${d[sc.i]}" at position ${sc.i + 1}`);
      }
      const c: string = cmd!;
      const up = c.toUpperCase();
      const rel = c !== up;
      const ox = rel ? cx : 0;
      const oy = rel ? cy : 0;

      if (up === "Z") {
        out.push({ c: "Z" });
        cx = sx;
        cy = sy;
        lastC = lastQ = null;
        continue;
      }
      if (ARG_COUNT[up] === undefined)
        throw new PathError(`Unknown command "${c}"`);

      switch (up) {
        case "M": {
          cx = ox + sc.number();
          cy = oy + sc.number();
          sx = cx;
          sy = cy;
          out.push({ c: "M", x: cx, y: cy });
          // Extra coordinate pairs after a moveto are implicit linetos.
          cmd = rel ? "l" : "L";
          lastC = lastQ = null;
          break;
        }
        case "L":
          cx = ox + sc.number();
          cy = oy + sc.number();
          out.push({ c: "L", x: cx, y: cy });
          lastC = lastQ = null;
          break;
        case "H":
          cx = ox + sc.number();
          out.push({ c: "L", x: cx, y: cy });
          lastC = lastQ = null;
          break;
        case "V":
          cy = oy + sc.number();
          out.push({ c: "L", x: cx, y: cy });
          lastC = lastQ = null;
          break;
        case "C": {
          const x1 = ox + sc.number();
          const y1 = oy + sc.number();
          const x2 = ox + sc.number();
          const y2 = oy + sc.number();
          cx = ox + sc.number();
          cy = oy + sc.number();
          out.push({ c: "C", x1, y1, x2, y2, x: cx, y: cy });
          lastC = [x2, y2];
          lastQ = null;
          break;
        }
        case "S": {
          const x1: number = lastC ? 2 * cx - lastC[0] : cx;
          const y1: number = lastC ? 2 * cy - lastC[1] : cy;
          const x2 = ox + sc.number();
          const y2 = oy + sc.number();
          cx = ox + sc.number();
          cy = oy + sc.number();
          out.push({ c: "C", x1, y1, x2, y2, x: cx, y: cy });
          lastC = [x2, y2];
          lastQ = null;
          break;
        }
        case "Q": {
          const x1 = ox + sc.number();
          const y1 = oy + sc.number();
          cx = ox + sc.number();
          cy = oy + sc.number();
          out.push({ c: "Q", x1, y1, x: cx, y: cy });
          lastQ = [x1, y1];
          lastC = null;
          break;
        }
        case "T": {
          const x1: number = lastQ ? 2 * cx - lastQ[0] : cx;
          const y1: number = lastQ ? 2 * cy - lastQ[1] : cy;
          cx = ox + sc.number();
          cy = oy + sc.number();
          out.push({ c: "Q", x1, y1, x: cx, y: cy });
          lastQ = [x1, y1];
          lastC = null;
          break;
        }
        case "A": {
          const rx = Math.abs(sc.number());
          const ry = Math.abs(sc.number());
          const rot = sc.number();
          const large = sc.flag();
          const sweep = sc.flag();
          cx = ox + sc.number();
          cy = oy + sc.number();
          out.push({ c: "A", rx, ry, rot, large, sweep, x: cx, y: cy });
          lastC = lastQ = null;
          break;
        }
      }
    }
  }
}

/** Loose bounds from end and control points, for paths without a viewBox. */
export function segBounds(
  segs: Seg[],
): [number, number, number, number] | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const add = (x: number, y: number) => {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  };
  let px = 0;
  let py = 0;
  for (const s of segs) {
    if (s.c === "Z") continue;
    if (s.c === "C") {
      add(s.x1, s.y1);
      add(s.x2, s.y2);
    } else if (s.c === "Q") {
      add(s.x1, s.y1);
    } else if (s.c === "A") {
      // The arc can bulge up to its radii beyond the chord.
      const r = Math.max(s.rx, s.ry);
      add(Math.min(px, s.x) - r, Math.min(py, s.y) - r);
      add(Math.max(px, s.x) + r, Math.max(py, s.y) + r);
    }
    add(s.x, s.y);
    px = s.x;
    py = s.y;
  }
  return minX === Infinity ? null : [minX, minY, maxX - minX, maxY - minY];
}
