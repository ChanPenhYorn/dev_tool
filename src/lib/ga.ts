import {
  CONSENT_REQUIRED_REGIONS,
  GA4_ENABLED,
  GA4_ID,
  isAnalyticsHost,
  sanitizeEvent,
  type EventName,
  type EventParams,
} from "./analytics";
import { isOwnerBrowser } from "./owner";

type Gtag = (...args: unknown[]) => void;
type GaWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag };

let state: "unknown" | "on" | "off" = "unknown";

function storage(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

/**
 * Starts GA4 once per page load, if the build has a measurement ID, the page
 * runs on the production host and this browser has not opted out on
 * /exclude/. Returns whether GA4 is running. Safe to call repeatedly.
 *
 * Page views: the config command sends the first one, and GA4's enhanced
 * measurement ("page changes based on browser history events", on by
 * default) records client-side navigations. Nothing here sends page_view
 * itself, so each navigation counts once.
 */
export function ensureGa(): boolean {
  if (state !== "unknown") return state === "on";
  if (
    typeof window === "undefined" ||
    !GA4_ENABLED ||
    !isAnalyticsHost(window.location.hostname) ||
    isOwnerBrowser(storage())
  ) {
    state = "off";
    return false;
  }
  state = "on";
  const w = window as GaWindow;
  w.dataLayer = w.dataLayer ?? [];
  const gtag: Gtag = function () {
    // gtag.js expects the Arguments object, not an array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag = gtag;
  const denied = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
  gtag("consent", "default", {
    ...denied,
    analytics_storage: "denied",
    region: CONSENT_REQUIRED_REGIONS,
    wait_for_update: 500,
  });
  gtag("consent", "default", { ...denied, analytics_storage: "granted" });
  gtag("js", new Date());
  gtag("config", GA4_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
  document.head.appendChild(script);
  return true;
}

/** Sends a GA4 event with sanitized parameters. No-op when GA4 is off. */
export function track(name: EventName, params: EventParams = {}): void {
  if (!ensureGa()) return;
  const event = sanitizeEvent(name, params);
  if (!event) return;
  (window as GaWindow).gtag?.("event", event.name, event.params);
}

/** For tests only. */
export function resetGaForTests(): void {
  state = "unknown";
}
