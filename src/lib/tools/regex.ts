// Regex testing with native JavaScript RegExp. Pure functions only: the UI
// runs runRegex in a Web Worker so an expensive pattern can be stopped.

export const REGEX_FLAGS = ["g", "i", "m", "s", "u", "y"] as const;
export type RegexFlag = (typeof REGEX_FLAGS)[number];

export const FLAG_INFO: Record<RegexFlag, { name: string; help: string }> = {
  g: { name: "global", help: "Find every match, not just the first." },
  i: { name: "ignore case", help: "Letters match in either case." },
  m: {
    name: "multiline",
    help: "^ and $ match at the start and end of each line.",
  },
  s: { name: "dotAll", help: ". also matches line breaks." },
  u: {
    name: "unicode",
    help: "Code-point matching, \\p{…} classes and strict syntax.",
  },
  y: {
    name: "sticky",
    help: "Each match must start exactly where the last one ended.",
  },
};

/** Longer test text is rejected rather than silently cut. */
export const MAX_TEXT_LENGTH = 200_000;
/** Matches beyond this are not collected; the replacement still covers all. */
export const MAX_MATCHES = 1_000;

export interface RegexGroup {
  /** 1-based group number. */
  index: number;
  /** Set for named groups, (?<name>…). */
  name?: string;
  /** undefined when the group did not take part in the match. */
  value: string | undefined;
}

export interface RegexMatch {
  /** UTF-16 offset, as reported by JavaScript. */
  index: number;
  end: number;
  /** 1-based line, counting \n. */
  line: number;
  /** 1-based column, in code points. */
  column: number;
  text: string;
  groups: RegexGroup[];
}

export interface RegexInput {
  pattern: string;
  flags: string;
  text: string;
  replacement: string;
}

export type RegexResult =
  | {
      ok: true;
      matches: RegexMatch[];
      /** True when matching stopped at MAX_MATCHES. */
      truncated: boolean;
      groupCount: number;
      /** text.replace(regex, replacement), with JavaScript's $ rules. */
      replaced: string;
    }
  | { ok: false; error: string };

export function compileRegex(
  pattern: string,
  flags: string,
): { ok: true; regex: RegExp } | { ok: false; error: string } {
  try {
    return { ok: true, regex: new RegExp(pattern, flags) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Index after a zero-length match, stepping over a surrogate pair in u mode. */
function advance(text: string, index: number, unicode: boolean): number {
  if (unicode && index + 1 < text.length) {
    const c = text.charCodeAt(index);
    const d = text.charCodeAt(index + 1);
    if (c >= 0xd800 && c <= 0xdbff && d >= 0xdc00 && d <= 0xdfff)
      return index + 2;
  }
  return index + 1;
}

/** Names of named groups, keyed by group number, in pattern order. */
export function groupNames(pattern: string): Map<number, string> {
  const names = new Map<number, string>();
  let group = 0;
  let inClass = false;
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === "\\") {
      i++;
    } else if (inClass) {
      if (c === "]") inClass = false;
    } else if (c === "[") {
      inClass = true;
    } else if (c === "(") {
      if (pattern[i + 1] !== "?") {
        group++;
      } else {
        const named = /^\(\?<([^>=!]+)>/.exec(pattern.slice(i));
        if (named) names.set(++group, named[1]);
      }
    }
  }
  return names;
}

export function runRegex(input: RegexInput): RegexResult {
  const { pattern, flags, text, replacement } = input;
  if (text.length > MAX_TEXT_LENGTH)
    return {
      ok: false,
      error: `The test text is ${text.length.toLocaleString("en-US")} characters; the limit is ${MAX_TEXT_LENGTH.toLocaleString("en-US")}.`,
    };
  const compiled = compileRegex(pattern, flags);
  if (!compiled.ok) return compiled;

  // A fresh RegExp per run, so lastIndex never leaks between runs.
  const re = compiled.regex;
  const unicode = re.unicode || flags.includes("v");
  const names = groupNames(pattern);
  const groupCount = new RegExp(`${pattern}|`, flags).exec("")!.length - 1;

  const found: RegExpExecArray[] = [];
  let truncated = false;
  if (re.global) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      if (found.length === MAX_MATCHES) {
        truncated = true;
        break;
      }
      found.push(m);
      if (m[0] === "") re.lastIndex = advance(text, re.lastIndex, unicode);
    }
  } else {
    const m = re.exec(text);
    if (m) found.push(m);
  }

  // Line and column for every match in one pass over the text.
  let pos = 0;
  let line = 1;
  let column = 1;
  const matches = found.map((m): RegexMatch => {
    while (pos < m.index) {
      const c = text.charCodeAt(pos);
      if (c === 10) {
        line++;
        column = 1;
        pos++;
      } else {
        column++;
        pos = c >= 0xd800 && c <= 0xdbff ? advance(text, pos, true) : pos + 1;
      }
    }
    return {
      index: m.index,
      end: m.index + m[0].length,
      line,
      column,
      text: m[0],
      groups: m
        .slice(1)
        .map((value, i) => ({ index: i + 1, name: names.get(i + 1), value })),
    };
  });

  const replaced = text.replace(new RegExp(pattern, flags), replacement);
  return { ok: true, matches, truncated, groupCount, replaced };
}

