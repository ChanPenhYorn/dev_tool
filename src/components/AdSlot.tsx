"use client";

import { useEffect, useRef, useState } from "react";
import {
  AD_FRAME_ORIGIN,
  AD_SIZES,
  AD_STATUS_TIMEOUT_MS,
  ADS_ENABLED,
  ADSENSE_ENABLED,
  ADSENSE_GUIDE_PILOT,
  adHeightFromMessage,
  adsensePlacementFor,
  adsenseSlotFor,
  adStatusFromMessage,
  adUnitFor,
  isSeparateAdOrigin,
  type AdPlacement,
  type AdUnitName,
} from "@/lib/ads";
import { isOwnerBrowser } from "@/lib/owner";
import { AdFallback } from "./AdFallback";
import { AdsenseUnit } from "./AdsenseUnit";
import { safeLocalStorage } from "./Analytics";

/**
 * A labelled ad unit. Banner placements show a 728x90 unit on wide screens and
 * a 300x250 one on narrow screens; "sidebar" shows 160x600 on desktop only;
 * "guide" shows a native unit (adUnitFor). Renders nothing unless ads are
 * enabled for the build. If no ad renders (content blocker,
 * network error, or no fill) it shows a small house card instead of an empty
 * box, so a blocked ad never looks like a broken page and visitors always have
 * somewhere useful to go. The frame is served from AD_FRAME_ORIGIN, never this
 * site's origin. Place only outside tool controls (docs/ad-monetization.md,
 * section 3).
 *
 * When AdSense is enabled it takes the page, guide and inline placements,
 * because Google's code must run in the page and those pages hold no tool
 * input. Tool pages and sidebars keep the isolated Adsterra frame, or show
 * nothing when Adsterra is off. If AdSense has no slot ID for a placement,
 * Adsterra serves it instead. If AdSense has the slot but no ad for it (site
 * still in review, no fill, script blocked), Adsterra takes over that slot, so
 * both can be enabled while Google reviews the site.
 */
export function AdSlot({
  placement,
  pilot = false,
}: {
  placement: AdPlacement;
  pilot?: boolean;
}) {
  const adsensePlacement = adsensePlacementFor(placement);
  if (
    ADSENSE_ENABLED &&
    (!ADSENSE_GUIDE_PILOT || (pilot && placement === "inline")) &&
    adsensePlacement &&
    adsenseSlotFor(adsensePlacement)
  ) {
    return (
      <AdsenseUnit
        placement={adsensePlacement}
        fallback={ADS_ENABLED ? <AdFrame placement={placement} /> : undefined}
      />
    );
  }
  if (!ADS_ENABLED) return null;
  return <AdFrame placement={placement} />;
}

// Hides a slot with CSS at the widths where adUnitFor gives it no unit, so no
// space is reserved there before mount.
const WRAPPER: Record<AdPlacement, string> = {
  top: "mt-8",
  "tool-top": "mt-6 hidden md:block",
  "tool-mid": "mt-10 md:hidden",
  tool: "mt-12",
  sidebar: "hidden lg:block",
  inline: "my-10",
  guide: "mt-12",
  page: "mt-12",
};

function AdFrame({ placement }: { placement: AdPlacement }) {
  const ref = useRef<HTMLIFrameElement>(null);
  // Chosen after mount so prerendered markup matches and only one unit loads.
  // "none" means this placement shows no unit at the current width.
  const [unit, setUnit] = useState<AdUnitName | "none" | null>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [status, setStatus] = useState<"loaded" | "failed" | null>(null);

  useEffect(() => {
    // An excluded browser (/exclude/) loads no ads, so the owner never adds
    // impressions or clicks to their own account.
    if (isOwnerBrowser(safeLocalStorage())) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage and origin are known only in the browser
      setUnit("none");
      return;
    }
    if (!isSeparateAdOrigin(AD_FRAME_ORIGIN, location.origin)) {
      setStatus("failed");
      return;
    }
    setUnit(
      adUnitFor(placement, {
        wide: matchMedia("(min-width: 768px)").matches,
        desktop: matchMedia("(min-width: 1024px)").matches,
      }) ?? "none",
    );
  }, [placement]);

  useEffect(() => {
    if (!unit || unit === "none") return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== AD_FRAME_ORIGIN) return;
      if (e.source !== ref.current?.contentWindow) return;
      const s = adStatusFromMessage(e.data);
      if (s) setStatus((prev) => (prev === "failed" ? prev : s));
      const h = unit === "native" ? adHeightFromMessage(e.data) : null;
      if (h !== null) setHeight(h);
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, [unit]);

  useEffect(() => {
    if (!frameLoaded || status) return;
    const id = setTimeout(() => setStatus("failed"), AD_STATUS_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, [frameLoaded, status]);

  if (unit === "none") return null;
  if (status === "failed") {
    // A house card above the content pushes it down for nothing; drop it.
    if (
      placement === "top" ||
      placement === "tool-top" ||
      placement === "tool-mid"
    ) {
      return null;
    }
    return <AdFallback className={WRAPPER[placement]} />;
  }

  const reserved =
    placement === "sidebar"
      ? "min-h-[600px]"
      : placement === "guide"
        ? "min-h-[250px]"
        : "min-h-[250px] md:min-h-[90px]";
  const size = unit ? AD_SIZES[unit] : null;

  return (
    <aside aria-label="Advertisement" className={WRAPPER[placement]}>
      <div className="text-center text-xs uppercase tracking-wide text-fg-muted">
        Advertisements
      </div>
      <div className={`mt-1 flex justify-center ${reserved}`}>
        {unit && size && (
          <iframe
            ref={ref}
            title="Advertisement"
            src={`${AD_FRAME_ORIGIN}/?unit=${unit}&placement=${encodeURIComponent(placement)}`}
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            width={size.width}
            height={height ?? size.height}
            className={size.width ? "max-w-full border-0" : "w-full border-0"}
            onLoad={() => setFrameLoaded(true)}
          />
        )}
      </div>
    </aside>
  );
}
