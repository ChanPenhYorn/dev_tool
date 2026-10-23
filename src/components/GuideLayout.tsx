import Link from "next/link";
import type { ReactNode } from "react";
import {
  absoluteUrl,
  getGuide,
  getTool,
  PILLAR_GUIDE,
  SITE_NAME,
} from "@/lib/site";
import { AdSlot } from "./AdSlot";
import { JsonLd } from "./JsonLd";

export function GuideLayout({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  const guide = getGuide(slug);
  const url = absoluteUrl(`/guides/${slug}/`);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
      <JsonLd
        data={[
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
                name: "Guides",
                item: absoluteUrl("/guides/"),
              },
              {
                "@type": "ListItem",
                position: 3,
                name: guide.title,
                item: url,
              },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "TechArticle",
            headline: guide.title,
            description: guide.description,
            datePublished: guide.published,
            dateModified: guide.updated,
            mainEntityOfPage: url,
            author: {
              "@type": "Organization",
              name: SITE_NAME,
              url: absoluteUrl("/about/"),
            },
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              url: absoluteUrl("/"),
            },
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
            <Link href="/guides/" className="hover:text-fg">
              Guides
            </Link>
          </li>
        </ol>
      </nav>
      <header className="mt-4">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {guide.title}
        </h1>
        <p className="mt-2 text-fg-muted">{guide.description}</p>
        <p className="mt-2 text-sm text-fg-muted">
          Last reviewed <time dateTime={guide.updated}>{guide.updated}</time>
        </p>
      </header>
      <article className="prose-content mt-8">{children}</article>
      <AdSlot placement="guide" />
      {slug !== PILLAR_GUIDE && (
        <p className="mt-10 text-sm text-fg-muted">
          Part of the API debugging series. Start with{" "}
          <Link
            href={`/guides/${PILLAR_GUIDE}/`}
            className="text-accent underline"
          >
            {getGuide(PILLAR_GUIDE).title}
          </Link>
          .
        </p>
      )}
      <aside className="mt-12 rounded-lg border border-border bg-bg-subtle p-4">
        <h2 className="font-semibold">Try the tools</h2>
        <ul className="mt-2 space-y-1.5 text-sm">
          {guide.relatedTools.map((s) => {
            const tool = getTool(s);
            return (
              <li key={s}>
                <Link
                  href={`/tools/${s}/`}
                  className="text-accent hover:underline"
                >
                  {tool.name}
                </Link>{" "}
                <span className="text-fg-muted">— {tool.summary}</span>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
