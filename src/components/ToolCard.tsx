import Link from "next/link";
import type { ToolMeta } from "@/lib/site";

/**
 * Shared tool card for the homepage and the searchable directory. `meta` is an
 * optional small line, for example the date a tool was added; it must describe
 * real data, never a popularity claim.
 */
export function ToolCard({ tool, meta }: { tool: ToolMeta; meta?: string }) {
  return (
    <Link
      href={`/tools/${tool.slug}/`}
      className="group flex h-full flex-col rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent"
    >
      <span className="text-xs font-medium uppercase tracking-wide text-fg-muted">
        {tool.category}
      </span>
      <span className="mt-1 font-semibold group-hover:text-accent">
        {tool.name}
      </span>
      <span className="mt-1 text-sm text-fg-muted">{tool.summary}</span>
      {meta && <span className="mt-3 text-xs text-fg-muted">{meta}</span>}
    </Link>
  );
}
