"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ADSENSE_CLIENT,
  adsenseSlotFor,
  type AdsensePlacement,
} from "@/lib/ads";
import { isOwnerBrowser } from "@/lib/owner";
import { AdFallback } from "./AdFallback";
import { safeLocalStorage } from "./Analytics";

/**
 * How long a unit may stay empty before the slot shows its fallback. AdSense
 * writes data-ad-status="unfilled" when it has no ad; without a report (blocked
 * script, no connection) this timer keeps a blank reserved box from staying on
 * the page.
 */
const ADSENSE_STATUS_TIMEOUT_MS = 15000;

const WRAPPER: Record<AdsensePlacement, string> = {
  page: "mt-12",
  guide: "mt-12",
  inline: "my-10",
};

/**
 * Injected only by this component, so the script is never requested on a page
 * without an AdSense unit (in particular, never on a tool page). One request per
 * page load even when a guide has two units.
 */
let scriptRequest: Promise<void> | null = null;

function loadAdsenseScript(): Promise<void> {
  if (scriptRequest) return scriptRequest;
  scriptRequest = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("AdSense script failed to load"));
    document.head.appendChild(script);
  });
  // Allow a later mount to retry after a network failure.
  scriptRequest.catch(() => {
    scriptRequest = null;
  });
  return scriptRequest;
}

/**
 * A manual AdSense unit. Google's code runs in this page, unlike Adsterra's
 * iframe, so this component must only be used on pages without tool input:
 * the homepage, the guide index and the guides (src/lib/ads.ts). Renders
 * nothing unless NEXT_PUBLIC_ADSENSE_ENABLED=true, the consent platform is
 * confirmed, and the placement's slot ID is set.
 *
 * When Google has no ad for the unit (site not approved yet, no fill, script
 * blocked or slow) it renders `fallback` instead, which AdSlot sets to the
 * Adsterra frame. Without a fallback it shows the house card, or nothing for
 * the mid-article unit.
 */
export function AdsenseUnit({
  placement,
  fallback,
}: {
  placement: AdsensePlacement;
  fallback?: ReactNode;
}) {
  const slot = adsenseSlotFor(placement);
  if (!slot) return null;
  return (
    <AdsenseUnitFrame placement={placement} slot={slot} fallback={fallback} />
  );
}

function AdsenseUnitFrame({
  placement,
  slot,
  fallback,
}: {
  placement: AdsensePlacement;
  slot: string;
  fallback?: ReactNode;
}) {
  const insRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);
  const [hidden, setHidden] = useState(false);
  const [unfilled, setUnfilled] = useState(false);

  useEffect(() => {
    // Owner browsers load no ads, so the owner cannot add impressions or
    // clicks to their own account.
    if (isOwnerBrowser(safeLocalStorage())) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is known only in the browser
      setHidden(true);
      return;
    }

    const ins = insRef.current;
    if (!ins) return;

    const readStatus = () => {
      if (ins.getAttribute("data-ad-status") === "unfilled") setUnfilled(true);
    };
    readStatus();

    // AdSense sets data-ad-status after the request resolves. Observing it
    // hides an unfilled unit without polling.
    const observer = new MutationObserver(readStatus);
    observer.observe(ins, {
      attributes: true,
      attributeFilter: ["data-ad-status"],
    });
    const timer = setTimeout(() => {
      setUnfilled((current) => current || !ins.getAttribute("data-ad-status"));
    }, ADSENSE_STATUS_TIMEOUT_MS);

    if (!pushed.current) {
      pushed.current = true;
      // A blocked or failed script can never fill the unit, so fall back now
      // rather than after the timeout.
      void loadAdsenseScript().catch(() => setUnfilled(true));
      try {
        const win = window as Window & { adsbygoogle?: unknown[] };
        (win.adsbygoogle = win.adsbygoogle || []).push({});
      } catch {
        // Leave it to the timeout: the ad cannot fill without the script.
      }
    }

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  if (hidden) return null;

  if (unfilled) {
    if (fallback !== undefined) return <>{fallback}</>;
    // A mid-article house card interrupts reading; drop the slot instead.
    if (placement === "inline") return null;
    return <AdFallback className={WRAPPER[placement]} />;
  }

  return (
    <aside aria-label="Advertisement" className={WRAPPER[placement]}>
      <div className="text-center text-xs uppercase tracking-wide text-fg-muted">
        Advertisements
      </div>
      <div className="mt-1 flex min-h-[250px] justify-center">
        <ins
          ref={insRef}
          className="adsbygoogle block w-full"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
