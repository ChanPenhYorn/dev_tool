import Link from "next/link";
import { absoluteUrl } from "@/lib/site";
import { JsonLd } from "./JsonLd";

export interface BreadcrumbItem {
  /** The visible name of the page. */
  name: string;
  /** The path of the page, relative to the site root. */
  path: string;
}

/**
 * The breadcrumb trail of a page, both as the visible navigation and as
 * `BreadcrumbList` structured data.
 *
 * The last item is the current page: it is marked `aria-current` and is not
 * a link, because a reader cannot go anywhere from the page they are on.
 */
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: absoluteUrl(item.path),
          })),
        }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-fg-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, index) => {
            const last = index === items.length - 1;
            return (
              <li key={item.path} className="flex items-center gap-1.5">
                {index > 0 && (
                  <span aria-hidden className="text-fg-muted">
                    /
                  </span>
                )}
                {last ? (
                  <span aria-current="page" className="text-fg">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.path} className="hover:text-fg">
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
