import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { ServiceWorker } from "@/components/ServiceWorker";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  AD_FRAME_ORIGIN,
  ADS_ENABLED,
  ADSENSE_ENABLED,
  ADSENSE_PUBLISHER_ID,
} from "@/lib/ads";
import { GA4_ENABLED } from "@/lib/analytics";
import { OG_IMAGE } from "@/lib/metadata";
import { NEWSLETTER_ENABLED } from "@/lib/newsletter";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} – ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
  formatDetection: { telephone: false },
  // Full-screen when opened from an iOS home screen shortcut. The manifest
  // (src/app/manifest.ts) covers Android and desktop installs.
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "default",
  },
  // AdSense site-ownership check. A plain meta tag; loads no ad code.
  other: { "google-adsense-account": ADSENSE_PUBLISHER_ID },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1115" },
  ],
};

// Delivered as a <meta> tag so it works on any static host and applies only
// to documents. 'unsafe-inline' is required for Next.js's inline hydration
// payload and the theme script. frame-ancestors cannot be set via <meta>;
// public/_headers sends X-Frame-Options for that. The cloudflareinsights hosts
// let Cloudflare's injected Web Analytics beacon load and report page views.
// Ad units: Adsterra in its own frame, AdSense in Google's ad frames. Omitted
// entirely when no network is on, because an empty frame-src is invalid.
const AD_FRAME_SOURCES = [
  ...(ADS_ENABLED ? [AD_FRAME_ORIGIN] : []),
  ...(ADSENSE_ENABLED
    ? [
        "https://*.googlesyndication.com",
        "https://*.doubleclick.net",
        "https://*.google.com",
        // Google publishes the certified consent message (CMP ID 300) through
        // the AdSense tag, from this host.
        "https://fundingchoicesmessages.google.com",
        // Google's ad traffic quality check runs in a frame.
        "https://*.adtrafficquality.google",
      ]
    : []),
];

// AdSense (when enabled) expands script, image, font, connect and frame
// sources for Google's ad hosts. Google supports only a strict, per-response
// nonce CSP for AdSense, which a static export cannot produce; this allowlist
// is the documented compromise (docs/ad-monetization.md, "AdSense
// implementation").
const CSP = [
  "default-src 'self'",
  [
    // Cloudflare Web Analytics beacon, injected by the host (see /privacy/).
    "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
    ...(GA4_ENABLED ? ["https://www.googletagmanager.com"] : []),
    ...(ADSENSE_ENABLED
      ? [
          "'unsafe-eval'",
          "https://pagead2.googlesyndication.com",
          "https://*.googlesyndication.com",
          "https://*.doubleclick.net",
          "https://*.google.com",
          "https://*.googleadservices.com",
          // The AdSense tag loads Google's certified consent message from
          // this host.
          "https://fundingchoicesmessages.google.com",
          // Google checks the ad traffic quality from these hosts.
          "https://*.adtrafficquality.google",
        ]
      : []),
  ].join(" "),
  "style-src 'self' 'unsafe-inline'",
  [
    "img-src 'self' data:",
    ...(GA4_ENABLED
      ? ["https://www.googletagmanager.com", "https://*.google-analytics.com"]
      : []),
    ...(ADSENSE_ENABLED
      ? [
          "https://*.googlesyndication.com",
          "https://*.doubleclick.net",
          "https://*.google.com",
          "https://*.gstatic.com",
          // The consent message draws in a Google frame.
          "https://fundingchoicesmessages.google.com",
          // Google's ad traffic quality check sends a pixel.
          "https://*.adtrafficquality.google",
        ]
      : []),
  ].join(" "),
  ADSENSE_ENABLED ? "font-src 'self' https://*.gstatic.com" : "font-src 'self'",
  [
    "connect-src 'self' https://cloudflareinsights.com",
    // Google Analytics 4, only when NEXT_PUBLIC_GA4_ID is set (src/lib/ga.ts).
    ...(GA4_ENABLED
      ? [
          "https://*.google-analytics.com",
          "https://*.analytics.google.com",
          "https://www.googletagmanager.com",
        ]
      : []),
    ...(ADSENSE_ENABLED
      ? [
          "https://pagead2.googlesyndication.com",
          "https://*.googlesyndication.com",
          "https://*.doubleclick.net",
          "https://*.google.com",
          "https://*.googleadservices.com",
          // The consent message asks the browser for the visitor's region and
          // reads the consent it stored.
          "https://fundingchoicesmessages.google.com",
          // Google checks the ad traffic quality from these hosts.
          "https://*.adtrafficquality.google",
        ]
      : []),
  ].join(" "),
  ...(AD_FRAME_SOURCES.length > 0
    ? [`frame-src ${AD_FRAME_SOURCES.join(" ")}`]
    : []),
  "object-src 'none'",
  "base-uri 'self'",
  // The newsletter form posts straight to Buttondown's embed-subscribe
  // endpoint. It must be a plain form submission, not a fetch, so the
  // browser follows the response to finish the CAPTCHA check.
  NEWSLETTER_ENABLED
    ? `form-action 'self' https://buttondown.com`
    : "form-action 'self'",
].join("; ");

// Applies the saved or system theme before first paint to avoid a flash.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Opens the connection to the ad frame host while the page's
            JavaScript loads, so the first AdSlot iframe skips DNS, TCP and
            TLS setup. The frame host is same-site, so the browser reuses the
            connection for the iframe. */}
        {ADS_ENABLED && <link rel="preconnect" href={AD_FRAME_ORIGIN} />}
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
        >
          Skip to content
        </a>
        <ServiceWorker />
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
