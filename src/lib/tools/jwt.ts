// Local JWT (JWS compact serialization) decoding. Decoding only reads the
// base64url-encoded header and payload; it does NOT verify the signature.

import { findLossyNumbers, reformattedNumber } from "./json";

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: unknown;
  signature: string;
  /** Present when the payload is a JSON object. */
  claims?: TimeClaims;
  warnings: string[];
}

export interface TimeClaims {
  exp?: number;
  nbf?: number;
  iat?: number;
}

export type DecodeResult =
  { ok: true; jwt: DecodedJwt } | { ok: false; error: string };

export function base64UrlDecodeToString(segment: string): string {
  if (!/^[A-Za-z0-9_-]*={0,2}$/.test(segment)) {
    throw new Error("contains characters that are not valid base64url");
  }
  let b64 = segment.replace(/=+$/, "").replace(/-/g, "+").replace(/_/g, "/");
  if (b64.length % 4 === 1) throw new Error("has an invalid length");
  b64 += "=".repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(b64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/** Strips whitespace and an optional "Bearer " prefix copied from a header. */
export function normalizeToken(input: string): string {
  return input
    .trim()
    .replace(/^bearer\s+/i, "")
    .replace(/\s+/g, "");
}

export function decodeJwt(input: string): DecodeResult {
  const token = normalizeToken(input);
  if (token === "") return { ok: false, error: "Paste a JWT to decode it." };

  const parts = token.split(".");
  if (parts.length === 5) {
    return {
      ok: false,
      error:
        "This looks like an encrypted JWT (JWE, five segments). Its payload cannot be read without the decryption key.",
    };
  }
  if (parts.length !== 3) {
    return {
      ok: false,
      error: `A JWT has three dot-separated segments (header.payload.signature); this input has ${parts.length}.`,
    };
  }

  const [h, p, signature] = parts;

  let header: unknown;
  try {
    header = JSON.parse(base64UrlDecodeToString(h));
  } catch (err) {
    return { ok: false, error: `The header ${reason(err)}.` };
  }
  if (header === null || typeof header !== "object" || Array.isArray(header)) {
    return { ok: false, error: "The header must be a JSON object." };
  }

  let payloadText: string;
  try {
    payloadText = base64UrlDecodeToString(p);
  } catch (err) {
    return { ok: false, error: `The payload ${reason(err)}.` };
  }

  let payload: unknown = payloadText;
  try {
    payload = JSON.parse(payloadText);
  } catch {
    // Non-JSON payloads are legal in JWS; show them as text.
  }

  const warnings: string[] = [];
  const hdr = header as Record<string, unknown>;
  const unsigned =
    typeof hdr.alg === "string" && hdr.alg.toLowerCase() === "none";
  if (unsigned) {
    warnings.push(
      'The header uses "alg": "none", meaning the token is unsigned. Servers must never accept unsigned tokens unless explicitly intended.',
    );
  }
  if (signature === "" && !unsigned) {
    warnings.push("The signature segment is empty.");
  }
  if (typeof payload === "string") {
    warnings.push("The payload is not JSON; it is shown as plain text.");
  } else {
    const lossy = findLossyNumbers(payloadText, 1);
    if (lossy.length > 0) {
      warnings.push(
        `The payload contains numbers such as ${lossy[0]} that JavaScript cannot store exactly; they are shown as ${reformattedNumber(lossy[0])}. Check the raw payload before relying on these values.`,
      );
    }
  }

  let claims: TimeClaims | undefined;
  if (
    payload !== null &&
    typeof payload === "object" &&
    !Array.isArray(payload)
  ) {
    claims = {};
    const obj = payload as Record<string, unknown>;
    for (const key of ["exp", "nbf", "iat"] as const) {
      const v = obj[key];
      if (v === undefined) continue;
      // 8.64e12 s is the largest instant a JavaScript Date can represent.
      if (
        typeof v === "number" &&
        Number.isFinite(v) &&
        Math.abs(v) <= 8.64e12
      ) {
        claims[key] = v;
        // 1e11 s is the year 5138; a larger value is almost always a
        // millisecond timestamp, which libraries read as seconds.
        if (Math.abs(v) >= 1e11)
          warnings.push(
            `The "${key}" claim looks like milliseconds. NumericDate is in seconds, so libraries read ${v} as a date thousands of years away.`,
          );
      } else if (typeof v === "number" && Number.isFinite(v))
        warnings.push(
          `The "${key}" claim is beyond the dates JavaScript can show, so it is not checked.`,
        );
      else
        warnings.push(
          `The "${key}" claim should be a NumericDate (seconds since the Unix epoch).`,
        );
    }
  }

  return {
    ok: true,
    jwt: { header: hdr, payload, signature, claims, warnings },
  };
}

export type TokenStatus =
  | { state: "expired"; since: number }
  | { state: "not-yet-valid"; until: number }
  | { state: "valid-time" }
  | { state: "no-expiry" };

/** Evaluates exp/nbf against `nowSeconds`. This is a time check only. */
export function timeStatus(
  claims: TimeClaims,
  nowSeconds: number,
): TokenStatus {
  if (claims.exp !== undefined && nowSeconds >= claims.exp) {
    return { state: "expired", since: nowSeconds - claims.exp };
  }
  if (claims.nbf !== undefined && nowSeconds < claims.nbf) {
    return { state: "not-yet-valid", until: claims.nbf - nowSeconds };
  }
  if (claims.exp === undefined) return { state: "no-expiry" };
  return { state: "valid-time" };
}

export const CLAIM_DESCRIPTIONS: Record<string, string> = {
  iss: "Issuer",
  sub: "Subject",
  aud: "Audience",
  exp: "Expiration time",
  nbf: "Not before",
  iat: "Issued at",
  jti: "JWT ID",
  alg: "Signing algorithm",
  typ: "Token type",
  kid: "Key ID",
  cty: "Content type",
};

function reason(err: unknown): string {
  if (err instanceof SyntaxError) return "is not valid JSON";
  if (err instanceof TypeError) return "is not valid UTF-8 text";
  if (err instanceof Error) return err.message;
  return "could not be decoded";
}