/**
 * Heuristic only: flags a quantified group that itself contains a quantifier,
 * such as (a+)+ or (\w*)*, the classic shape of catastrophic backtracking.
 * It misses other slow patterns and can flag harmless ones.
 */
export function hasNestedQuantifier(pattern: string): boolean {
  const repeats = /^(?:[*+]|\{\d+,)/;
  // One entry per open group: does it contain a repeated part?
  const stack: boolean[] = [];
  let inClass = false;
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === "\\") {
      i++;
    } else if (inClass) {
      if (c === "]") inClass = false;
    } else if (c === "[") {
      inClass = true;
    } else if (c === "(") {
      stack.push(false);
    } else if (c === ")") {
      const inner = stack.pop() ?? false;
      if (inner && repeats.test(pattern.slice(i + 1))) return true;
      if (inner && stack.length) stack[stack.length - 1] = true;
    } else if (stack.length && repeats.test(pattern.slice(i))) {
      stack[stack.length - 1] = true;
    }
  }
  return false;
}

/** Splits text into plain and matched runs for highlighting. */
export function highlightSegments(
  text: string,
  matches: RegexMatch[],
): { text: string; match?: number }[] {
  const out: { text: string; match?: number }[] = [];
  let pos = 0;
  matches.forEach((m, i) => {
    if (m.index > pos) out.push({ text: text.slice(pos, m.index) });
    out.push({ text: m.text, match: i });
    pos = Math.max(pos, m.end);
  });
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}

export interface RegexExample {
  id: string;
  title: string;
  pattern: string;
  flags: string;
  text: string;
  replacement?: string;
  /** Expected matched text; checked by regex.test.ts. */
  expected: string[];
  /** Expected replacement output, when a replacement is given. */
  expectedReplaced?: string;
  note: string;
}

