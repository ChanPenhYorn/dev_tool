// Unix timestamp conversion. JavaScript Dates have millisecond precision,
// so microsecond and nanosecond inputs are truncated to milliseconds.

export type Unit = "s" | "ms" | "us" | "ns";

export const UNIT_LABELS: Record<Unit, string> = {
  s: "seconds",
  ms: "milliseconds",
  us: "microseconds",
  ns: "nanoseconds",
};

const PER_MS: Record<Unit, number> = {
  s: 1 / 1000,
  ms: 1,
  us: 1000,
  ns: 1_000_000,
};

/** ECMAScript Date range: ±8.64e15 ms from the epoch. */
const MAX_MS = 8.64e15;

/**
 * Guesses the unit from the number of integer digits. Present-day values
 * have 10 digits in seconds, 13 in ms, 16 in µs and 19 in ns; the cut-offs
 * sit between those so dates from ~1973 to ~5138 are classified correctly.
 */
export function detectUnit(value: string): Unit {
  const digits = value.replace(/^-/, "").split(".")[0].length;
  if (digits <= 11) return "s";
  if (digits <= 14) return "ms";
  if (digits <= 17) return "us";
  return "ns";
}

export type ToDateResult =
  | { ok: true; date: Date; unit: Unit; truncated: boolean }
  | { ok: false; error: string };

export function timestampToDate(
  input: string,
  unit: Unit | "auto",
): ToDateResult {
  const text = input.trim().replace(/[_,\s]/g, "");
  if (text === "") return { ok: false, error: "Enter a Unix timestamp." };
  if (!/^-?\d+(\.\d+)?$/.test(text)) {
    return {
      ok: false,
      error: "A Unix timestamp must be a number, e.g. 1700000000.",
    };
  }
  const resolved = unit === "auto" ? detectUnit(text) : unit;

  // Use BigInt for the integer part so 19-digit nanosecond values keep
  // their precision before being scaled down to milliseconds.
  const [intPart, fracPart = ""] = text.split(".");
  let ms: number;
  let truncated = false;
  if (resolved === "us" || resolved === "ns") {
    const big = BigInt(intPart);
    const div = BigInt(PER_MS[resolved]);
    const rest = big % div !== BigInt(0) || /[1-9]/.test(fracPart);
    // Round toward negative infinity, so -1500 µs is .998, not .999: the
    // shown millisecond must not be later than the instant.
    ms = Number(big / div) - (rest && intPart.startsWith("-") ? 1 : 0);
    truncated = rest || fracPart !== "";
  } else if (resolved === "s" && fracPart !== "") {
    // Scale the digits rather than the float, so 1.005 s is 1005 ms.
    const sign = intPart.startsWith("-") ? -1 : 1;
    ms =
      Number(intPart) * 1000 +
      sign * Number(fracPart.padEnd(3, "0").slice(0, 3));
    truncated = /[1-9]/.test(fracPart.slice(3));
    if (truncated && sign < 0) ms -= 1;
  } else {
    ms = Number(text) / PER_MS[resolved];
    if (!Number.isInteger(ms)) {
      truncated = true;
      ms = Math.floor(ms);
    }
  }

  if (!Number.isFinite(ms) || Math.abs(ms) > MAX_MS) {
    return {
      ok: false,
      error:
        "That timestamp is outside the range a JavaScript Date can represent.",
    };
  }
  return { ok: true, date: new Date(ms), unit: resolved, truncated };
}

export function dateToTimestamps(date: Date): { s: number; ms: number } {
  const ms = date.getTime();
  return { s: Math.floor(ms / 1000), ms };
}

export type ParseDateResult =
  { ok: true; date: Date; assumedUtc: boolean } | { ok: false; error: string };

/**
 * Parses an ISO 8601 date or date-time. A date-time without an offset is
 * interpreted in the chosen zone ("utc" or the browser's "local" zone);
 * we do not fall back to Date.parse for other formats because its
 * behaviour is implementation-defined.
 */
