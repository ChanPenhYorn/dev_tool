/**
 * Ranked, token-based search over the tool and guide registries.
 *
 * The first version was a plain `includes` over the name, summary, category
 * and keywords, so it failed in both directions: multi-word queries missed
 * ("diff json" found nothing) and it returned every match in registry order,
 * so the tool a visitor most likely wanted was rarely first.
 *
 * The second version scored each entry by field. It still missed the queries
 * people actually type: "validate json online" (a filler word), "jsons" (a
 * plural), "json validator" (a derived form of "validate") and "epoch
 * converter" (a phrase that only appears in the keywords).
 *
 * This version matches word tokens instead of substrings and adds four rules:
 *
 * - a query word matches a field word when their stems agree, so "validate",
 *   "validator" and "validation" are the same word;
 * - a query word matches a field word that starts with it, so "form" finds
 *   "formatter" and "diff" finds "difference";
 * - simple endings are stripped on both sides, so "jsons" finds "json" and
 *   "urls" finds "url";
 * - words that carry no intent on their own ("online", "tool", "free") are
 *   dropped from the query, so "validate json online" still finds the JSON
 *   formatter.
 *
 * Every remaining query word must match somewhere, so extra words narrow the
 * result set instead of widening it, and a tie keeps registry order, so the
 * result is stable.
 *
 * The module is pure: no React, no I/O, and the same query always produces
 * the same order.
 */

/** One searchable entry. Tools and guides are both described this way. */
export interface SearchableEntry {
  /** Stable identifier, used as the sort tiebreaker's final key. */
  slug: string;
  /** The visible name. Matches here weigh most. */
  name: string;
  /** One-line description. */
  summary: string;
  /** Category label, for tools. */
  category?: string;
  /** Extra search terms. */
  keywords?: readonly string[];
}

/** Where a match was found. Higher is a stronger signal. */
const FIELD_WEIGHTS = {
  /** The whole query equals the name. */
  exactName: 1000,
  /** The name starts with the query. */
  namePrefix: 600,
  /** The name contains the query. */
  nameContains: 400,
  /** A word inside the name equals the query. */
  nameWord: 300,
  /** The summary contains the query. */
  summaryContains: 120,
  /** The category contains the query. */
  categoryContains: 100,
  /** A keyword contains the query. */
  keywordContains: 80,
} as const;

/** Score for a token matching part of one field. */
const TOKEN_WEIGHTS = {
  nameWord: 200,
  summaryContains: 40,
  categoryContains: 30,
  keywordContains: 20,
} as const;

/**
 * Words that carry no search intent on their own. They are dropped from the
 * query, so they never narrow a result set: "validate json online" is the
 * same search as "validate json".
 */
const QUERY_STOPWORDS: Record<string, true> = {
  a: true,
  about: true,
  all: true,
  am: true,
  an: true,
  and: true,
  any: true,
  app: true,
  apps: true,
  are: true,
  as: true,
  at: true,
  based: true,
  be: true,
  been: true,
  being: true,
  best: true,
  browser: true,
  by: true,
  can: true,
  could: true,
  did: true,
  do: true,
  does: true,
  for: true,
  free: true,
  from: true,
  get: true,
  got: true,
  had: true,
  has: true,
  have: true,
  here: true,
  how: true,
  i: true,
  if: true,
  in: true,
  into: true,
  is: true,
  it: true,
  its: true,
  just: true,
  make: true,
  made: true,
  me: true,
  more: true,
  most: true,
  my: true,
  need: true,
  no: true,
  not: true,
  of: true,
  on: true,
  one: true,
  only: true,
  online: true,
  or: true,
  other: true,
  others: true,
  so: true,
  some: true,
  such: true,
  than: true,
  that: true,
  the: true,
  then: true,
  there: true,
  this: true,
  to: true,
  tool: true,
  tools: true,
  top: true,
  us: true,
  use: true,
  used: true,
  using: true,
  very: true,
  want: true,
  web: true,
  website: true,
  what: true,
  when: true,
  where: true,
  which: true,
  while: true,
  why: true,
  will: true,
  with: true,
  would: true,
  you: true,
  your: true,
};

/** Splits a query into lowercase tokens, dropping empty parts. */
export function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^\p{L}\p{N}+#]+/u)
    .filter((token) => token.length > 0);
}

