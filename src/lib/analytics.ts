import {
  ANALYTICS_GUIDE_SLUGS,
  ANALYTICS_TOOL_CATEGORIES,
} from "./analyticsSlugs";
import type { ToolCategory } from "./site";

/**
 * Google Analytics 4. Off unless the build sets NEXT_PUBLIC_GA4_ID to a
 * measurement ID ("G-" plus letters and digits).
 *
 * This module is the privacy boundary for analytics events: every event goes
 * through sanitizeEvent(), which keeps only known parameter names with values
 * from closed sets (tool and guide slugs from analyticsSlugs.ts, tool
 * categories) or small rounded numbers. Free text cannot pass, so tool input,
 * search queries, tokens or keys never reach Google even if a caller passes
 * them by mistake.
 */
export const GA4_ID = (process.env.NEXT_PUBLIC_GA4_ID ?? "").trim();

export function isGa4Id(value: string): boolean {
  return /^G-[A-Z0-9]{4,16}$/.test(value);
}

export const GA4_ENABLED = isGa4Id(GA4_ID);

/**
 * Hosts where analytics may run. Local development, previews and copies of
 * the site on other hosts send nothing.
 */
export const ANALYTICS_HOSTS = ["devpenh.com"];

export function isAnalyticsHost(hostname: string): boolean {
  return ANALYTICS_HOSTS.includes(hostname);
}

/**
 * Regions where analytics storage starts denied (EEA, UK, Switzerland). In
 * those regions GA4 sends only cookieless pings until a consent message
 * grants storage. ISO 3166-1 alpha-2 codes, as Google's consent mode expects.
 */
export const CONSENT_REQUIRED_REGIONS = [
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
  "IS",
  "LI",
  "NO",
  "GB",
  "CH",
];

export const EVENT_NAMES = [
  "tool_open",
  "tool_used",
  "tool_completed",
  "tool_error",
  "copy_result",
  "download_result",
  "search_tools",
  "guide_read",
  "share_tool",
] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export type EventParams = {
  tool_slug?: string;
  tool_category?: ToolCategory;
  guide_slug?: string;
  success?: boolean;
  duration_ms?: number;
  query_length?: number;
  result_count?: number;
};

export type SafeParams = Record<string, string | number | boolean>;

const TOOL_CATEGORY: ReadonlyMap<string, ToolCategory> = new Map(
  Object.entries(ANALYTICS_TOOL_CATEGORIES),
);
const GUIDE_SLUGS: ReadonlySet<string> = new Set(ANALYTICS_GUIDE_SLUGS);
const CATEGORIES: ReadonlySet<string> = new Set(TOOL_CATEGORY.values());

/** A non-negative integer no larger than max, or undefined. */
function smallInt(value: unknown, max: number): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return undefined;
  }
  return Math.min(Math.round(value), max);
}

/**
 * Returns the event name and the parameters that are safe to send, or null
 * for an unknown event. Unknown parameters and values outside the allowed
 * sets are dropped. A known tool slug also sets its category.
 */
export function sanitizeEvent(
  name: string,
  params: Record<string, unknown> = {},
): { name: EventName; params: SafeParams } | null {
  if (!(EVENT_NAMES as readonly string[]).includes(name)) return null;
  const out: SafeParams = {};

  const tool = params.tool_slug;
  if (typeof tool === "string" && TOOL_CATEGORY.has(tool)) {
    out.tool_slug = tool;
    out.tool_category = TOOL_CATEGORY.get(tool)!;
  } else if (
    typeof params.tool_category === "string" &&
    CATEGORIES.has(params.tool_category)
  ) {
    out.tool_category = params.tool_category;
  }

  const guide = params.guide_slug;
  if (typeof guide === "string" && GUIDE_SLUGS.has(guide)) {
    out.guide_slug = guide;
  }
  if (typeof params.success === "boolean") out.success = params.success;

  const duration = smallInt(params.duration_ms, 600_000);
  if (duration !== undefined) out.duration_ms = duration;
  const length = smallInt(params.query_length, 100);
  if (length !== undefined) out.query_length = length;
  const count = smallInt(params.result_count, 1000);
  if (count !== undefined) out.result_count = count;

  return { name: name as EventName, params: out };
}
