"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ToolMeta } from "@/lib/site";
import { rankEntries, suggestionsFor } from "@/lib/toolSearch";
import { AdSlot } from "./AdSlot";
import { ToolCard } from "./ToolCard";
import {
  ALL_CATEGORIES,
  ToolFilters,
  type CategoryFilter,
} from "./ToolFilters";

interface RecentTool {
  tool: ToolMeta;
  meta: string;
}

export function HomeToolDiscovery({
  tools,
  popular,
  recent,
}: {
  tools: ToolMeta[];
  popular: ToolMeta[];
  recent: RecentTool[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>(ALL_CATEGORIES);
  const q = query.trim();

  const matches = useMemo(() => {
    const inCategory =
      category === ALL_CATEGORIES
        ? tools
        : tools.filter((tool) => tool.category === category);
    return rankEntries(inCategory, query);
  }, [tools, query, category]);

  const hasFilters = q.length > 0 || category !== ALL_CATEGORIES;
  const suggestions = useMemo(
    () => (matches.length === 0 ? suggestionsFor(tools, query) : []),
    [matches.length, tools, query],
  );

  function reset() {
    setQuery("");
    setCategory(ALL_CATEGORIES);
  }

  return (
    <>
      <section aria-labelledby="find-heading" className="mt-8">
        <h2 id="find-heading" className="sr-only">
          Find a tool
        </h2>
        <ToolFilters
          tools={tools}
          query={query}
          category={category}
          onQueryChange={setQuery}
          onCategoryChange={setCategory}
          searchId="home-tool-search"
          resultCount={matches.length}
        />
        <p className="mt-3 text-xs text-fg-muted" aria-live="polite">
          {matches.length} {matches.length === 1 ? "tool" : "tools"}
          {category !== ALL_CATEGORIES ? ` in ${category}` : ""}
          {q ? ` matching “${query.trim()}”` : ""}
        </p>
      </section>

      <AdSlot placement="top" />

      {hasFilters ? (
        <section aria-labelledby="matches-heading" className="mt-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="matches-heading" className="text-xl font-semibold">
              Matching tools
            </h2>
            <button
              type="button"
              className="text-sm text-accent hover:underline"
              onClick={reset}
            >
              Clear filters
            </button>
          </div>
          {matches.length > 0 ? (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {matches.map((tool) => (
                <li key={tool.slug}>
                  <ToolCard tool={tool} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 text-sm text-fg-muted">
              <p>
                No tool matches the current filters. Try a shorter word or clear
                the category.
              </p>
              {suggestions.length > 0 && (
                <p className="mt-2">
                  Try{" "}
                  {suggestions.map((name, index) => (
                    <span key={name}>
                      <button
                        type="button"
                        className="text-accent underline"
                        onClick={() => setQuery(name)}
                      >
                        {name}
                      </button>
                      {index < suggestions.length - 1 ? ", " : ""}
                    </span>
                  ))}
                  .
                </p>
              )}
            </div>
          )}
        </section>
      ) : (
        <>
          <section aria-labelledby="popular-heading" className="mt-12">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="popular-heading" className="text-xl font-semibold">
                Popular tools
              </h2>
              <Link
                href="/tools/"
                className="text-sm text-accent hover:underline"
              >
                All tools
              </Link>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-fg-muted">
              Curated starting points for JSON, API and Flutter work.
            </p>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {popular.map((tool) => (
                <li key={tool.slug}>
                  <ToolCard tool={tool} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="recent-heading" className="mt-14">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="recent-heading" className="text-xl font-semibold">
                Recently added
              </h2>
              <Link
                href="/tools/"
                className="text-sm text-accent hover:underline"
              >
                All tools
              </Link>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-fg-muted">
              The newest tools, with the date each one was published.
            </p>
            <ul className="mt-5 divide-y divide-border rounded-lg border border-border bg-surface">
              {recent.map(({ tool, meta }) => (
                <li key={tool.slug}>
                  <Link
                    href={`/tools/${tool.slug}/`}
                    className="group flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-bg-subtle sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-xs font-medium uppercase tracking-wide text-fg-muted">
                          {tool.category}
                        </span>
                        <span className="font-medium group-hover:text-accent">
                          {tool.name}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-sm text-fg-muted">
                        {tool.summary}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-fg-muted">
                      {meta}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}
