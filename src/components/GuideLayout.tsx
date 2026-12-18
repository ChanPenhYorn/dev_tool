import Link from "next/link";
import { Children, isValidElement, type ReactNode } from "react";
import {
  absoluteUrl,
  AUTHOR_NAME,
  getGuide,
  getTool,
  PILLAR_GUIDE,
  relatedGuides,
  SITE_NAME,
} from "@/lib/site";
import { OG_IMAGE } from "@/lib/metadata";
import { guideModifiedDate } from "@/lib/contentDate";
import { AdSlot } from "./AdSlot";
import { GuideReadTracker } from "./GuideReadTracker";
import { JsonLd } from "./JsonLd";
import { NewsletterBlock } from "./NewsletterBlock";

export function GuideLayout({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  const guide = getGuide(slug);
  const url = absoluteUrl(`/guides/${slug}/`);
  const related = relatedGuides(slug);
  // The day the page's content last changed. The article data and the
  // sitemap's `lastmod` both use it, so they cannot disagree with each
  // other.
  //
  // The visible line keeps the registry's date, which means something
  // different: that is the day a human last read the prose. A page can
  // change after its last review (a link is added, the shared layout
  // changes), and a reader who is told a guide was last reviewed on the
  // day a mechanical edit ran has been told something false.
  const modified = guideModifiedDate(slug, guide.updated);
  // A guide with four or more sections gets a second unit before its middle
  // section, between sections and never inside a code block.
  const blocks = Children.toArray(children);
  const sections = blocks.flatMap((b, i) =>
    isValidElement(b) && b.type === "h2" ? [i] : [],
  );
  const midAd =
    sections.length >= 4 ? sections[Math.floor(sections.length / 2)] : -1;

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
            dateModified: modified,
            mainEntityOfPage: url,
            inLanguage: "en",
            image: absoluteUrl(OG_IMAGE.url),
            author: {
              "@type": "Person",
              name: AUTHOR_NAME,
              url: absoluteUrl("/about/"),
            },
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              url: absoluteUrl("/"),
            },
            // The tools the guide demonstrates, so a reader and a search
            // engine can see what the article is about.
            about: guide.relatedTools.map((slug) => ({
              "@type": "SoftwareApplication",
              name: getTool(slug).name,
              url: absoluteUrl(`/tools/${slug}/`),
            })),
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
          By{" "}
          <Link href="/about/" className="hover:text-fg">
            {AUTHOR_NAME}
          </Link>{" "}
          · Last reviewed <time dateTime={guide.updated}>{guide.updated}</time>
        </p>
      </header>
      <AdSlot placement="top" />
      <article className="prose-content mt-8">
        {blocks.slice(0, midAd === -1 ? undefined : midAd)}
        {midAd !== -1 && (
          <>
            <AdSlot
              placement="inline"
              pilot={slug === "print-dart-map-as-json"}
            />
            {blocks.slice(midAd)}
          </>
        )}
      </article>
      <GuideReadTracker slug={slug} />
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
                  className="text-accent underline underline-offset-2"
                >
                  {tool.name}
                </Link>{" "}
                <span className="text-fg-muted">— {tool.summary}</span>
              </li>
            );
          })}
        </ul>
      </aside>
      <aside className="mt-8">
        <h2 className="font-semibold">Related guides</h2>
        <ul className="mt-2 space-y-1.5 text-sm">
          {related.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/guides/${g.slug}/`}
                className="text-accent underline underline-offset-2"
              >
                {g.title}
              </Link>{" "}
              <span className="text-fg-muted">— {g.description}</span>
            </li>
          ))}
        </ul>
      </aside>
      <NewsletterBlock source={`guide-${slug}`} className="mt-8" />
    </div>
  );
}
