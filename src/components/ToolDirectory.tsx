"use client";

import { useState } from "react";
import type { ToolMeta } from "@/lib/site";
import {
  ALL_CATEGORIES,
  ToolFilters,
  type CategoryFilter,
} from "./ToolFilters";
import { ToolCard } from "./ToolCard";

export function ToolDirectory({ tools }: { tools: ToolMeta[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>(ALL_CATEGORIES);
  const q = query.trim().toLowerCase();

  const matches = tools.filter((tool) => {
    if (category !== ALL_CATEGORIES && tool.category !== category) return false;
    if (!q) return true;
    return [tool.name, tool.summary, tool.category, ...tool.keywords].some(
      (field) => field.toLowerCase().includes(q),
    );
  });

  const hasFilters = q.length > 0 || category !== ALL_CATEGORIES;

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
        {q ? ` matching “${query.trim()}”` : ""}
      </p>

      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((tool) => (
          <li key={tool.slug}>
            <ToolCard tool={tool} />
          </li>
        ))}
      </ul>

      {matches.length === 0 && (
        <p className="mt-5 text-sm text-fg-muted">
          No tool matches the current filters.{" "}
          {hasFilters && (
            <button
              type="button"
              className="text-accent underline"
              onClick={reset}
            >
              Clear search and category
            </button>
          )}
        </p>
      )}
    </div>
  );
}