/**
 * The query tokens that carry intent, in order and without duplicates. A
 * query made only of filler words ("online") keeps its tokens, so it still
 * searches instead of matching nothing.
 */
export function queryTokens(query: string): string[] {
  const all = tokenize(query);
  const intent = all.filter((token) => !QUERY_STOPWORDS[token]);
  const kept = intent.length > 0 ? intent : all;
  const seen = new Set<string>();
  const out: string[] = [];
  for (const token of kept) {
    if (seen.has(token)) continue;
    seen.add(token);
    out.push(token);
  }
  return out;
}

/**
 * The endings stripped off a word to find its base form. Applied repeatedly,
 * so "validators" also yields "validat": the plural is removed first, then
 * the "er" of the remaining "validator".
 */
const SUFFIXES: readonly ((word: string) => string | null)[] = [
  (word) =>
    word.length > 4 && word.endsWith("ies") ? word.slice(0, -3) + "y" : null,
  (word) => (word.length > 4 && word.endsWith("es") ? word.slice(0, -2) : null),
  (word) =>
    word.length > 3 && word.endsWith("s") && !word.endsWith("ss")
      ? word.slice(0, -1)
      : null,
  (word) =>
    word.length > 5 && word.endsWith("ing") ? word.slice(0, -3) : null,
  (word) =>
    word.length > 5 && word.endsWith("ion") ? word.slice(0, -3) : null,
  (word) => (word.length > 4 && word.endsWith("ed") ? word.slice(0, -2) : null),
  (word) =>
    word.length > 5 && (word.endsWith("er") || word.endsWith("or"))
      ? word.slice(0, -2)
      : null,
  (word) => (word.length > 4 && word.endsWith("e") ? word.slice(0, -1) : null),
];

/**
 * The forms of one word that count as the same word: the word itself plus
 * the common endings stripped off. "validators", "validator", "validation"
 * and "validate" all share the form "validat"; "jsons" and "json" share
 * "json"; "regexes" and "regex" share "regex".
 */
function stems(token: string): string[] {
  const out = new Set<string>([token]);
  const queue = [token];
  while (queue.length > 0) {
    const word = queue.pop() as string;
    for (const strip of SUFFIXES) {
      const base = strip(word);
      if (!base || base.length < 2 || out.has(base)) continue;
      out.add(base);
      queue.push(base);
    }
  }
  return [...out];
}

/** One field of an entry, prepared for matching. */
interface Field {
  /** The lowercased text of the field. */
  text: string;
  /** Its word tokens. */
  tokens: string[];
  /** Every form of every token. */
  forms: Set<string>;
}

interface EntryIndex {
  name: Field;
  summary: Field;
  category: Field;
  keywords: Field;
}

/** Builds the matching form of one field. */
function field(value: string | undefined): Field {
  const text = (value ?? "").toLowerCase();
  const tokens = tokenize(text);
  const forms = new Set<string>();
  for (const token of tokens) {
    for (const form of stems(token)) forms.add(form);
  }
  return { text, tokens, forms };
}

/**
 * The index of one entry. Cached per entry object, so typing does not
 * rebuild it on every keystroke.
 */
const INDEX_CACHE = new WeakMap<SearchableEntry, EntryIndex>();

function indexOf(entry: SearchableEntry): EntryIndex {
  const cached = INDEX_CACHE.get(entry);
  if (cached) return cached;
  const index: EntryIndex = {
    name: field(entry.name),
    summary: field(entry.summary),
    category: field(entry.category),
    keywords: field((entry.keywords ?? []).join(" ")),
  };
  INDEX_CACHE.set(entry, index);
  return index;
}

/**
 * Whether one query token matches anywhere in a field: the same word, a word
 * with the same stem, or a word the query word is a prefix of.
 */
function fieldMatches(target: Field, token: string, forms: string[]): boolean {
  // The same stem on both sides: "validation" and "validator" both reduce to
  // "validat", so a query for one finds the other.
  for (const form of forms) {
    if (target.forms.has(form)) return true;
  }
  // One word starting with the other: "form" finds "formatter".
  for (const other of target.tokens) {
    const shorter = token.length <= other.length ? token : other;
    const longer = token.length <= other.length ? other : token;
    if (shorter.length >= 4 && longer.startsWith(shorter)) return true;
  }
  return false;
}

