"use client";

import { useMemo, useState } from "react";
import type { ToolMeta } from "@/lib/site";
import { rankEntries, suggestionsFor } from "@/lib/toolSearch";
import {
  ALL_CATEGORIES,
  ToolFilters,
  type CategoryFilter,
} from "./ToolFilters";
import { ToolCard } from "./ToolCard";

export function ToolDirectory({ tools }: { tools: ToolMeta[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>(ALL_CATEGORIES);

  const matches = useMemo(() => {
    const inCategory =
      category === ALL_CATEGORIES
        ? tools
        : tools.filter((tool) => tool.category === category);
    return rankEntries(inCategory, query);
  }, [tools, query, category]);

  const hasFilters = query.length > 0 || category !== ALL_CATEGORIES;
  const suggestions = useMemo(
    () => (matches.length === 0 ? suggestionsFor(tools, query) : []),
    [matches.length, tools, query],
  );

  function reset() {
    setQuery("");
    setCategory(ALL_CATEGORIES);
  }

  return (
    <div>
      <ToolFilters
        tools={tools}
        query={query}
        category={category}
        onQueryChange={setQuery}
        onCategoryChange={setCategory}
      />

      <p className="mt-3 text-xs text-fg-muted" aria-live="polite">
        {matches.length} {matches.length === 1 ? "tool" : "tools"}
        {category !== ALL_CATEGORIES ? ` in ${category}` : ""}
        {query ? ` matching “${query.trim()}”` : ""}
      </p>

      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((tool) => (
          <li key={tool.slug}>
            <ToolCard tool={tool} />
          </li>
        ))}
      </ul>

      {matches.length === 0 && (
        <div className="mt-5 text-sm text-fg-muted">
          <p>No tool matches the current filters.</p>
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
          {hasFilters && (
            <button
              type="button"
              className="mt-2 text-accent underline"
              onClick={reset}
            >
              Clear search and category
            </button>
          )}
        </div>
      )}
    </div>
  );
}
