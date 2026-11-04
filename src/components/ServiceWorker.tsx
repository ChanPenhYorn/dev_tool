"use client";

import { useEffect } from "react";

/**
 * Registers public/sw.js so visited pages keep working offline and browsers
 * offer "Install app". Production builds only, so `npm run dev` never serves
 * stale cached pages.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Unsupported or blocked: the site works the same without it.
    });
  }, []);
  return null;
}
