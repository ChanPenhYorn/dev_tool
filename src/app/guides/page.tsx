import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { pageMetadata } from "@/lib/metadata";
import { GUIDES } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Developer Guides",
  description:
    "Tested guides for API debugging: JSON errors and validation, Flutter JSON serialization and type errors, JSON diffs, JWTs, URL encoding, Unix timestamps, UTC and monitoring.",
  path: "/guides/",
});

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Guides
      </h1>
      <p className="mt-2 text-fg-muted">
        Short, practical explanations of the problems these tools help with.
        Examples are checked against real runtimes.
      </p>
      <AdSlot placement="top" />
      <ul className="mt-8 divide-y divide-border">
        {GUIDES.map((g) => (
          <li key={g.slug} className="py-5">
            <Link
              href={`/guides/${g.slug}/`}
              className="text-lg font-medium hover:text-accent"
            >
              {g.title}
            </Link>
            <p className="mt-1 text-fg-muted">{g.description}</p>
            <p className="mt-1 text-sm text-fg-muted">
              Updated <time dateTime={g.updated}>{g.updated}</time>
            </p>
          </li>
        ))}
      </ul>
      <AdSlot placement="page" />
    </div>
  );
}
