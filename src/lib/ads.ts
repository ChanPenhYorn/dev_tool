/**
 * Adsterra display ads. Off unless the build sets NEXT_PUBLIC_ADS_ENABLED=true
 * and NEXT_PUBLIC_AD_FRAME_ORIGIN.
 *
 * Ad code never runs in the site's own pages. Each unit loads in an iframe
 * served from a separate origin (ad-frame/, deployed to ads.yornchanpenh.com).
 * The browser's same-origin policy keeps ad scripts away from tool input,
 * storage and the parent DOM, while the frame itself keeps normal cookies and
 * storage so ads can fill. The unit keys live in ad-frame/public/index.html.
 */
export const AD_FRAME_ORIGIN = process.env.NEXT_PUBLIC_AD_FRAME_ORIGIN ?? "";

export const ADS_ENABLED =
  process.env.NEXT_PUBLIC_ADS_ENABLED === "true" && AD_FRAME_ORIGIN !== "";

/**
 * Google AdSense publisher ID. Used only for the site-ownership meta tag in
 * layout.tsx and the matching line in public/ads.txt; no AdSense script runs.
 */
export const ADSENSE_PUBLISHER_ID = "ca-pub-2113285548164234";

/**
 * True if frameOrigin is a valid http(s) origin different from pageOrigin.
 * The frame is sandboxed with allow-same-origin, which is safe only when it is
 * cross-origin; on the page's own origin it could reach into the page.
 */
export function isSeparateAdOrigin(
  frameOrigin: string,
  pageOrigin: string,
): boolean {
  let url: URL;
  try {
    url = new URL(frameOrigin);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  return url.origin === frameOrigin && url.origin !== pageOrigin;
}

export type AdUnitName = "leaderboard" | "rectangle" | "native";

/**
 * Where a slot sits. "tool" is the bottom of a tool page, "sidebar" the tool
 * page's desktop sidebar, "inline" between guide sections, "guide" after a
 * guide, and "page" the bottom of the homepage and guide index.
 */
export type AdPlacement = "tool" | "sidebar" | "inline" | "guide" | "page";

/**
 * The unit a placement shows at the current viewport, or null if it shows
 * none there. "wide" is 768px and up, "desktop" 1024px and up (Tailwind md and
 * lg). On desktop a tool page shows its one unit in the sidebar, where it is
 * seen, instead of at the bottom.
 */
export function adUnitFor(
  placement: AdPlacement,
  viewport: { wide: boolean; desktop: boolean },
): AdUnitName | null {
  if (placement === "guide") return "native";
  if (placement === "sidebar") return viewport.desktop ? "rectangle" : null;
  if (placement === "tool" && viewport.desktop) return null;
  return viewport.wide ? "leaderboard" : "rectangle";
}

/** Initial frame size. Banner sizes must match the units in the frame file. */
export const AD_SIZES: Record<AdUnitName, { width?: number; height: number }> =
  {
    leaderboard: { width: 728, height: 90 },
    rectangle: { width: 300, height: 250 },
    native: { height: 250 },
  };

export const MAX_AD_HEIGHT = 600;

/**
 * Height reported by the frame's resize message, clamped to MAX_AD_HEIGHT, or
 * null if the message is not one.
 */
export function adHeightFromMessage(data: unknown): number | null {
  if (typeof data !== "object" || data === null) return null;
  const { type, height } = data as { type?: unknown; height?: unknown };
  if (type !== "devpenh-ad-height" || typeof height !== "number") return null;
  if (!Number.isFinite(height) || height < 0) return null;
  return Math.min(Math.ceil(height), MAX_AD_HEIGHT);
}

/**
 * Time the slot waits, after its frame loads, for the frame to report whether
 * an ad rendered. The frame itself gives up after 8 s with no ad. Without a
 * report (for example, a content blocker stopped the frame) the slot hides
 * itself instead of showing an empty box.
 */
export const AD_STATUS_TIMEOUT_MS = 15000;

/**
 * "loaded" or "failed" from the frame's status message, or null if the
 * message is not one.
 */
export function adStatusFromMessage(data: unknown): "loaded" | "failed" | null {
  if (typeof data !== "object" || data === null) return null;
  const { type, status } = data as { type?: unknown; status?: unknown };
  if (type !== "devpenh-ad-status") return null;
  return status === "loaded" || status === "failed" ? status : null;
}
