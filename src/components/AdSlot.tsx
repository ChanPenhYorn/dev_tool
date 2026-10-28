"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AD_FRAME_ORIGIN,
  AD_SIZES,
  AD_STATUS_TIMEOUT_MS,
  ADS_ENABLED,
  adHeightFromMessage,
  adStatusFromMessage,
  adUnitFor,
  isSeparateAdOrigin,
  type AdPlacement,
  type AdUnitName,
} from "@/lib/ads";
import { isOwnerBrowser } from "@/lib/owner";
import { safeLocalStorage } from "./Analytics";

/**
 * A labelled ad unit. Banner placements show a 728x90 unit on wide screens and
 * a 300x250 one on narrow screens; "sidebar" shows 300x250 on desktop only;
 * "guide" shows a native unit (adUnitFor). Renders nothing unless ads are
 * enabled for the build. If no ad renders (content blocker,
 * network error, or no fill) it shows a small house card instead of an empty
 * box, so a blocked ad never looks like a broken page and visitors always have
 * somewhere useful to go. The frame is served from AD_FRAME_ORIGIN, never this
 * site's origin. Place only outside tool controls (docs/ad-monetization.md,
 * section 3).
 */
export function AdSlot({ placement }: { placement: AdPlacement }) {
  if (!ADS_ENABLED) return null;
  return <AdFrame placement={placement} />;
}

// Hides a slot with CSS at the widths where adUnitFor gives it no unit, so no
// space is reserved there before mount.
const WRAPPER: Record<AdPlacement, string> = {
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
  if (status === "failed") return <AdFallback className={WRAPPER[placement]} />;

  const reserved =
    placement === "guide" || placement === "sidebar"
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
            src={`${AD_FRAME_ORIGIN}/?unit=${unit}`}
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

/**
 * Shown when no ad renders. Deliberately labelled as site content, not as an
 * advertisement: it must never be mistaken for a paid unit, and it never asks
 * the visitor to disable a blocker. Links are internal, so a blocked ad leaves
 * a working page and a route back into the site.
 */
function AdFallback({ className }: { className: string }) {
  return (
    <aside aria-label="More from DevPenh" className={className}>
      <div className="mx-auto max-w-xl rounded-lg border border-border bg-surface px-4 py-5 text-center">
        <p className="text-xs uppercase tracking-wide text-fg-muted">
          From DevPenh
        </p>
        <p className="mt-2 text-sm text-fg-muted">
          Ads keep these tools free, but they are optional and every tool works
          with or without them. Enjoy the rest of the site instead.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm font-medium">
          <Link href="/tools/" className="text-accent hover:underline">
            All tools
          </Link>
          <Link href="/guides/" className="text-accent hover:underline">
            Guides
          </Link>
          <Link href="/support/" className="text-accent hover:underline">
            Support
          </Link>
        </div>
      </div>
    </aside>
  );
}
