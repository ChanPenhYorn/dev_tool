"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useState } from "react";
import type { ToolMeta } from "@/lib/site";

export function ToolDirectory({ tools }: { tools: ToolMeta[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = q
    ? tools.filter((t) =>
        [t.name, t.summary, t.category, ...t.keywords].some((field) =>
          field.toLowerCase().includes(q),
        ),
      )
    : tools;

  return (
    <div>
      <div className="relative max-w-md">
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
      <p className="sr-only" aria-live="polite">
        {matches.length} {matches.length === 1 ? "tool" : "tools"} found
      </p>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/tools/${t.slug}/`}
              className="group flex h-full flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent"
            >
              <span className="text-xs font-medium uppercase tracking-wide text-fg-muted">
                {t.category}
              </span>
              <span className="mt-1 font-semibold group-hover:text-accent">
                {t.name}
              </span>
              <span className="mt-1 text-sm text-fg-muted">{t.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      {matches.length === 0 && (
        <p className="mt-5 text-sm text-fg-muted">
          No tool matches &ldquo;{query}&rdquo;. Try a different word or{" "}
          <button
            type="button"
            className="text-accent underline"
            onClick={() => setQuery("")}
          >
            show all tools
          </button>
          .
        </p>
      )}
    </div>
  );
}