/**
 * Scores one query token against one entry. Returns 0 when the token does not
 * appear in the entry at all.
 */
function scoreToken(entry: SearchableEntry, token: string): number {
  const index = indexOf(entry);
  const forms = stems(token);

  if (fieldMatches(index.name, token, forms)) return TOKEN_WEIGHTS.nameWord;
  if (fieldMatches(index.summary, token, forms)) {
    return TOKEN_WEIGHTS.summaryContains;
  }
  if (fieldMatches(index.category, token, forms)) {
    return TOKEN_WEIGHTS.categoryContains;
  }
  if (fieldMatches(index.keywords, token, forms)) {
    return TOKEN_WEIGHTS.keywordContains;
  }
  return 0;
}

/**
 * Scores one entry against a whole query. Returns 0 when the entry does not
 * match, so callers can filter on a positive score.
 *
 * The score is the sum of the per-token scores, plus a bonus when the whole
 * query appears as a phrase in one field. The bonus is what puts "unix
 * timestamp" on the Unix guide rather than on the guide that merely mentions
 * timestamps in a sentence.
 */
export function scoreEntry(entry: SearchableEntry, query: string): number {
  const normalized = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalized) return 0;

  const tokens = queryTokens(normalized);
  if (tokens.length === 0) return 0;

  const index = indexOf(entry);

  // A whole-query match on the name is the clearest intent there is, so it
  // outranks everything and short-circuits the token check.
  if (index.name.text === normalized) return FIELD_WEIGHTS.exactName;
  if (index.name.text.startsWith(normalized)) return FIELD_WEIGHTS.namePrefix;
  if (index.name.text.includes(normalized)) return FIELD_WEIGHTS.nameContains;

  // Otherwise every token must match somewhere. Scores add up, so an entry
  // that matches several tokens beats one that matches a single token.
  let total = 0;
  for (const token of tokens) {
    const score = scoreToken(entry, token);
    if (score === 0) return 0;
    total += score;
  }

  // A phrase match in a field is worth more than the same words scattered
  // across the entry, so it adds to the total instead of replacing it.
  if (index.name.tokens.includes(normalized)) total += FIELD_WEIGHTS.nameWord;
  if (index.summary.text.includes(normalized)) {
    total += FIELD_WEIGHTS.summaryContains;
  }
  if (index.category.text.includes(normalized)) {
    total += FIELD_WEIGHTS.categoryContains;
  }
  if (index.keywords.text.includes(normalized)) {
    total += FIELD_WEIGHTS.keywordContains;
  }
  return total;
}

/**
 * Returns the entries matching `query`, best match first. An empty query
 * returns every entry in its original order, so the caller can render the
 * full list without a special case.
 */
export function rankEntries<T extends SearchableEntry>(
  entries: readonly T[],
  query: string,
): T[] {
  const normalized = query.trim();
  if (!normalized) return [...entries];

  const scored: { entry: T; score: number; index: number }[] = [];
  entries.forEach((entry, index) => {
    const score = scoreEntry(entry, normalized);
    if (score > 0) scored.push({ entry, score, index });
  });

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.map((s) => s.entry);
}

/**
 * The terms to try when a search returns nothing. Ordered by how specific
 * they are, so the first suggestion is the most likely intent.
 */
export function suggestionsFor(
  entries: readonly SearchableEntry[],
  query: string,
  limit = 4,
): string[] {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return [];

  // Each token is a candidate intent on its own. The token that matches the
  // most entries is the most likely thing the visitor meant.
  const candidates = tokens
    .map((token) => {
      const matches = entries.filter((entry) => scoreToken(entry, token) > 0);
      return { token, matches };
    })
    .filter((candidate) => candidate.matches.length > 0)
    .sort((a, b) => b.matches.length - a.matches.length);

  if (candidates.length === 0) return [];

  const best = candidates[0];
  const ranked = best.matches
    .map((entry, index) => ({
      entry,
      score: scoreToken(entry, best.token),
      index,
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const seen = new Set<string>();
  const out: string[] = [];
  for (const { entry } of ranked) {
    if (seen.has(entry.name)) continue;
    seen.add(entry.name);
    out.push(entry.name);
    if (out.length >= limit) break;
  }
  return out;
}
