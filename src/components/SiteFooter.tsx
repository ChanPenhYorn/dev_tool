import Link from "next/link";
import { GUIDES, PAYPAL_ENABLED, SITE_NAME, TOOLS } from "@/lib/site";
import {
  NEWSLETTER_ENABLED,
  NEWSLETTER_RSS_URL,
  NEWSLETTER_URL,
} from "@/lib/newsletter";
import { ConsentSettingsLink } from "./ConsentSettingsLink";
import { InstallButton } from "./InstallButton";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-bg-subtle text-sm">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-semibold">{SITE_NAME}</p>
          <p className="mt-2 text-fg-muted">
            Tools run entirely in your browser. Your input is not uploaded or
            stored by this site.
          </p>
          <InstallButton />
        </div>
        <FooterList
          title="Tools"
          items={TOOLS.map((t) => ({
            href: `/tools/${t.slug}/`,
            label: t.name,
          }))}
        />
        <FooterList
          title="Site"
          items={[
            { href: "/guides/", label: `Guides (${GUIDES.length})` },
            { href: "/about/", label: "About" },
            ...(PAYPAL_ENABLED
              ? [{ href: "/support/", label: "Support" }]
              : []),
            ...(NEWSLETTER_ENABLED
              ? [
                  { href: NEWSLETTER_URL, label: "Newsletter" },
                  { href: NEWSLETTER_RSS_URL, label: "Newsletter RSS" },
                ]
              : []),
            { href: "/contact/", label: "Contact" },
            { href: "/terms/", label: "Terms" },
            /*
              The operator's other browser-tools site. It is the same kind of
              thing — free utilities that run in the visitor's browser — so
              the link is a genuine recommendation rather than a gesture.
            */
            { href: "https://filefitkit.com/", label: "FileFitKit" },
          ]}
        />
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-4 text-fg-muted">
          © {new Date().getFullYear()} {SITE_NAME}. Provided as is, without
          warranty. <ConsentSettingsLink className="hover:underline" />
        </p>
      </div>
    </footer>
  );
}

function FooterList({
  title,
  items,
}: {
  title: string;
  items: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="font-semibold">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((item) => (
          <li key={item.href}>
            {/*
              An external link is a plain anchor. Next's router would try to
              prefetch and client-navigate to another origin, which does not
              work and only adds weight to the footer.
            */}
            {item.href.startsWith("http") ? (
              <a
                href={item.href}
                className="text-fg-muted hover:text-fg"
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.label}
              </a>
            ) : (
              <Link href={item.href} className="text-fg-muted hover:text-fg">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
