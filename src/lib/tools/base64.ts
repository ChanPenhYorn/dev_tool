// Base64 and Base64URL (RFC 4648 §4 and §5) over UTF-8 text or raw bytes.
// Pure and local: no network, no Node-only APIs.

export type Base64Variant = "standard" | "url";

export type EncodeResult =
  { ok: true; value: string } | { ok: false; error: string };

export type DecodeResult =
  | {
      ok: true;
      bytes: Uint8Array;
      /** UTF-8 text, or null when the bytes are not valid UTF-8. */
      text: string | null;
      /** Which alphabet the input used; "standard" if it is ambiguous. */
      variant: Base64Variant;
    }
  | { ok: false; error: string };

const LONE_SURROGATE =
  /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

export function bytesToBase64(
  bytes: Uint8Array,
  variant: Base64Variant = "standard",
  padding = true,
): string {
  let binary = "";
  // Chunked so large files do not overflow the argument limit.
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  let out = btoa(binary);
  if (variant === "url") out = out.replace(/\+/g, "-").replace(/\//g, "_");
  if (!padding) out = out.replace(/=+$/, "");
  return out;
}

export function encodeText(
  text: string,
  variant: Base64Variant = "standard",
  padding = true,
): EncodeResult {
  // TextEncoder would silently turn a lone surrogate into U+FFFD.
  if (LONE_SURROGATE.test(text)) {
    return {
      ok: false,
      error:
        "The input contains an unpaired surrogate character and cannot be encoded as UTF-8.",
    };
  }
  return {
    ok: true,
    value: bytesToBase64(new TextEncoder().encode(text), variant, padding),
  };
}

/**
 * Decodes Base64 or Base64URL. Whitespace and missing padding are accepted;
 * mixing the two alphabets, misplaced padding and impossible lengths are not.
 */
export function decodeBase64(input: string): DecodeResult {
  const clean = input.replace(/\s+/g, "");
  if (clean === "") return { ok: false, error: "Input is empty." };

  const bad = /[^A-Za-z0-9+/\-_=]/.exec(clean);
  if (bad) {
    return {
      ok: false,
      error: `"${bad[0]}" at character ${bad.index + 1} is not a Base64 character.`,
    };
  }
  const hasStd = /[+/]/.test(clean);
  const hasUrl = /[-_]/.test(clean);
  if (hasStd && hasUrl) {
    return {
      ok: false,
      error:
        "The input mixes standard Base64 (+ /) and Base64URL (- _) characters.",
    };
  }
  const body = clean.replace(/=+$/, "");
  if (body.includes("=")) {
    return {
      ok: false,
      error: "Padding (=) may only appear at the end.",
    };
  }
  const pad = clean.length - body.length;
  if (body.length % 4 === 1 || pad > 2 || (pad > 0 && clean.length % 4 !== 0)) {
    return {
      ok: false,
      error:
        "The length is not valid for Base64: the input is probably truncated or has extra characters.",
    };
  }

  const std = body.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(std + "=".repeat((4 - (std.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  let text: string | null;
  try {
    // ignoreBOM keeps a leading U+FEFF, so decoding and re-encoding
    // gives back the same bytes.
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      bytes,
    );
  } catch {
    text = null;
  }
  return { ok: true, bytes, text, variant: hasUrl ? "url" : "standard" };
}

/** Space-separated lowercase hex, truncated after `max` bytes. */
export function toHex(bytes: Uint8Array, max = 256): string {
  const shown = Array.from(bytes.subarray(0, max), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join(" ");
  return bytes.length > max ? `${shown} …` : shown;
}

export function dataUri(base64: string, mimeType: string): string {
  return `data:${mimeType || "application/octet-stream"};base64,${base64}`;
}
