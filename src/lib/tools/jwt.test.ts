import { describe, expect, it } from "vitest";
import {
  base64UrlDecodeToString,
  decodeJwt,
  normalizeToken,
  timeStatus,
} from "./jwt";

const b64url = (s: string) =>
  Buffer.from(s, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const make = (header: object, payload: object | string, sig = "c2ln") =>
  `${b64url(JSON.stringify(header))}.${b64url(typeof payload === "string" ? payload : JSON.stringify(payload))}.${sig}`;

describe("base64UrlDecodeToString", () => {
  it("decodes unpadded base64url including UTF-8", () => {
    expect(base64UrlDecodeToString(b64url("héllo ✓"))).toBe("héllo ✓");
    expect(base64UrlDecodeToString(b64url("??>>"))).toBe("??>>");
  });

  it("rejects invalid characters and lengths", () => {
    expect(() => base64UrlDecodeToString("ab+c")).toThrow();
    expect(() => base64UrlDecodeToString("abcde")).toThrow();
  });
});

describe("normalizeToken", () => {
  it("removes Bearer prefix and whitespace", () => {
    expect(normalizeToken("  Bearer a.b\n.c ")).toBe("a.b.c");
  });
});

describe("decodeJwt", () => {
  it("decodes header, payload and time claims", () => {
    const token = make(
      { alg: "HS256", typ: "JWT" },
      { sub: "123", name: "Ana", iat: 1700000000, exp: 1700003600 },
    );
    const res = decodeJwt(token);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.jwt.header).toEqual({ alg: "HS256", typ: "JWT" });
      expect(res.jwt.payload).toMatchObject({ sub: "123", name: "Ana" });
      expect(res.jwt.claims).toEqual({ iat: 1700000000, exp: 1700003600 });
      expect(res.jwt.signature).toBe("c2ln");
      expect(res.jwt.warnings).toEqual([]);
    }
  });

  it("explains wrong segment counts and JWE tokens", () => {
    expect(decodeJwt("abc")).toMatchObject({ ok: false });
    expect(decodeJwt("a.b.c.d.e")).toMatchObject({
      ok: false,
      error: expect.stringContaining("JWE"),
    });
    expect(decodeJwt("")).toMatchObject({ ok: false });
  });

  it("reports malformed header or payload", () => {
    expect(decodeJwt(`${b64url("not json")}.${b64url("{}")}.x`)).toMatchObject({
      ok: false,
      error: "The header is not valid JSON.",
    });
    expect(decodeJwt(`${b64url("{}")}.@@@.x`)).toMatchObject({ ok: false });
    expect(decodeJwt(`${b64url("[1]")}.${b64url("{}")}.x`)).toMatchObject({
      ok: false,
    });
  });

  it("warns about alg none and non-JSON payloads", () => {
    const none = decodeJwt(make({ alg: "none" }, { a: 1 }, ""));
    expect(none.ok && none.jwt.warnings[0]).toContain('"alg": "none"');
    const text = decodeJwt(make({ alg: "HS256" }, "plain text payload"));
    expect(text.ok && text.jwt.payload).toBe("plain text payload");
    expect(text.ok && text.jwt.warnings.join(" ")).toContain("not JSON");
  });

  it("flags non-numeric time claims", () => {
    const res = decodeJwt(make({ alg: "HS256" }, { exp: "tomorrow" }));
    expect(res.ok && res.jwt.warnings[0]).toContain('"exp"');
  });
});

describe("timeStatus", () => {
  it("evaluates exp and nbf", () => {
    expect(timeStatus({ exp: 100 }, 150)).toEqual({
      state: "expired",
      since: 50,
    });
    expect(timeStatus({ exp: 100 }, 100)).toEqual({
      state: "expired",
      since: 0,
    });
    expect(timeStatus({ exp: 200, nbf: 120 }, 100)).toEqual({
      state: "not-yet-valid",
      until: 20,
    });
    expect(timeStatus({ exp: 200 }, 100)).toEqual({ state: "valid-time" });
    expect(timeStatus({}, 100)).toEqual({ state: "no-expiry" });
  });
});

describe("alg none in any case", () => {
  it("does not also warn about the empty signature", () => {
    const res = decodeJwt("eyJhbGciOiJOT05FIn0.e30.");
    expect(res.ok && res.jwt.warnings).toHaveLength(1);
  });
});

describe("payload number warnings", () => {
  it("warns when a claim value cannot be stored exactly", () => {
    const r = decodeJwt(
      make({ alg: "HS256" }, '{"id":12345678901234567890,"exp":1}'),
    );
    if (!r.ok) throw new Error(r.error);
    expect(r.jwt.warnings.join(" ")).toContain("12345678901234567890");
    expect(r.jwt.warnings.join(" ")).toContain("12345678901234567000");
  });

  it("warns when exp looks like milliseconds", () => {
    const r = decodeJwt(make({ alg: "HS256" }, { exp: 1700000000000 }));
    if (!r.ok) throw new Error(r.error);
    expect(r.jwt.claims?.exp).toBe(1700000000000);
    expect(r.jwt.warnings.join(" ")).toMatch(/exp.*milliseconds/);
  });

  it("calls a too-large NumericDate out of range, not invalid", () => {
    const r = decodeJwt(make({ alg: "HS256" }, { exp: 1e13 }));
    if (!r.ok) throw new Error(r.error);
    expect(r.jwt.claims?.exp).toBeUndefined();
    expect(r.jwt.warnings.join(" ")).toContain("beyond the dates");
  });

  it("does not warn for ordinary second timestamps", () => {
    const r = decodeJwt(make({ alg: "HS256" }, { exp: 1700000000, n: 1.5 }));
    if (!r.ok) throw new Error(r.error);
    expect(r.jwt.warnings).toEqual([]);
  });
});
