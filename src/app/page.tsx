import Link from "next/link";
import { Lock, Zap, Code2 } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { HomeToolDiscovery } from "@/components/HomeToolDiscovery";
import { JsonLd } from "@/components/JsonLd";
import { NewsletterBlock } from "@/components/NewsletterBlock";
import { pageMetadata } from "@/lib/metadata";
import {
  AUTHOR_NAME,
  getGuide,
  getTool,
  GUIDES,
  PROFILES,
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

/**
 * Every guide, grouped by topic. The homepage listed only six of them, so
 * most guides had a link from the guide index but none from the page a
 * visitor is most likely to land on. Grouping keeps the list readable and
 * gives each guide a path from the homepage.
 */
const GUIDE_GROUPS: { heading: string; slugs: string[] }[] = [
  {
    heading: "JSON and API responses",
    slugs: [
      "how-to-debug-api-responses",
      "common-json-errors",
      "json-parse-object-object-not-valid-json",
      "format-validate-json",
      "compare-json-files",
      "deep-compare-objects-javascript",
      "compare-api-responses-staging-production",
      "validate-json-schema-ajv",
      "how-to-monitor-an-api-endpoint",
    ],
  },
  {
    heading: "Flutter and Dart",
    slugs: [
      "flutter-json-type-errors",
      "flutter-json-serialization",
      "json-to-dart-null-safety",
      "flutter-datetime-json",
      "print-dart-map-as-json",
      "flutter-color-from-hex",
      "css-box-shadow-to-flutter",
      "svg-to-flutter-custompainter-vs-flutter-svg",
    ],
  },
  {
    heading: "Auth and tokens",
    slugs: [
      "jwt-decoding-vs-verification",
      "jwt-expiration-exp-iat-nbf",
      "debug-401-unauthorized-jwt",
      "jsonwebtoken-errors",
    ],
  },
  {
    heading: "Encoding, time and text",
    slugs: [
      "url-encoding-explained",
      "base64-vs-base64url",
      "unix-timestamps-explained",
      "convert-local-time-to-utc",
      "javascript-regex-flags",
    ],
  },
];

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
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            alternateName: "Dev Penh",
            url: `${SITE_URL}/`,
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE_NAME,
            alternateName: "Dev Penh",
            url: `${SITE_URL}/`,
            logo: `${SITE_URL}/icon-512.png`,
            description: SITE_DESCRIPTION,
            founder: {
              "@type": "Person",
              name: AUTHOR_NAME,
              url: `${SITE_URL}/about/`,
            },
            sameAs: PROFILES,
          },
        ]}
      />
      <section className="py-12 sm:py-16">
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
          DevPenh — developer tools that keep your data in your browser
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-fg-muted">
          Format and compare JSON, decode JWTs, test regexes, encode URLs and
          Base64, convert timestamps, and generate Flutter code from JSON,
          colours and SVG. Free, fast and without accounts.
        </p>
      </section>

      <HomeToolDiscovery
        tools={TOOLS}
        popular={POPULAR_TOOLS}
        recent={RECENT_TOOLS.map((tool) => ({
          tool,
          meta: `Added ${addedLabel(tool.added)}`,
        }))}
      />

      <section aria-labelledby="what-heading" className="mt-16">
        <h2 id="what-heading" className="text-xl font-semibold">
          What you can do here
        </h2>
        <div className="mt-4 grid gap-8 sm:grid-cols-2">
          <div>
            <h3 className="font-medium">Debug JSON and API responses</h3>
            <p className="mt-1 text-sm text-fg-muted">
              Paste a response from a log or an API call into the{" "}
              <Link href="/tools/json-formatter/" className="hover:underline">
                JSON formatter
              </Link>{" "}
              to repair and format it, compare two responses side by side in the{" "}
              <Link href="/tools/json-diff/" className="hover:underline">
                JSON diff
              </Link>{" "}
              ignoring the fields that change on every request, and turn a
              sample payload into a Dart model with{" "}
              <Link href="/tools/json-to-dart/" className="hover:underline">
                JSON to Dart
              </Link>
              . When a request fails, the{" "}
              <Link href="/tools/jwt-decoder/" className="hover:underline">
                JWT decoder
              </Link>{" "}
              shows the claims an API is actually sending, including the{" "}
              <code>exp</code> time that explains a 401.
            </p>
          </div>
          <div>
            <h3 className="font-medium">Move designs into Flutter</h3>
            <p className="mt-1 text-sm text-fg-muted">
              Copy a colour, shadow or icon from a design tool and get the Dart
              for it:{" "}
              <Link href="/tools/flutter-color/" className="hover:underline">
                Flutter Color
              </Link>{" "}
              handles the <code>0xAARRGGBB</code> order that trips up{" "}
              <code>Color(0x1E88E5)</code>,{" "}
              <Link
                href="/tools/flutter-box-shadow/"
                className="hover:underline"
              >
                Flutter Box Shadow
              </Link>{" "}
              converts a CSS blur the way Flutter actually paints it, and{" "}
              <Link href="/tools/svg-to-flutter/" className="hover:underline">
                SVG to Flutter
              </Link>{" "}
              turns an icon into a <code>CustomPainter</code> with no
              dependency.
            </p>
          </div>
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
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {GUIDE_GROUPS.map((group) => (
            <div key={group.heading}>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-fg-muted">
                {group.heading}
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {group.slugs.map((slug) => {
                  const g = getGuide(slug);
                  return (
                    <li key={slug}>
                      <Link
                        href={`/guides/${slug}/`}
                        className="hover:underline"
                      >
                        {g.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="built-heading" className="mt-16">
        <h2 id="built-heading" className="text-xl font-semibold">
          How these tools are built
        </h2>
        <div className="mt-4 max-w-3xl space-y-3 text-sm text-fg-muted">
          <p>
            Every tool runs entirely in your browser as JavaScript. There is no
            backend that sees your input, no account to create, and nothing to
            install. That is why this site can be used for real configuration
            files, tokens and API payloads that would not belong in an upload
            form.
          </p>
          <p>
            The Flutter generators are not hand-wavy transcriptions: their
            output was run on a real Flutter SDK and compared, pixel by pixel,
            with how a browser paints the same input before the pages were
            published. Each tool page documents its exact behaviour and its
            limits — how arrays are matched in the diff, which SVG features are
            skipped, when numbers lose precision — so the output is predictable.
            The{" "}
            <Link href="/guides/" className="hover:underline">
              {GUIDES.length} guides
            </Link>{" "}
            cover the errors these tools exist to fix, from V8&apos;s JSON
            messages to JWT expiry bugs.
          </p>
        </div>
      </section>

      <NewsletterBlock source="homepage" className="mt-16" />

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
