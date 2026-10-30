// Converts CSS, hex and Flutter colour notations to each other. Pure and local.
//
// Channels are kept as 8-bit integers, which is what Flutter's toARGB32()
// returns. Flutter turns an opacity into alpha with round(opacity * 255)
// (checked on Flutter 3.47.7 for fromRGBO, withValues and Color.from).

export interface Rgba {
  r: number;
  g: number;
  b: number;
  /** Alpha, 0–255. */
  a: number;
}

export type ParseResult =
  | { ok: true; color: Rgba; format: string; warning?: string }
  | { ok: false; error: string };

export interface ColorOutput {
  label: string;
  code: string;
}

const byte = (n: number) => Math.min(255, Math.max(0, Math.round(n)));

function hexPairs(hex: string): number[] {
  const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
  const out: number[] = [];
  for (let i = 0; i < full.length; i += 2) {
    out.push(parseInt(full.slice(i, i + 2), 16));
  }
  return out;
}

/** A CSS number, percentage or (for alpha) fraction. */
function channel(token: string, max: number): number | null {
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+))(%?)$/.exec(token);
  if (!m) return null;
  const n = Number(m[1]);
  return m[2] ? (n / 100) * max : n;
}

function alphaValue(token: string | undefined): number | null {
  if (token === undefined) return 255;
  const v = channel(token, 1);
  return v === null ? null : byte(Math.min(1, Math.max(0, v)) * 255);
}

/** Splits "a, b, c" or "a b c / d" into tokens. */
function args(body: string): string[] {
  return body
    .replace(/\//g, " / ")
    .split(/[\s,]+/)
    .filter(Boolean);
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  // CSS Color 4 algorithm: s and l in 0–1, h in degrees.
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  // Trim float noise first: 0.8333… * 255 is 212.4999… in floating point but
  // 212.5 exactly, which browsers round to 213.
  const to8 = (n: number) => byte(Number((n * 255).toFixed(6)));
  return [to8(f(0)), to8(f(8)), to8(f(4))];
}

function rgbToHsl({ r, g, b }: Rgba): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, Math.round(l * 100)];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h =
    max === rn
      ? ((gn - bn) / d) % 6
      : max === gn
        ? (bn - rn) / d + 2
        : (rn - gn) / d + 4;
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  return [h, Math.round(s * 100), Math.round(l * 100)];
}

const HEX_FORMATS: Record<number, string> = {
  3: "Hex #RGB",
  4: "Hex #RGBA",
  6: "Hex #RRGGBB",
  8: "Hex #RRGGBBAA",
};

