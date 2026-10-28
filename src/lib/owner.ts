/**
 * Owner exclusion. A browser that opts out on /exclude/ stores OWNER_KEY in
 * local storage. Such a browser loads no ad units and no analytics beacon, so
 * the owner's own visits never count as page views or ad impressions and
 * cannot produce accidental clicks on the owner's ads.
 */
export const OWNER_KEY = "devpenh-owner";

/** True if this browser opted out. Storage that throws counts as not. */
export function isOwnerBrowser(
  storage: Pick<Storage, "getItem"> | null | undefined,
): boolean {
  try {
    return storage?.getItem(OWNER_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Cloudflare Web Analytics site token for the manually loaded beacon. Unset
 * means the site loads no beacon itself and relies on Cloudflare's automatic
 * injection, which cannot honour the owner exclusion.
 */
export const ANALYTICS_TOKEN = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN ?? "";

/** The data-cf-beacon attribute value for a token. */
export function beaconConfig(token: string): string {
  return JSON.stringify({ token, spa: true });
}
