import Link from "next/link";
import type { Metadata } from "next";
import { TOOLS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-fg-muted">
        The page you requested does not exist. Try one of the tools instead:
      </p>
      <ul className="mt-6 space-y-2">
        {TOOLS.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/tools/${t.slug}/`}
              className="text-accent hover:underline"
            >
              {t.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
