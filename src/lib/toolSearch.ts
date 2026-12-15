/**
 * Ranked, token-based search over the tool and guide registries.
 *
 * The old filter was a plain `includes` over the name, summary, category and
 * keywords, so it failed in both directions: multi-word queries missed
 * ("diff json" found nothing) and it returned every match in registry order,
 * so the tool a visitor most likely wanted was rarely first.
 *
 * This module scores each entry instead. It is pure: no React, no I/O, and
 * the same query always produces the same order.
 *
 * Scoring rules, highest weight first:
 * - an exact match of the whole query against the entry name wins outright;
 * - a query that matches the name prefix beats one that matches anywhere in
 *   the name, which beats a name-word match, which beats a keyword match;
 * - every query token must match somewhere, so extra words narrow the result
 *   set instead of widening it;
 * - a tie keeps registry order, so the result is stable.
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
  nameContains: 120,
  summaryContains: 40,
  categoryContains: 30,
  keywordContains: 20,
} as const;

/** Splits a query into lowercase tokens, dropping empty parts. */
export function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^\p{L}\p{N}+#]+/u)
    .filter((token) => token.length > 0);
}

/** Splits a field into lowercase word tokens. */
function words(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[^\p{L}\p{N}+#]+/u)
    .filter(Boolean);
}

/**
 * Scores one entry against one query token. Returns 0 when the token does not
 * appear in the entry at all.
 */
function scoreToken(
  entry: SearchableEntry,
  token: string,
  nameWords: Set<string>,
): number {
  const name = entry.name.toLowerCase();
  const summary = entry.summary.toLowerCase();
  const category = entry.category?.toLowerCase() ?? "";
  const keywords = (entry.keywords ?? []).map((k) => k.toLowerCase());

  if (nameWords.has(token)) return TOKEN_WEIGHTS.nameWord;
  if (name.includes(token)) return TOKEN_WEIGHTS.nameContains;
  if (summary.includes(token)) return TOKEN_WEIGHTS.summaryContains;
  if (category.includes(token)) return TOKEN_WEIGHTS.categoryContains;
  if (keywords.some((keyword) => keyword.includes(token))) {
    return TOKEN_WEIGHTS.keywordContains;
  }
  return 0;
}

/**
 * Scores one entry against a whole query. Returns 0 when the entry does not
 * match, so callers can filter on a positive score.
 */
export function scoreEntry(entry: SearchableEntry, query: string): number {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return 0;

  const name = entry.name.toLowerCase();
  const summary = entry.summary.toLowerCase();
  const category = entry.category?.toLowerCase() ?? "";
  const keywords = (entry.keywords ?? []).map((k) => k.toLowerCase());

  // A whole-query match on the name is the clearest intent there is, so it
  // outranks everything and short-circuits the token check.
  if (name === normalized) return FIELD_WEIGHTS.exactName;
  if (name.startsWith(normalized)) return FIELD_WEIGHTS.namePrefix;
  if (name.includes(normalized)) return FIELD_WEIGHTS.nameContains;
  if (words(name).includes(normalized)) return FIELD_WEIGHTS.nameWord;
  if (summary.includes(normalized)) return FIELD_WEIGHTS.summaryContains;
  if (category.includes(normalized)) return FIELD_WEIGHTS.categoryContains;
  if (keywords.some((keyword) => keyword.includes(normalized))) {
    return FIELD_WEIGHTS.keywordContains;
  }

  // Otherwise every token must match somewhere. Scores add up, so an entry
  // that matches several tokens beats one that matches a single token.
  const tokens = tokenize(query);
  if (tokens.length === 0) return 0;

  const nameWords = new Set(words(entry.name));
  let total = 0;
  for (const token of tokens) {
    const score = scoreToken(entry, token, nameWords);
    if (score === 0) return 0;
    total += score;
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
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  const seen = new Set<string>();
  const out: string[] = [];

  for (const token of tokens) {
    if (token.length < 3) continue;
    for (const entry of entries) {
      const name = entry.name.toLowerCase();
      if (!name.includes(token)) continue;
      if (seen.has(entry.name)) continue;
      seen.add(entry.name);
      out.push(entry.name);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