export function parseColor(input: string): ParseResult {
  const text = input.trim().replace(/;$/, "").trim();
  if (text === "") return { ok: false, error: "Enter a colour." };
  const lower = text.toLowerCase();

  // Flutter: Color(0xAARRGGBB), optionally const, or a bare 0x literal.
  const flutterHex =
    /^(?:const\s+)?(?:color\s*\(\s*)?0x([0-9a-f]+)\s*\)?$/.exec(lower);
  if (flutterHex) {
    const digits = flutterHex[1];
    if (digits.length === 8) {
      const [a, r, g, b] = hexPairs(digits);
      return {
        ok: true,
        color: { r, g, b, a },
        format: "Flutter Color(0xAARRGGBB)",
      };
    }
    if (digits.length === 6) {
      const [r, g, b] = hexPairs(digits);
      return {
        ok: true,
        color: { r, g, b, a: 0 },
        format: "Flutter Color(0xRRGGBB)",
        warning: `Flutter reads 0x${digits.toUpperCase()} as 0x00${digits.toUpperCase()}: alpha 0, fully transparent. Use 0xFF${digits.toUpperCase()} for an opaque colour.`,
      };
    }
    return {
      ok: false,
      error: "A Flutter colour literal has 8 hex digits: 0xAARRGGBB.",
    };
  }

  // Flutter constructors.
  const ctor = /^(?:const\s+)?color\.(fromargb|fromrgbo)\s*\(([^)]*)\)$/.exec(
    lower,
  );
  if (ctor) {
    const parts = ctor[2]
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length !== 4 || parts.some((p) => !/^\d*\.?\d+$/.test(p))) {
      return {
        ok: false,
        error: `Color.${ctor[1] === "fromargb" ? "fromARGB" : "fromRGBO"} takes four numbers.`,
      };
    }
    const n = parts.map(Number);
    if (ctor[1] === "fromargb") {
      const [a, r, g, b] = n;
      if (n.some((v) => !Number.isInteger(v) || v > 255)) {
        return {
          ok: false,
          error: "Color.fromARGB takes integers from 0 to 255.",
        };
      }
      return {
        ok: true,
        color: { r, g, b, a },
        format: "Flutter Color.fromARGB",
      };
    }
    const [r, g, b, o] = n;
    if ([r, g, b].some((v) => !Number.isInteger(v) || v > 255) || o > 1) {
      return {
        ok: false,
        error:
          "Color.fromRGBO takes red, green and blue from 0 to 255 and an opacity from 0.0 to 1.0.",
      };
    }
    return {
      ok: true,
      color: { r, g, b, a: byte(o * 255) },
      format: "Flutter Color.fromRGBO",
    };
  }

  // CSS / design-tool hex: #RGB, #RGBA, #RRGGBB, #RRGGBBAA.
  const hex = /^#?([0-9a-f]+)$/.exec(lower);
  if (hex && [3, 4, 6, 8].includes(hex[1].length)) {
    const [r, g, b, a = 255] = hexPairs(hex[1]);
    return {
      ok: true,
      color: { r, g, b, a },
      format: HEX_FORMATS[hex[1].length],
      warning:
        hex[1].length === 8
          ? "Read as #RRGGBBAA, the CSS and Figma order (alpha last). For Android-style AARRGGBB (alpha first), type it as 0x" +
            hex[1].toUpperCase() +
            "."
          : undefined,
    };
  }
  if (hex) {
    return {
      ok: false,
      error: "A hex colour has 3, 4, 6 or 8 digits, for example #1E88E5.",
    };
  }

  const fn = /^(rgba?|hsla?)\s*\(([^)]*)\)$/.exec(lower);
  if (fn) {
    const tokens = args(fn[2]);
    const slash = tokens.indexOf("/");
    const main = slash === -1 ? tokens : tokens.slice(0, slash);
    let alphaToken = slash === -1 ? undefined : tokens[slash + 1];
    if (slash === -1 && main.length === 4) alphaToken = main.pop();
    if (main.length !== 3 || (slash !== -1 && tokens.length !== slash + 2)) {
      return {
        ok: false,
        error: `${fn[1]}() needs three values and an optional alpha.`,
      };
    }
    const a = alphaValue(alphaToken);
    if (a === null)
      return { ok: false, error: "The alpha value is not a number." };

    if (fn[1].startsWith("rgb")) {
      const vals = main.map((t) => channel(t, 255));
      if (vals.some((v) => v === null)) {
        return {
          ok: false,
          error: "rgb() values must be numbers or percentages.",
        };
      }
      const [r, g, b] = (vals as number[]).map(byte);
      return { ok: true, color: { r, g, b, a }, format: "CSS rgb()" };
    }
    const h = Number(main[0].replace(/deg$/, ""));
    const s = channel(main[1], 1);
    const l = channel(main[2], 1);
    if (!Number.isFinite(h) || s === null || l === null) {
      return {
        ok: false,
        error: "hsl() needs a hue in degrees and two percentages.",
      };
    }
    const [r, g, b] = hslToRgb(
      ((h % 360) + 360) % 360,
      Math.min(1, Math.max(0, main[1].endsWith("%") ? s : s / 100)),
      Math.min(1, Math.max(0, main[2].endsWith("%") ? l : l / 100)),
    );
    return { ok: true, color: { r, g, b, a }, format: "CSS hsl()" };
  }

  // hasOwn: "constructor" or "__proto__" must not match Object.prototype.
  const named = Object.hasOwn(CSS_NAMED_COLORS, lower)
    ? CSS_NAMED_COLORS[lower]
    : undefined;
  if (named !== undefined) {
    if (lower === "transparent") {
      return {
        ok: true,
        color: { r: 0, g: 0, b: 0, a: 0 },
        format: "CSS name",
      };
    }
    const [r, g, b] = hexPairs(named);
    return { ok: true, color: { r, g, b, a: 255 }, format: "CSS name" };
  }

  return {
    ok: false,
    error:
      "Not a colour this tool understands. Try #1E88E5, rgb(30 136 229), hsl(208 79% 51%), Color(0xFF1E88E5) or a CSS name such as teal.",
  };
}

