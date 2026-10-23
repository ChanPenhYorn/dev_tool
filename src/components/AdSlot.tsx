"use client";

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
 * unless ads are enabled for the build, and hides itself if no ad renders or
 * the frame never reports back, so a blocked or unfilled ad leaves no empty
 * box. The frame is served from AD_FRAME_ORIGIN, never this site's origin. Place
 * only outside tool controls (docs/ad-monetization.md, section 3).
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

  if (status === "failed") return null;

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