// Shown on the page and loadable into the tool. Every expected value is
// asserted in regex.test.ts, so the published examples stay correct.
export const REGEX_EXAMPLES: RegexExample[] = [
  {
    id: "email",
    title: "Email address shape",
    pattern: String.raw`^[^\s@]+@[^\s@]+\.[^\s@]+$`,
    flags: "gm",
    text: "ada@example.com\nnot an email\nbob@mail.co.uk\nmissing@tld",
    expected: ["ada@example.com", "bob@mail.co.uk"],
    note: "Checks for something@something.something on each line. It is a shape check, not validation: the only reliable test is sending a confirmation email.",
  },
  {
    id: "iso-date",
    title: "ISO dates with named groups",
    pattern: String.raw`\b(?<year>\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\d|3[01])\b`,
    flags: "g",
    text: "Released 2026-10-23, patched 2026-13-01, retired 2027-02-31.",
    expected: ["2026-10-23", "2027-02-31"],
    note: "Rejects month 13 but still accepts 31 February. Parse the date and check it round-trips if the calendar matters.",
  },
  {
    id: "url",
    title: "URLs in text",
    pattern: String.raw`\bhttps?:\/\/[^\s<>"']+`,
    flags: "g",
    text: "Docs at https://example.com/guide?q=1 and http://localhost:3000/api.",
    expected: ["https://example.com/guide?q=1", "http://localhost:3000/api."],
    note: "Finds links in prose, but keeps a trailing full stop. Use the URL constructor to validate a single URL instead of a regex.",
  },
  {
    id: "whitespace",
    title: "Repeated spaces and tabs",
    pattern: String.raw`[ \t]{2,}`,
    flags: "g",
    text: "name:    Ada\tLovelace  \trole: admin",
    replacement: " ",
    expected: ["    ", "  \t"],
    expectedReplaced: "name: Ada\tLovelace role: admin",
    note: "Collapses runs of two or more spaces or tabs into one space. A single tab is left alone because it is not a run.",
  },
  {
    id: "numbers",
    title: "Integers and decimals",
    pattern: String.raw`-?\d+(?:\.\d+)?`,
    flags: "g",
    text: "Temp -3.5°C, humidity 82%, 1,200 visitors",
    expected: ["-3.5", "82", "1", "200"],
    note: "Shows a common surprise: thousands separators split 1,200 into two numbers. Decide on the number format first, then write the pattern.",
  },
  {
    id: "log",
    title: "Error and warning log lines",
    pattern: String.raw`^(?<time>\d{2}:\d{2}:\d{2}) (?<level>ERROR|WARN) (?<message>.*)$`,
    flags: "gm",
    text: "09:15:02 INFO server started\n09:15:07 WARN slow query (812 ms)\n09:16:11 ERROR payment timeout",
    expected: [
      "09:15:07 WARN slow query (812 ms)",
      "09:16:11 ERROR payment timeout",
    ],
    note: "The m flag makes ^ and $ work per line. Without it, ^ only matches at the very start of the text and nothing is found.",
  },
  {
    id: "duplicate-words",
    title: "Duplicated words",
    pattern: String.raw`\b(\w+)\s+\1\b`,
    flags: "gi",
    text: "This is is a test. The the end.",
    expected: ["is is", "The the"],
    note: "\\1 is a backreference to the first group. With the i flag, The and the count as the same word.",
  },
  {
    id: "hex-color",
    title: "CSS hex colours",
    pattern: String.raw`#(?:[0-9a-f]{3}){1,2}\b`,
    flags: "gi",
    text: "color: #FFF; background: #1a2b3c; border: #12345;",
    expected: ["#FFF", "#1a2b3c"],
    note: "Matches 3- or 6-digit colours. #12345 is skipped because \\b requires the word to end after 3 or 6 digits.",
  },
  {
    id: "unicode-words",
    title: "Words in any script",
    pattern: String.raw`[\p{L}\p{M}]+`,
    flags: "gu",
    text: "café Phnom Penh ភ្នំពេញ",
    expected: ["café", "Phnom", "Penh", "ភ្នំពេញ"],
    note: "\\p{…} needs the u flag. \\p{L} alone splits Khmer, Thai or Hindi words because their vowel signs are marks (\\p{M}), not letters.",
  },
  {
    id: "swap-date",
    title: "Reformat dates with a replacement",
    pattern: String.raw`(\d{4})-(\d{2})-(\d{2})`,
    flags: "g",
    text: "Due 2026-10-23, paid 2026-11-02",
    replacement: "$3/$2/$1",
    expected: ["2026-10-23", "2026-11-02"],
    expectedReplaced: "Due 23/10/2026, paid 02/11/2026",
    note: "$1, $2 and $3 insert the captured groups. Named groups can be inserted with $<name>.",
  },
];
