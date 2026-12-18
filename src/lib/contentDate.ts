import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The date a page's rendered content last changed, read from git at build
 * time.
 *
 * A sitemap's `lastmod` tells a crawler when to come back. When the date is
 * older than the page's last real change, the crawler is told the page is
 * stale, so it comes back later than it should.
 *
 * A page is shaped by more than its own file: the shared components that
 * render it and the registry that holds its metadata are part of its output,
 * so a change to any of them changes the page. The dates below therefore
 * cover those files as well.
 */

/**
 * True when the checkout has no usable history, so no date can be read.
 * The answer cannot change during one build, so it is read once.
 */
let shallowCheckout: boolean | undefined;

function historyUnavailable(): boolean {
  if (shallowCheckout !== undefined) return shallowCheckout;
  try {
    // A shallow checkout keeps only the newest commit, so a path-filtered
    // log reports that commit for every path and every date would be wrong.
    const shallow = execFileSync(
      "git",
      ["rev-parse", "--is-shallow-repository"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    shallowCheckout = shallow === "true";
  } catch {
    shallowCheckout = true;
  }
  return shallowCheckout;
}

/**
 * The date a set of paths last changed, cached per set. The same set is
 * asked for more than once per build: the sitemap reads it, and the page
 * that renders the same date reads it again.
 */
const lastChangeCache = new Map<string, string | undefined>();

/** The latest commit that touched any of the given paths. */
function gitLastChange(paths: string[]): string | undefined {
  if (paths.length === 0) return undefined;
  const key = paths.join(" ");
  if (lastChangeCache.has(key)) return lastChangeCache.get(key);
  let result: string | undefined;
  try {
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", ...paths],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    result = out || undefined;
  } catch {
    // Outside a git checkout there is no history to read, so the date is
    // unknown rather than invented.
    result = undefined;
  }
  lastChangeCache.set(key, result);
  return result;
}

/** The latest of several ISO dates, ignoring the ones that are missing. */
export function latestDate(
  ...dates: (string | undefined)[]
): string | undefined {
  let latest: string | undefined;
  for (const date of dates) {
    if (!date) continue;
    if (!latest || new Date(date).getTime() > new Date(latest).getTime()) {
      latest = date;
    }
  }
  return latest;
}

/** The tool component a tool page renders, read from its own source. */
const toolComponentCache = new Map<string, string | undefined>();

function toolComponent(slug: string): string | undefined {
  if (toolComponentCache.has(slug)) return toolComponentCache.get(slug);
  let result: string | undefined;
  try {
    const source = readFileSync(
      join(process.cwd(), `src/app/tools/${slug}/page.tsx`),
      "utf8",
    );
    const match = source.match(/from "@\/components\/tools\/([A-Za-z0-9_]+)"/);
    result = match?.[1];
  } catch {
    result = undefined;
  }
  toolComponentCache.set(slug, result);
  return result;
}

/**
 * The files that carry every page's content: the metadata helper that builds
 * the title, description, canonical and Open Graph fields, and the registries
 * that hold the tool and guide data.
 *
 * A change to either one changes the content of every page, so every page
 * has to be dated after it. The standing pages are dated by them too, which
 * they were not before: /about/ takes its author and profiles from the
 * registry, so a change to the registry changes what /about/ says.
 */
const SHARED_PATHS = ["src/lib/metadata.ts", "src/lib/site.ts"];

/**
 * The last time a page's content changed, for the standing pages that have
 * no registry date. Undefined outside a git checkout, so the URL is listed
 * without a date rather than with an invented one.
 */
export function pageChangeDate(source: string): string | undefined {
  return gitLastChange([source, ...SHARED_PATHS]);
}

/**
 * The day an ISO timestamp falls on, in UTC.
 *
 * A page's date is published twice: the sitemap's `lastmod` and the article
 * data that says when the content changed. Both describe the same instant,
 * so both have to read as the same day. Otherwise the site tells a crawler
 * two different stories about the same page.
 */
export function contentDay(date: string | undefined): string | undefined {
  if (!date) return undefined;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().slice(0, 10);
}

/** The files that shape a guide page's rendered output. */
function guidePaths(slug: string): string[] {
  return [
    `src/app/guides/${slug}`,
    "src/components/GuideFaq.tsx",
    "src/components/GuideLayout.tsx",
    ...SHARED_PATHS,
  ];
}

/** The files that shape a tool page's rendered output. */
function toolPaths(slug: string): string[] {
  const component = toolComponent(slug);
  return [
    `src/app/tools/${slug}`,
    ...(component ? [`src/components/tools/${component}.tsx`] : []),
    "src/components/ToolFaq.tsx",
    "src/components/ToolPage.tsx",
    ...SHARED_PATHS,
  ];
}

/**
 * The last time a guide page's content changed. Never earlier than the date
 * the registry records, because that date is the day a human last reviewed
 * the guide, and it is the only date available when the checkout has no
 * usable history.
 */
export function guideContentDate(slug: string, reviewed: string): string {
  if (historyUnavailable()) return reviewed;
  return latestDate(gitLastChange(guidePaths(slug)), reviewed) ?? reviewed;
}

/**
 * The day a guide's content last changed, as the day a reader sees.
 *
 * The guide's page publishes this date twice: as the article's modified date
 * and as the visible "Last reviewed" line. The sitemap publishes the same
 * instant as its `lastmod`. All three come from here, so they cannot drift
 * apart and leave the site claiming two different dates for one page.
 */
export function guideModifiedDate(slug: string, reviewed: string): string {
  return contentDay(guideContentDate(slug, reviewed)) ?? reviewed;
}

/**
 * The last time a tool page's content changed, or the date the tool was
 * added when the checkout has no usable history.
 */
export function toolContentDate(
  slug: string,
  added: string,
): string | undefined {
  if (historyUnavailable()) return added;
  return latestDate(gitLastChange(toolPaths(slug)), added);
}
