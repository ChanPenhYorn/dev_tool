"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { GuideSearchEntry } from "@/lib/site";
import { rankEntries, suggestionsFor } from "@/lib/toolSearch";

/**
 * Search over the guide registry. Uses the same ranking as the tool
 * directory, so one query behaves the same way in both places.
 */
export function GuideDirectory({
  guides,
  groupOrder,
}: {
  guides: GuideSearchEntry[];
  /** The topics, in the order they are listed on the page. */
  groupOrder: string[];
}) {
  const [query, setQuery] = useState("");

  const matches = useMemo(() => rankEntries(guides, query), [guides, query]);

  const suggestions = useMemo(
    () => (matches.length === 0 ? suggestionsFor(guides, query) : []),
    [matches.length, guides, query],
  );

  const hasQuery = query.trim().length > 0;

  // With no query the guides are listed under the topic they belong to, so
  // the index reads as a set of subjects instead of one flat run of 26
  // entries. A search shows the matches on their own, because a topic
  // heading above a single match is noise.
  //
  // The topics keep the order they are given in, not the order the search
  // ranking happens to return them in, so the page reads the same way every
  // time it is loaded.
  const grouped = useMemo(() => {
    if (hasQuery) return [];
    const byGroup = new Map<string, GuideSearchEntry[]>();
    for (const guide of matches) {
      const list = byGroup.get(guide.group) ?? [];
      list.push(guide);
      byGroup.set(guide.group, list);
    }
    return groupOrder
      .filter((heading) => byGroup.has(heading))
      .map((heading) => ({ heading, guides: byGroup.get(heading) ?? [] }));
  }, [matches, hasQuery, groupOrder]);

  return (
    <div>
      <div className="relative w-full max-w-md">
        <label htmlFor="guide-search" className="sr-only">
          Search guides
        </label>
        <input
          id="guide-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search guides, e.g. json, jwt, flutter"
          autoComplete="off"
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm"
        />
      </div>

      <p className="mt-3 text-xs text-fg-muted" aria-live="polite">
        {matches.length} {matches.length === 1 ? "guide" : "guides"}
        {hasQuery ? ` matching “${query.trim()}”` : ""}
      </p>

      {hasQuery ? (
        <ul className="mt-8 divide-y divide-border">
          {matches.map((g) => (
            <li key={g.slug} className="py-5">
              <Link
                href={`/guides/${g.slug}/`}
                className="text-lg font-medium hover:text-accent"
              >
                {g.name}
              </Link>
              <p className="mt-1 text-fg-muted">{g.summary}</p>
              <p className="mt-1 text-sm text-fg-muted">
                Reviewed <time dateTime={g.updated}>{g.updated}</time>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          {grouped.map((group) => (
            <section key={group.heading} className="mb-10 last:mb-0">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-fg-muted">
                {group.heading}
              </h2>
              <ul className="mt-3 divide-y divide-border">
                {group.guides.map((g) => (
                  <li key={g.slug} className="py-5">
                    <Link
                      href={`/guides/${g.slug}/`}
                      className="text-lg font-medium hover:text-accent"
                    >
                      {g.name}
                    </Link>
                    <p className="mt-1 text-fg-muted">{g.summary}</p>
                    <p className="mt-1 text-sm text-fg-muted">
                      Reviewed <time dateTime={g.updated}>{g.updated}</time>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {matches.length === 0 && (
        <div className="mt-5 text-sm text-fg-muted">
          <p>No guide matches “{query.trim()}”.</p>
          {suggestions.length > 0 && (
            <p className="mt-2">
              Try{" "}
              {suggestions.map((title, index) => (
                <span key={title}>
                  <button
                    type="button"
                    className="text-accent underline"
                    onClick={() => setQuery(title)}
                  >
                    {title}
                  </button>
                  {index < suggestions.length - 1 ? ", " : ""}
                </span>
              ))}
              .
            </p>
          )}
        </div>
      )}
    </div>
  );
}
