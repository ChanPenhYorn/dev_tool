/**
 * Adsterra display ads. Off unless the build sets NEXT_PUBLIC_ADS_ENABLED=true
 * and NEXT_PUBLIC_AD_FRAME_ORIGIN.
 *
 * Ad code never runs in the site's own pages. Each unit loads in an iframe
 * served from a separate origin (ad-frame/, deployed to ads.devpenh.com).
 * The browser's same-origin policy keeps ad scripts away from tool input,
 * storage and the parent DOM, while the frame itself keeps normal cookies and
 * storage so ads can fill. The unit keys live in ad-frame/public/index.html.
 */
export const AD_FRAME_ORIGIN = process.env.NEXT_PUBLIC_AD_FRAME_ORIGIN ?? "";

export const ADS_ENABLED =
  process.env.NEXT_PUBLIC_ADS_ENABLED === "true" && AD_FRAME_ORIGIN !== "";

/**
 * Google AdSense publisher ID. Used for the site-ownership meta tag in
 * layout.tsx, the matching line in public/ads.txt, and the ad code.
 */
export const ADSENSE_PUBLISHER_ID = "ca-pub-2113285548164234";

/**
 * Client ID for the AdSense code. Defaults to the publisher ID above; override
 * only if Google issues a different client ID for this site.
 */
export const ADSENSE_CLIENT = (
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || ADSENSE_PUBLISHER_ID
).trim();

/**
 * AdSense runs only after the account is approved and a certified consent
 * message is configured in AdSense. Both are account-side steps; this flag
 * only decides whether the page loads Google's code. Google's code must run in
 * the page (it cannot run in the Adsterra iframe), so it is limited to pages
 * without tool input: the homepage, the guide index and the guides.
 *
 * NEXT_PUBLIC_ADSENSE_CMP_ENABLED is the owner's confirmation that the consent
 * message is live. Requiring it stops a build from serving Google ads to the
 * EEA, UK or Switzerland without the certified CMP Google requires. The
 * message is published (CMP ID 300, "DevPenh consent", English, devpenh.com),
 * so the deploy script turns it on; set NEXT_PUBLIC_ADSENSE_CMP_ENABLED=0 to
 * turn the consent message off without a code change.
 */
export const ADSENSE_CMP_ENABLED =
  process.env.NEXT_PUBLIC_ADSENSE_CMP_ENABLED !== "0";

export const ADSENSE_ENABLED =
  process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true" &&
  ADSENSE_CMP_ENABLED &&
  /^ca-pub-\d{10,}$/.test(ADSENSE_CLIENT);

/** Placements AdSense may use. Tool pages and sidebars are excluded. */
export const ADSENSE_GUIDE_PILOT =
  process.env.NEXT_PUBLIC_ADSENSE_GUIDE_PILOT === "true";

export const ADSENSE_PLACEMENTS = ["page", "guide", "inline"] as const;
export type AdsensePlacement = (typeof ADSENSE_PLACEMENTS)[number];

/**
 * Ad unit IDs from AdSense → Ads → By ad unit. The deploy script passes them:
 * "DevPenh Page" (page), "DevPenh Guide" (guide) and "DevPenh Guide Mid"
 * (inline), created 2026-12-15. An empty value means the placement shows no
 * unit, so a slot can be switched off without a code change.
 */
const ADSENSE_SLOTS: Record<AdsensePlacement, string> = {
  page: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME ?? "").trim(),
  guide: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE ?? "").trim(),
  inline: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_MID ?? "").trim(),
};

/** AdSense slot IDs are numeric strings; anything else is a config mistake. */
export function isAdsenseSlotId(value: string): boolean {
  return /^\d{6,20}$/.test(value);
}

/**
 * AdSense placement for an Adsterra placement, or null where Google's code
 * must not run. The homepage and guide index share the "page" unit.
 */
export function adsensePlacementFor(
  placement: AdPlacement,
): AdsensePlacement | null {
  return placement === "page" || placement === "guide" || placement === "inline"
    ? placement
    : null;
}

/**
 * Slot ID for a placement, or null when AdSense is off, the placement is not
 * an AdSense placement, or the slot ID is missing or malformed. A null result
 * makes the slot render nothing rather than an empty ad frame.
 */
export function adsenseSlotFor(placement: string): string | null {
  if (!ADSENSE_ENABLED) return null;
  if (!(ADSENSE_PLACEMENTS as readonly string[]).includes(placement)) {
    return null;
  }
  const slot = ADSENSE_SLOTS[placement as AdsensePlacement];
  return isAdsenseSlotId(slot) ? slot : null;
}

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

export type AdUnitName = "leaderboard" | "rectangle" | "skyscraper" | "native";

/**
 * Where a slot sits. "top" is under the heading of the homepage, guide index
 * and guides, "tool-top" between a tool page's intro and the tool (768px and up
 * only, so phones see the tool first), "tool-mid" below a tool page's tool and
 * privacy note (phones only, under 768px), "tool" the
 * bottom of a tool page, "sidebar" the tool page's desktop sidebar, "inline"
 * between guide sections, "guide" after a guide, and "page" the bottom of the
 * homepage and guide index.
 */
export type AdPlacement =
  | "top"
  | "tool-top"
  | "tool-mid"
  | "tool"
  | "sidebar"
  | "inline"
  | "guide"
  | "page";

/**
 * The unit a placement shows at the current viewport, or null if it shows
 * none there. "wide" is 768px and up, "desktop" 1024px and up (Tailwind md and
 * lg). The sidebar exists only on desktop; the bottom banner shows at every
 * width.
 */
export function adUnitFor(
  placement: AdPlacement,
  viewport: { wide: boolean; desktop: boolean },
): AdUnitName | null {
  if (placement === "guide") return "native";
  if (placement === "sidebar") return viewport.desktop ? "skyscraper" : null;
  if (placement === "tool-top") return viewport.wide ? "leaderboard" : null;
  if (placement === "tool-mid") return viewport.wide ? null : "rectangle";
  return viewport.wide ? "leaderboard" : "rectangle";
}

/** Initial frame size. Banner sizes must match the units in the frame file. */
export const AD_SIZES: Record<AdUnitName, { width?: number; height: number }> =
  {
    leaderboard: { width: 728, height: 90 },
    rectangle: { width: 300, height: 250 },
    skyscraper: { width: 160, height: 600 },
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
