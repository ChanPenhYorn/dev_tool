import { describe, expect, it } from "vitest";
import {
  dateToTimestamps,
  detectUnit,
  formatOffset,
  parseIsoDate,
  relativeTime,
  timestampToDate,
  toLocalIso,
} from "./timestamp";

describe("detectUnit", () => {
  it("classifies by digit count", () => {
    expect(detectUnit("1700000000")).toBe("s");
    expect(detectUnit("1700000000123")).toBe("ms");
    expect(detectUnit("1700000000123456")).toBe("us");
    expect(detectUnit("1700000000123456789")).toBe("ns");
    expect(detectUnit("0")).toBe("s");
    expect(detectUnit("-86400")).toBe("s");
  });
});

describe("timestampToDate", () => {
  it("converts seconds and milliseconds", () => {
    const s = timestampToDate("1700000000", "auto");
    expect(s.ok && s.date.toISOString()).toBe("2023-11-14T22:13:20.000Z");
    const ms = timestampToDate("1700000000123", "auto");
    expect(ms.ok && ms.date.toISOString()).toBe("2023-11-14T22:13:20.123Z");
  });

  it("respects an explicit unit override", () => {
    const res = timestampToDate("1700000000", "ms");
    expect(res.ok && res.date.toISOString()).toBe("1970-01-20T16:13:20.000Z");
  });

  it("keeps nanosecond precision down to milliseconds and flags truncation", () => {
    const res = timestampToDate("1700000000123456789", "auto");
    expect(res.ok && res.date.toISOString()).toBe("2023-11-14T22:13:20.123Z");
    expect(res.ok && res.truncated).toBe(true);
    expect(res.ok && res.unit).toBe("ns");
  });

  it("handles negative, fractional and separated input", () => {
    expect(timestampToDate("-86400", "auto")).toMatchObject({ ok: true });
    const neg = timestampToDate("-86400", "s");
    expect(neg.ok && neg.date.toISOString()).toBe("1969-12-31T00:00:00.000Z");
    const frac = timestampToDate("1700000000.5", "s");
    expect(frac.ok && frac.date.toISOString()).toBe("2023-11-14T22:13:20.500Z");
    const sep = timestampToDate("1_700_000_000", "auto");
    expect(sep.ok && sep.date.getTime()).toBe(1700000000000);
  });

  it("rejects non-numeric and out-of-range input", () => {
    expect(timestampToDate("abc", "auto").ok).toBe(false);
    expect(timestampToDate("", "auto").ok).toBe(false);
    expect(timestampToDate("99999999999999999", "ms").ok).toBe(false);
  });
});

describe("parseIsoDate", () => {
  it("honours explicit offsets", () => {
    const z = parseIsoDate("2024-03-15T09:30:00Z", "local");
    expect(z.ok && z.date.toISOString()).toBe("2024-03-15T09:30:00.000Z");
    const plus7 = parseIsoDate("2024-03-15 09:30:00+07:00", "utc");
    expect(plus7.ok && plus7.date.toISOString()).toBe(
      "2024-03-15T02:30:00.000Z",
    );
    const compact = parseIsoDate("2024-03-15T09:30-0530", "utc");
    expect(compact.ok && compact.date.toISOString()).toBe(
      "2024-03-15T15:00:00.000Z",
    );
  });

  it("applies the chosen zone when no offset is given", () => {
    const utc = parseIsoDate("2024-03-15", "utc");
    expect(utc.ok && utc.date.toISOString()).toBe("2024-03-15T00:00:00.000Z");
    expect(utc.ok && utc.assumedUtc).toBe(true);
    const local = parseIsoDate("2024-03-15T10:00:00", "local");
    expect(local.ok && local.date.getHours()).toBe(10);
  });

  it("keeps milliseconds", () => {
    const res = parseIsoDate("2024-03-15T09:30:00.1234Z", "utc");
    expect(res.ok && res.date.getUTCMilliseconds()).toBe(123);
  });

  it("rejects impossible dates and non-ISO formats", () => {
    expect(parseIsoDate("2023-02-30", "utc").ok).toBe(false);
    expect(parseIsoDate("2024-13-01", "utc").ok).toBe(false);
    expect(parseIsoDate("03/15/2024", "utc").ok).toBe(false);
    expect(parseIsoDate("2024-02-29", "utc").ok).toBe(true);
  });
});