export function parseIsoDate(
  input: string,
  zone: "utc" | "local",
): ParseDateResult {
  const text = input.trim();
  const m =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/i.exec(
      text,
    );
  if (!m) {
    return {
      ok: false,
      error:
        "Use ISO 8601, e.g. 2024-03-15, 2024-03-15T09:30:00Z or 2024-03-15 09:30:00+07:00.",
    };
  }
  const [, y, mo, d, h = "0", mi = "0", s = "0", frac = "0", offset] = m;
  const ms = Number(frac.padEnd(3, "0").slice(0, 3));
  const parts = [
    Number(y),
    Number(mo) - 1,
    Number(d),
    Number(h),
    Number(mi),
    Number(s),
    ms,
  ] as const;

  if (
    Number(mo) < 1 ||
    Number(mo) > 12 ||
    Number(d) < 1 ||
    Number(d) > 31 ||
    Number(h) > 23 ||
    Number(mi) > 59 ||
    Number(s) > 59 ||
    (offset && !/^z$/i.test(offset) && !validOffset(offset))
  ) {
    return {
      ok: false,
      error: "One of the date or time fields is out of range.",
    };
  }

  let date: Date;
  let assumedUtc = false;
  if (offset) {
    const base = utcTime(parts);
    let offMin = 0;
    if (offset.toUpperCase() !== "Z") {
      const sign = offset[0] === "-" ? -1 : 1;
      const digits = offset.slice(1).replace(":", "");
      offMin =
        sign * (Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2)));
    }
    date = new Date(base - offMin * 60_000);
  } else if (zone === "utc") {
    date = new Date(utcTime(parts));
    assumedUtc = true;
  } else {
    date = new Date(2000, 0, 1);
    date.setFullYear(parts[0], parts[1], parts[2]);
    date.setHours(parts[3], parts[4], parts[5], parts[6]);
  }

  // Reject dates like 2023-02-30 that Date silently rolls over.
  const check = offset || zone === "utc" ? new Date(utcTime(parts)) : date;
  const dayOk =
    offset || zone === "utc"
      ? check.getUTCDate() === Number(d)
      : check.getDate() === Number(d);
  if (Number.isNaN(date.getTime()) || !dayOk) {
    return { ok: false, error: "That calendar date does not exist." };
  }
  return { ok: true, date, assumedUtc };
}

type DateParts = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

/** Like Date.UTC, but years 0-99 are not mapped to 1900-1999. */
function utcTime([y, mo, d, h, mi, s, ms]: DateParts): number {
  const date = new Date(0);
  date.setUTCFullYear(y, mo, d);
  date.setUTCHours(h, mi, s, ms);
  return date.getTime();
}

/** An offset like +07:00 or -0530 with hours 0-23 and minutes 0-59. */
function validOffset(offset: string): boolean {
  const digits = offset.slice(1).replace(":", "");
  return Number(digits.slice(0, 2)) <= 23 && Number(digits.slice(2)) <= 59;
}

/** Formats an offset in minutes east of UTC as "+07:00". */
export function formatOffset(minutesEast: number): string {
  const sign = minutesEast >= 0 ? "+" : "-";
  const abs = Math.abs(minutesEast);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

/** Years as toISOString writes them: 4 digits, or signed 6 outside 0-9999. */
function formatYear(year: number): string {
  if (year >= 0 && year <= 9999) return String(year).padStart(4, "0");
  return (year < 0 ? "-" : "+") + String(Math.abs(year)).padStart(6, "0");
}

/** ISO 8601 in the browser's local zone with explicit offset. */
export function toLocalIso(date: Date): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  const offset = formatOffset(-date.getTimezoneOffset());
  return (
    `${formatYear(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}` +
    offset
  );
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
];

/** Human relative time such as "3 hours ago" or "in 2 days" (approximate). */
export function relativeTime(date: Date, now: Date): string {
  const diff = Math.round((date.getTime() - now.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, secs] of UNITS) {
    if (Math.abs(diff) >= secs || unit === "second") {
      return rtf.format(Math.round(diff / secs), unit);
    }
  }
  return "";
}
