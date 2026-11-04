"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import type { ToolCategory, ToolMeta } from "@/lib/site";
import { ToolCard } from "./ToolCard";

const ALL = "All";
type CategoryFilter = ToolCategory | typeof ALL;

export function ToolDirectory({ tools }: { tools: ToolMeta[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>(ALL);
  const q = query.trim().toLowerCase();

  const categories: CategoryFilter[] = [
    ALL,
    ...Array.from(new Set(tools.map((t) => t.category))),
  ];

  const matches = tools.filter((tool) => {
    if (category !== ALL && tool.category !== category) return false;
    if (!q) return true;
    return [tool.name, tool.summary, tool.category, ...tool.keywords].some(
      (field) => field.toLowerCase().includes(q),
    );
  });

  const hasFilters = q.length > 0 || category !== ALL;

  function reset() {
    setQuery("");
    setCategory(ALL);
  }

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            aria-hidden
          />
          <label htmlFor="tool-search" className="sr-only">
            Search tools
          </label>
          <input
            id="tool-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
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
              item === ALL
                ? tools.length
                : tools.filter((tool) => tool.category === item).length;
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border text-fg-muted hover:border-accent hover:text-fg"
                }`}
              >
                {item}
                <span
                  className={active ? "ml-1 opacity-80" : "ml-1 opacity-60"}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-xs text-fg-muted" aria-live="polite">
        {matches.length} {matches.length === 1 ? "tool" : "tools"}
        {category !== ALL ? ` in ${category}` : ""}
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
