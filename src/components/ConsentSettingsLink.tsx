"use client";

import { ADSENSE_ENABLED } from "@/lib/ads";

/**
 * The "Privacy & cookie settings" link.
 *
 * Google's consent message tells visitors to "look for a link at the bottom of
 * this page or in the site menu to manage or withdraw consent in privacy and
 * cookie settings". IAB TCF requires that a visitor can change their mind
 * after consenting, so the link has to reopen the message with
 * googlefc.showRevocationMessage(), which clears the stored consent and draws
 * the message again.
 *
 * Google publishes the message through the AdSense tag, and that tag also
 * defines window.googlefc.showRevocationMessage (see
 * https://developers.google.com/funding-choices/fc-api-docs), so no separate
 * consent script is loaded here.
 *
 * Before the message has loaded, the link goes to /privacy/, which describes
 * what the site does with cookies and how to opt out.
 */
export function ConsentSettingsLink({ className }: { className?: string }) {
  if (!ADSENSE_ENABLED) {
    return (
      <a href="/privacy/" className={className}>
        Privacy
      </a>
    );
  }

  return (
    <a
      href="/privacy/"
      className={className}
      onClick={(event) => {
        const w = window as Window & {
          googlefc?: { showRevocationMessage?: () => void };
        };
        if (!w.googlefc?.showRevocationMessage) return;
        // Keep the link working as a link, but let the message open over the
        // page the visitor is on.
        event.preventDefault();
        w.googlefc.showRevocationMessage();
      }}
    >
      Privacy &amp; cookie settings
    </a>
  );
}
