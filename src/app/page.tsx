import Link from "next/link";
import { Lock, Zap, Code2 } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { ToolDirectory } from "@/components/ToolDirectory";
import { pageMetadata } from "@/lib/metadata";
import {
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
          Format and compare JSON, decode JWTs, encode URLs and convert Unix
          timestamps. Free, fast and without accounts.
        </p>
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="sr-only">
          Tools
        </h2>
        <ToolDirectory tools={TOOLS} />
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
            Guides
          </h2>
          <Link href="/guides/" className="text-sm text-accent hover:underline">
            All guides
          </Link>
        </div>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {GUIDES.map((g) => (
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
