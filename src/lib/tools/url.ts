// URL encoding helpers. Thin, well-labelled wrappers around the platform
// functions so the UI can explain exactly which algorithm was applied.

export type EncodeMode = "component" | "uri" | "form";

export type TextResult =
  { ok: true; value: string } | { ok: false; error: string };

export function encode(input: string, mode: EncodeMode): TextResult {
  try {
    switch (mode) {
      case "component":
        return { ok: true, value: encodeURIComponent(input) };
      case "uri":
        return { ok: true, value: encodeURI(input) };
      case "form":
        // URLSearchParams would silently substitute U+FFFD; throw instead.
        encodeURIComponent(input);
        return {
          ok: true,
          value: new URLSearchParams({ x: input }).toString().slice(2),
        };
    }
  } catch {
    // encodeURI* throws only on lone UTF-16 surrogates.
    return {
      ok: false,
      error:
        "The input contains an unpaired surrogate character and cannot be encoded as UTF-8.",
    };
  }
}

export function decode(input: string, mode: EncodeMode): TextResult {
  const text = mode === "form" ? input.replace(/\+/g, " ") : input;
  try {
    return {
      ok: true,
      value: mode === "uri" ? decodeURI(text) : decodeURIComponent(text),
    };
  } catch {
    const bad = findMalformedEscape(text);
    return {
      ok: false,
      error: bad
        ? `Malformed percent-encoding near "${bad.snippet}" (character ${bad.index + 1}). Each % must be followed by two hex digits forming valid UTF-8.`
        : "Malformed percent-encoding.",
    };
  }
}

/** Locates the first "%" sequence that cannot be decoded. */
export function findMalformedEscape(
  text: string,
): { index: number; snippet: string } | null {
  const re = /%/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const i = m.index;
    // Try progressively longer runs of escapes (multi-byte UTF-8).
    const run = /^(%[0-9A-Fa-f]{2})+/.exec(text.slice(i));
    if (!run) return { index: i, snippet: text.slice(i, i + 3) };
    try {
      decodeURIComponent(run[0]);
      re.lastIndex = i + run[0].length;
    } catch {
      return { index: i, snippet: run[0].slice(0, 12) };
    }
  }
  return null;
}

export interface ParsedUrl {
  href: string;
  protocol: string;
  username: string;
  password: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  params: [string, string][];
}

export function parseUrl(
  input: string,
): { ok: true; url: ParsedUrl } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed)
    return {
      ok: false,
      error: "Enter an absolute URL, e.g. https://example.com/path?q=1.",
    };
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return {
      ok: false,
      error: "Not an absolute URL. Include the scheme, e.g. https://.",
    };
  }
  return {
    ok: true,
    url: {
      href: url.href,
      protocol: url.protocol,
      username: url.username,
      password: url.password,
      hostname: url.hostname,
      port: url.port,
      pathname: url.pathname,
      search: url.search,
      hash: url.hash,
      params: [...url.searchParams.entries()],
    },
  };
}
