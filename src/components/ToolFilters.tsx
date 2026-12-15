"use client";

import { Search } from "lucide-react";
import { useEffect } from "react";
import { track } from "@/lib/ga";
import type { ToolCategory, ToolMeta } from "@/lib/site";

export const ALL_CATEGORIES = "All";
export type CategoryFilter = ToolCategory | typeof ALL_CATEGORIES;

export function ToolFilters({
  tools,
  query,
  category,
  onQueryChange,
  onCategoryChange,
  searchId = "tool-search",
  resultCount,
}: {
  tools: ToolMeta[];
  query: string;
  category: CategoryFilter;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: CategoryFilter) => void;
  searchId?: string;
  /** How many entries the current query matched, sent with the event. */
  resultCount?: number;
}) {
  // search_tools after typing pauses. Sends the query length and the number
  // of matches only, never the query text, which could contain anything. A
  // result count of 0 marks a search that found nothing, which is the signal
  // for a missing tool.
  const length = query.trim().length;
  useEffect(() => {
    if (length === 0) return;
    const timer = setTimeout(
      () =>
        track("search_tools", {
          query_length: length,
          ...(resultCount !== undefined ? { result_count: resultCount } : {}),
          ...(category !== ALL_CATEGORIES ? { tool_category: category } : {}),
        }),
      1500,
    );
    return () => clearTimeout(timer);
  }, [length, category, resultCount]);

  const categories: CategoryFilter[] = [
    ALL_CATEGORIES,
    ...Array.from(new Set(tools.map((tool) => tool.category))),
  ];

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
      <div className="relative w-full max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
          aria-hidden
        />
        <label htmlFor={searchId} className="sr-only">
          Search tools
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search tools, e.g. jwt, epoch, diff"
          autoComplete="off"
          className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm"
        />
      </div>

      <div
        role="group"
        aria-label="Filter tools by category"
        className="flex flex-wrap gap-2"
      >
        {categories.map((item) => {
          const count =
            item === ALL_CATEGORIES
              ? tools.length
              : tools.filter((tool) => tool.category === item).length;
          const active = category === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(item)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border text-fg-muted hover:border-accent hover:text-fg"
              }`}
            >
              {item}
              <span className="ml-1">{count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