describe("helpers", () => {
  it("dateToTimestamps floors seconds", () => {
    expect(dateToTimestamps(new Date(-1500))).toEqual({ s: -2, ms: -1500 });
  });

  it("formatOffset", () => {
    expect(formatOffset(420)).toBe("+07:00");
    expect(formatOffset(-330)).toBe("-05:30");
    expect(formatOffset(0)).toBe("+00:00");
  });

  it("relativeTime", () => {
    const now = new Date("2024-01-01T00:00:00Z");
    expect(relativeTime(new Date("2023-12-31T21:00:00Z"), now)).toBe(
      "3 hours ago",
    );
    expect(relativeTime(new Date("2024-01-03T00:00:00Z"), now)).toBe(
      "in 2 days",
    );
    expect(relativeTime(now, now)).toBe("now");
  });
});

describe("regressions", () => {
  it("scales fractional seconds without float error", () => {
    const r = timestampToDate("1.005", "s");
    expect(r.ok && r.date.getTime()).toBe(1005);
    expect(r.ok && r.truncated).toBe(false);
    const neg = timestampToDate("-1.5", "s");
    expect(neg.ok && neg.date.getTime()).toBe(-1500);
    const long = timestampToDate("1.0051", "s");
    expect(long.ok && long.truncated).toBe(true);
  });

  it("keeps years 0-99 instead of mapping them to the 1900s", () => {
    const r = parseIsoDate("0050-06-01T00:00:00Z", "utc");
    expect(r.ok && r.date.toISOString()).toBe("0050-06-01T00:00:00.000Z");
    const u = parseIsoDate("0099-12-31", "utc");
    expect(u.ok && u.date.toISOString()).toBe("0099-12-31T00:00:00.000Z");
    const l = parseIsoDate("0050-06-01T00:00:00", "local");
    expect(l.ok && l.date.getFullYear()).toBe(50);
  });

  it("rejects out-of-range offsets", () => {
    expect(parseIsoDate("2024-01-01T00:00:00+99:99", "utc").ok).toBe(false);
    expect(parseIsoDate("2024-01-01T00:00:00+05:60", "utc").ok).toBe(false);
    expect(parseIsoDate("2024-01-01T00:00:00+14:00", "utc").ok).toBe(true);
  });

  it("zero-pads the year in local ISO output", () => {
    const d = new Date(0);
    d.setFullYear(50, 0, 1);
    d.setHours(0, 0, 0, 0);
    expect(toLocalIso(d).startsWith("0050-01-01T00:00:00.000")).toBe(true);
  });
});

describe("negative timestamps with sub-millisecond parts", () => {
  // Expected values from Python: datetime(1970, 1, 1) + timedelta(...).
  const cases: [string, "s" | "ms" | "us" | "ns", string][] = [
    ["-1.0005", "s", "1969-12-31T23:59:58.999Z"],
    ["-1.5", "ms", "1969-12-31T23:59:59.998Z"],
    ["-1500", "us", "1969-12-31T23:59:59.998Z"],
    ["-1000.5", "us", "1969-12-31T23:59:59.998Z"],
    ["-1", "ns", "1969-12-31T23:59:59.999Z"],
    ["-1000", "us", "1969-12-31T23:59:59.999Z"],
    ["-1.5", "s", "1969-12-31T23:59:58.500Z"],
    ["1.0005", "s", "1970-01-01T00:00:01.000Z"],
  ];
  for (const [input, unit, iso] of cases) {
    it(`${input} ${unit} rounds down to ${iso}`, () => {
      const r = timestampToDate(input, unit);
      expect(r.ok && r.date.toISOString()).toBe(iso);
    });
  }
});
