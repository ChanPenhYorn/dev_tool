"use client";

import { useEffect } from "react";
import { ensureGa } from "@/lib/ga";
import { ANALYTICS_TOKEN, beaconConfig, isOwnerBrowser } from "@/lib/owner";

/**
 * Loads the Cloudflare Web Analytics beacon, unless no token is set for the
 * build or this browser opted out on /exclude/. Automatic injection must be
 * off in the Cloudflare dashboard, or visits count twice and opted-out
 * browsers are still counted.
 *
 * Also starts Google Analytics 4 when the build sets NEXT_PUBLIC_GA4_ID
 * (see src/lib/ga.ts), under the same opt-out.
 */
export function Analytics() {
  useEffect(() => {
    ensureGa();
    if (!ANALYTICS_TOKEN || isOwnerBrowser(safeLocalStorage())) return;
    const script = document.createElement("script");
    script.defer = true;
    script.src = "https://static.cloudflareinsights.com/beacon.min.js";
    script.dataset.cfBeacon = beaconConfig(ANALYTICS_TOKEN);
    document.body.appendChild(script);
  }, []);
  return null;
}

export function safeLocalStorage(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}
