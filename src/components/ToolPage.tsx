import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import {
  absoluteUrl,
  GUIDES,
  SITE_NAME,
  TOOLS,
  type ToolMeta,
} from "@/lib/site";
import { AdSlot } from "./AdSlot";
import { JsonLd } from "./JsonLd";
import { ToolFaq } from "./ToolFaq";
import { ToolTracker } from "./ToolTracker";

export function ToolPage({
  tool,
  intro,
  privacy,
  children,
  docs,
}: {
  tool: ToolMeta;
  intro: ReactNode;
  privacy: ReactNode;
  children: ReactNode;
  docs: ReactNode;
}) {
  const related = TOOLS.filter((t) => t.slug !== tool.slug);
  const guides = GUIDES.filter((g) => g.relatedTools.includes(tool.slug));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: tool.name,
            url: absoluteUrl(`/tools/${tool.slug}/`),
            description: tool.description,
            applicationCategory: "DeveloperApplication",
            applicationSubCategory: tool.category,
            operatingSystem: "Any",
            browserRequirements: "Requires JavaScript",
            isAccessibleForFree: true,
            // The tool runs entirely on the reader's device, which is the
            // one thing that separates it from the alternatives.
            featureList:
              "Runs locally in the browser; no upload and no account",
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              url: absoluteUrl("/"),
            },
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: absoluteUrl("/"),
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Tools",
                item: absoluteUrl("/tools/"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: tool.name,
                item: absoluteUrl(`/tools/${tool.slug}/`),
              },
            ],
          },
        ]}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-fg-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-fg">
              Home
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href="/tools/" className="hover:text-fg">
              Tools
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-fg">
            {tool.name}
          </li>
        </ol>
      </nav>

      <header className="mt-4 max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {tool.name}
        </h1>
        <div className="mt-2 text-fg-muted">{intro}</div>
      </header>

      <AdSlot placement="tool-top" />

      <section aria-label={`${tool.name} tool`} className="mt-6">
        <ToolTracker slug={tool.slug}>{children}</ToolTracker>
      </section>

      <aside className="mt-6 flex gap-3 rounded-lg border border-border bg-bg-subtle p-4 text-sm">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ok" aria-hidden />
        <div>
          <p className="font-medium">How your data is handled</p>
          <div className="mt-1 text-fg-muted">{privacy}</div>
        </div>
      </aside>

      <AdSlot placement="tool-mid" />

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="prose-content min-w-0 max-w-3xl">
          {docs}
          <ToolFaq slug={tool.slug} />
        </article>
        <aside className="space-y-8 text-sm">
          {guides.length > 0 && (
            <div>
              <h2 className="font-semibold">Related guides</h2>
              <ul className="mt-2 space-y-2">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/guides/${g.slug}/`}
                      className="text-accent hover:underline"
                    >
                      {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="font-semibold">Other tools</h2>
            <ul className="mt-2 space-y-2">
              {related.map((t) => (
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
          <AdSlot placement="sidebar" />
        </aside>
      </div>

      <AdSlot placement="tool" />
    </div>
  );
}