const hex2 = (n: number) => n.toString(16).padStart(2, "0").toUpperCase();

/**
 * The shortest decimal (up to 4 places) that Flutter turns back into the same
 * 8-bit value with round(x * 255).
 */
export function unitFraction(value: number): string {
  for (let d = 1; d <= 4; d++) {
    const s = (value / 255).toFixed(d);
    if (Math.round(Number(s) * 255) === value) {
      return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, ".0") : s;
    }
  }
  return (value / 255).toFixed(4);
}

export function formatColor(c: Rgba): ColorOutput[] {
  const argb = `0x${hex2(c.a)}${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`;
  const opaque = `0xFF${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`;
  const alpha = unitFraction(c.a);
  const [h, s, l] = rgbToHsl(c);
  const cssHex =
    `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}` + (c.a === 255 ? "" : hex2(c.a));
  const out: ColorOutput[] = [
    { label: "Flutter Color", code: `Color(${argb})` },
    {
      label: "Color.fromARGB",
      code: `Color.fromARGB(${c.a}, ${c.r}, ${c.g}, ${c.b})`,
    },
    {
      label: "Color.fromRGBO",
      code: `Color.fromRGBO(${c.r}, ${c.g}, ${c.b}, ${alpha})`,
    },
    {
      label: "Color.from (Flutter 3.27+)",
      code: `Color.from(alpha: ${alpha}, red: ${unitFraction(c.r)}, green: ${unitFraction(c.g)}, blue: ${unitFraction(c.b)})`,
    },
  ];
  if (c.a !== 255) {
    out.push({
      label: "Opacity with withValues",
      code: `Color(${opaque}).withValues(alpha: ${alpha})`,
    });
  }
  out.push(
    { label: "CSS hex", code: cssHex },
    {
      label: "CSS rgb()",
      code:
        c.a === 255
          ? `rgb(${c.r} ${c.g} ${c.b})`
          : `rgb(${c.r} ${c.g} ${c.b} / ${alpha})`,
    },
    {
      label: "CSS hsl() (rounded)",
      code:
        c.a === 255
          ? `hsl(${h} ${s}% ${l}%)`
          : `hsl(${h} ${s}% ${l}% / ${alpha})`,
    },
    { label: "Android XML (#AARRGGBB)", code: `#${argb.slice(2)}` },
  );
  return out;
}

