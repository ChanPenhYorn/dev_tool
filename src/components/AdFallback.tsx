import Link from "next/link";

/**
 * Shown when no ad renders. Deliberately labelled as site content, not as an
 * advertisement: it must never be mistaken for a paid unit, and it never asks
 * the visitor to disable a blocker. Links are internal, so a blocked ad leaves
 * a working page and a route back into the site.
 */
export function AdFallback({ className }: { className: string }) {
  return (
    <aside aria-label="More from DevPenh" className={className}>
      <div className="mx-auto max-w-xl rounded-lg border border-border bg-surface px-4 py-5 text-center">
        <p className="text-xs uppercase tracking-wide text-fg-muted">
          From DevPenh
        </p>
        <p className="mt-2 text-sm text-fg-muted">
          Ads keep these tools free, but they are optional and every tool works
          with or without them. Enjoy the rest of the site instead.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm font-medium">
          <Link href="/tools/" className="text-accent hover:underline">
            All tools
          </Link>
          <Link href="/guides/" className="text-accent hover:underline">
            Guides
          </Link>
          <Link href="/support/" className="text-accent hover:underline">
            Support
          </Link>
        </div>
      </div>
    </aside>
  );
}
