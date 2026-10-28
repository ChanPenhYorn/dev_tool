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
  isSeparateAdOrigin,
  type AdUnitName,
} from "@/lib/ads";

/**
 * A labelled ad unit. "tool" shows a 728x90 banner on wide screens and a
 * 300x250 one on narrow screens; "guide" shows a native unit. Renders nothing
 * unless ads are enabled for the build. If no ad renders (content blocker,
 * network error, or no fill) it shows a small house card instead of an empty
 * box, so a blocked ad never looks like a broken page and visitors always have
 * somewhere useful to go. The frame is served from AD_FRAME_ORIGIN, never this
 * site's origin. Place only outside tool controls (docs/ad-monetization.md,
 * section 3).
 */
export function AdSlot({ placement }: { placement: "tool" | "guide" }) {
  if (!ADS_ENABLED) return null;
  return <AdFrame placement={placement} />;
}

function AdFrame({ placement }: { placement: "tool" | "guide" }) {
  const ref = useRef<HTMLIFrameElement>(null);
  // Chosen after mount so prerendered markup matches and only one unit loads.
  const [unit, setUnit] = useState<AdUnitName | null>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [status, setStatus] = useState<"loaded" | "failed" | null>(null);

  useEffect(() => {
    if (!isSeparateAdOrigin(AD_FRAME_ORIGIN, location.origin)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- origin is known only in the browser
      setStatus("failed");
      return;
    }
    setUnit(
      placement === "guide"
        ? "native"
        : matchMedia("(min-width: 768px)").matches
          ? "leaderboard"
          : "rectangle",
    );
  }, [placement]);

  useEffect(() => {
    if (!unit) return;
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

  if (status === "failed") return <AdFallback />;

  const reserved =
    placement === "guide" ? "min-h-[250px]" : "min-h-[250px] md:min-h-[90px]";
  const size = unit ? AD_SIZES[unit] : null;

  return (
    <aside aria-label="Advertisement" className="mt-12">
      <p className="text-center text-xs uppercase tracking-wide text-fg-muted">
        Advertisements
      </p>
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
function AdFallback() {
  return (
    <aside aria-label="More from DevPenh" className="mt-12">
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