/** CSS Color Module Level 4 named colours (sRGB hex). */
export const CSS_NAMED_COLORS: Record<string, string> = {
  aliceblue: "f0f8ff",
  antiquewhite: "faebd7",
  aqua: "00ffff",
  aquamarine: "7fffd4",
  azure: "f0ffff",
  beige: "f5f5dc",
  bisque: "ffe4c4",
  black: "000000",
  blanchedalmond: "ffebcd",
  blue: "0000ff",
  blueviolet: "8a2be2",
  brown: "a52a2a",
  burlywood: "deb887",
  cadetblue: "5f9ea0",
  chartreuse: "7fff00",
  chocolate: "d2691e",
  coral: "ff7f50",
  cornflowerblue: "6495ed",
  cornsilk: "fff8dc",
  crimson: "dc143c",
  cyan: "00ffff",
  darkblue: "00008b",
  darkcyan: "008b8b",
  darkgoldenrod: "b8860b",
  darkgray: "a9a9a9",
  darkgreen: "006400",
  darkgrey: "a9a9a9",
  darkkhaki: "bdb76b",
  darkmagenta: "8b008b",
  darkolivegreen: "556b2f",
  darkorange: "ff8c00",
  darkorchid: "9932cc",
  darkred: "8b0000",
  darksalmon: "e9967a",
  darkseagreen: "8fbc8f",
  darkslateblue: "483d8b",
  darkslategray: "2f4f4f",
  darkslategrey: "2f4f4f",
  darkturquoise: "00ced1",
  darkviolet: "9400d3",
  deeppink: "ff1493",
  deepskyblue: "00bfff",
  dimgray: "696969",
  dimgrey: "696969",
  dodgerblue: "1e90ff",
  firebrick: "b22222",
  floralwhite: "fffaf0",
  forestgreen: "228b22",
  fuchsia: "ff00ff",
  gainsboro: "dcdcdc",
  ghostwhite: "f8f8ff",
  gold: "ffd700",
  goldenrod: "daa520",
  gray: "808080",
  green: "008000",
  greenyellow: "adff2f",
  grey: "808080",
  honeydew: "f0fff0",
  hotpink: "ff69b4",
  indianred: "cd5c5c",
  indigo: "4b0082",
  ivory: "fffff0",
  khaki: "f0e68c",
  lavender: "e6e6fa",
  lavenderblush: "fff0f5",
  lawngreen: "7cfc00",
  lemonchiffon: "fffacd",
  lightblue: "add8e6",
  lightcoral: "f08080",
  lightcyan: "e0ffff",
  lightgoldenrodyellow: "fafad2",
  lightgray: "d3d3d3",
  lightgreen: "90ee90",
  lightgrey: "d3d3d3",
  lightpink: "ffb6c1",
  lightsalmon: "ffa07a",
  lightseagreen: "20b2aa",
  lightskyblue: "87cefa",
  lightslategray: "778899",
  lightslategrey: "778899",
  lightsteelblue: "b0c4de",
  lightyellow: "ffffe0",
  lime: "00ff00",
  limegreen: "32cd32",
  linen: "faf0e6",
  magenta: "ff00ff",
  maroon: "800000",
  mediumaquamarine: "66cdaa",
  mediumblue: "0000cd",
  mediumorchid: "ba55d3",
  mediumpurple: "9370db",
  mediumseagreen: "3cb371",
  mediumslateblue: "7b68ee",
  mediumspringgreen: "00fa9a",
  mediumturquoise: "48d1cc",
  mediumvioletred: "c71585",
  midnightblue: "191970",
  mintcream: "f5fffa",
  mistyrose: "ffe4e1",
  moccasin: "ffe4b5",
  navajowhite: "ffdead",
  navy: "000080",
  oldlace: "fdf5e6",
  olive: "808000",
  olivedrab: "6b8e23",
  orange: "ffa500",
  orangered: "ff4500",
  orchid: "da70d6",
  palegoldenrod: "eee8aa",
  palegreen: "98fb98",
  paleturquoise: "afeeee",
  palevioletred: "db7093",
  papayawhip: "ffefd5",
  peachpuff: "ffdab9",
  peru: "cd853f",
  pink: "ffc0cb",
  plum: "dda0dd",
  powderblue: "b0e0e6",
  purple: "800080",
  rebeccapurple: "663399",
  red: "ff0000",
  rosybrown: "bc8f8f",
  royalblue: "4169e1",
  saddlebrown: "8b4513",
  salmon: "fa8072",
  sandybrown: "f4a460",
  seagreen: "2e8b57",
  seashell: "fff5ee",
  sienna: "a0522d",
  silver: "c0c0c0",
  skyblue: "87ceeb",
  slateblue: "6a5acd",
  slategray: "708090",
  slategrey: "708090",
  snow: "fffafa",
  springgreen: "00ff7f",
  steelblue: "4682b4",
  tan: "d2b48c",
  teal: "008080",
  thistle: "d8bfd8",
  tomato: "ff6347",
  transparent: "00000000",
  turquoise: "40e0d0",
  violet: "ee82ee",
  wheat: "f5deb3",
  white: "ffffff",
  whitesmoke: "f5f5f5",
  yellow: "ffff00",
  yellowgreen: "9acd32",
};
