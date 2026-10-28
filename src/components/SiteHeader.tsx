import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/tools/", label: "Tools" },
  { href: "/guides/", label: "Guides" },
  { href: "/about/", label: "About" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-bg">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-accent text-accent-fg">
            {/* Same mark as src/app/icon.svg, so the logo matches the favicon. */}
            <svg viewBox="4 6 24 20" className="h-4 w-4" aria-hidden>
              <path
                d="M11 10l-5 6 5 6M21 10l5 6-5 6M18 8l-4 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>{SITE_NAME}</span>
        </Link>
        <nav
          aria-label="Main"
          className="ml-auto flex items-center gap-1 text-sm"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-2.5 py-1.5 text-fg-muted hover:bg-bg-subtle hover:text-fg sm:px-3"
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
