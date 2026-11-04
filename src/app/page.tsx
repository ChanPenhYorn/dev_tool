import Link from "next/link";
import { Lock, Zap, Code2 } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { ToolCard } from "@/components/ToolCard";
import { ToolDirectory } from "@/components/ToolDirectory";
import { pageMetadata } from "@/lib/metadata";
import {
  getGuide,
  getTool,
  GUIDES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  TOOLS,
} from "@/lib/site";

export const metadata = pageMetadata({
  title: `${SITE_NAME} – ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

/** Curated starting points for the homepage, not a measured usage ranking. */
const POPULAR_TOOLS = [
  "json-formatter",
  "json-diff",
  "json-to-dart",
  "jwt-decoder",
  "base64-encoder",
  "timestamp-converter",
].map(getTool);

/** Newest tools first; dates come from the tool registry. */
const RECENT_TOOLS = [...TOOLS]
  .sort((a, b) => b.added.localeCompare(a.added))
  .slice(0, 4);

/** A short set of guides that match the tools shown above. */
const HOME_GUIDES = [
  "how-to-debug-api-responses",
  "common-json-errors",
  "format-validate-json",
  "flutter-json-type-errors",
  "flutter-json-serialization",
  "json-to-dart-null-safety",
].map(getGuide);

/** Tools and guides for the Flutter section, in display order. */
const FLUTTER_TOOLS = [
  "json-to-dart",
  "flutter-color",
  "flutter-box-shadow",
  "svg-to-flutter",
];
const FLUTTER_GUIDES = [
  "flutter-json-type-errors",
  "flutter-json-serialization",
  "flutter-datetime-json",
];

const POINTS = [
  {
    icon: Lock,
    title: "Processed on your device",
    text: "Tools run in JavaScript in your browser. Tokens, JSON and other input are not uploaded or stored by this site.",
  },
  {
    icon: Zap,
    title: "Instant results",
    text: "Output updates as you type. No sign-up, no waiting for a server round trip.",
  },
  {
    icon: Code2,
    title: "Precise feedback",
    text: "Exact error locations, explicit warnings about precision loss and expiry, and documentation on every page.",
  },
];

function addedLabel(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        }}
      />
      <section className="py-12 sm:py-16">
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Developer tools that keep your data in your browser
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-fg-muted">
          Format and compare JSON, decode JWTs, test regexes, encode URLs and
          Base64, convert timestamps, and generate Flutter code from JSON,
          colours and SVG. Free, fast and without accounts.
        </p>
      </section>

      <AdSlot placement="top" />

      <section aria-labelledby="popular-heading" className="mt-12">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="popular-heading" className="text-xl font-semibold">
            Popular tools
          </h2>
          <Link href="/tools/" className="text-sm text-accent hover:underline">
            All tools
          </Link>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-fg-muted">
          Curated starting points for JSON, API and Flutter work.
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_TOOLS.map((tool) => (
            <li key={tool.slug}>
              <ToolCard tool={tool} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="recent-heading" className="mt-14">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="recent-heading" className="text-xl font-semibold">
            Recently added
          </h2>
          <Link href="/tools/" className="text-sm text-accent hover:underline">
            All tools
          </Link>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-fg-muted">
          The newest tools, with the date each one was published.
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RECENT_TOOLS.map((tool) => (
            <li key={tool.slug}>
              <ToolCard tool={tool} meta={`Added ${addedLabel(tool.added)}`} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tools-heading" className="mt-16">
        <h2 id="tools-heading" className="text-xl font-semibold">
          All tools
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-fg-muted">
          Search by name or keyword, or filter by category.
        </p>
        <div className="mt-5">
          <ToolDirectory tools={TOOLS} />
        </div>
      </section>

      <section aria-labelledby="flutter-heading" className="mt-16">
        <h2 id="flutter-heading" className="text-xl font-semibold">
          For Flutter developers
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-fg-muted">
          Generated Dart is checked on a real Flutter SDK before it is
          published, and each page says which version.
        </p>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <ul className="space-y-3">
            {FLUTTER_TOOLS.map((slug) => {
              const t = getTool(slug);
              return (
                <li key={slug}>
                  <Link href={`/tools/${slug}/`} className="group block">
                    <span className="font-medium group-hover:text-accent">
                      {t.name}
                    </span>
                    <span className="block text-sm text-fg-muted">
                      {t.summary}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <ul className="space-y-3">
            {FLUTTER_GUIDES.map((slug) => {
              const g = getGuide(slug);
              return (
                <li key={slug}>
                  <Link href={`/guides/${slug}/`} className="group block">
                    <span className="font-medium group-hover:text-accent">
                      {g.title}
                    </span>
                    <span className="block text-sm text-fg-muted">Guide</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="why-heading" className="mt-16">
        <h2 id="why-heading" className="text-xl font-semibold">
          Why use these tools
        </h2>
        <ul className="mt-5 grid gap-6 sm:grid-cols-3">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon className="h-5 w-5 text-accent" aria-hidden />
              <p className="mt-2 font-medium">{title}</p>
              <p className="mt-1 text-sm text-fg-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="guides-heading" className="mt-16">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="guides-heading" className="text-xl font-semibold">
            Related guides
          </h2>
          <Link href="/guides/" className="text-sm text-accent hover:underline">
            All {GUIDES.length} guides
          </Link>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-fg-muted">
          Practical fixes for the problems these tools solve.
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {HOME_GUIDES.map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}/`} className="group block">
                <span className="font-medium group-hover:text-accent">
                  {g.title}
                </span>
                <span className="mt-1 block text-sm text-fg-muted">
                  {g.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 rounded-lg border border-border bg-bg-subtle p-5 text-sm">
        <p className="font-medium">A note on privacy</p>
        <p className="mt-1 text-fg-muted">
          Running in the browser means your input stays on your device, but it
          does not make sensitive data safe to paste anywhere. Read the{" "}
          <Link href="/privacy/" className="text-accent underline">
            privacy policy
          </Link>{" "}
          for exactly what this site does and does not collect.
        </p>
      </section>

      <AdSlot placement="page" />
    </div>
  );
}
