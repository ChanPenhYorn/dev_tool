import Link from "next/link";
import { PAYPAL_ENABLED, SITE_NAME } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

/** `mobileHidden` drops the item from the bar on narrow screens to keep it on
 * one line; every hidden page is still linked from the footer. */
const NAV = [
  { href: "/tools/", label: "Tools", mobileHidden: false },
  { href: "/guides/", label: "Guides", mobileHidden: false },
  // With a fourth item the bar no longer fits a phone, so About moves to the
  // footer there. Support is the newer, less essential link, so it stays.
  { href: "/about/", label: "About", mobileHidden: PAYPAL_ENABLED },
  ...(PAYPAL_ENABLED
    ? [{ href: "/support/", label: "Support", mobileHidden: false }]
    : []),
];

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-bg">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          {/*
            Fixed brand colours, not the theme accent: src/app/icon.svg and the
            favicon use #2357d9 with a white mark, while the dark theme changes
            --accent to #7ea2ff. Keeping this fixed makes the header logo and
            favicon match in both themes.
          */}
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#2357d9] text-white">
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
          {/* With Support in the bar, phones get the mark only so all four
              items fit on one line. */}
          <span className={PAYPAL_ENABLED ? "hidden sm:inline" : undefined}>
            {SITE_NAME}
          </span>
        </Link>
        <nav
          aria-label="Main"
          className="ml-auto flex items-center gap-1 text-sm"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-2 py-1.5 text-fg-muted hover:bg-bg-subtle hover:text-fg sm:px-3 ${
                item.mobileHidden ? "hidden sm:inline-flex" : ""
              }`}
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
