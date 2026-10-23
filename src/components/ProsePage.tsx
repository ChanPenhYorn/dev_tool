import type { ReactNode } from "react";

export function ProsePage({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h1>
      {updated && (
        <p className="mt-2 text-sm text-fg-muted">
          Last updated <time dateTime={updated}>{updated}</time>
        </p>
      )}
      <div className="prose-content mt-6">{children}</div>
    </div>
  );
}
