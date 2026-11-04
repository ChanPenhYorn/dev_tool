# Implementation Plan

Date: 2026-10-23. Status column reflects the repository at that date.

## Scope decision

Research (market-research.md) recommends **privacy-first JSON and API-payload debugging** as the niche. JSON Formatter and JSON Diff lead, and JWT, URL and timestamp tools act as companions in the same "debug an API call" workflow. The five MVP tools in the spec are kept. Changes from the spec:

- **API Response Formatter** is folded into the JSON Formatter instead of becoming a separate, near-duplicate page.
- **No variant landing pages** (`/tools/json-validator`, `/tools/url-decoder`), to avoid thin duplicate content.
- **No "load from URL" feature**, so "input never leaves the page" stays literally true.

## Routes

| Route | Purpose | Status |
|---|---|---|
| `/` | Value proposition, searchable tool directory, guides, privacy note | Done |
| `/tools/` | Tool directory | Done |
| `/tools/json-formatter/` | Format, minify, validate, sort keys, precision warning | Done |
| `/tools/json-diff/` | Structural diff by path, filters, copyable report | Done |
| `/tools/jwt-decoder/` | Header, claims, time status, warnings | Done |
| `/tools/url-encoder/` | Component, URI and form encoding; URL parser | Done |
| `/tools/timestamp-converter/` | s/ms/µs/ns to date, ISO to timestamp, live clock | Done |
| `/tools/json-to-dart/` | Null-safe Dart classes, plain, json_serializable or freezed, Flutter log repair | Done 2026-10-23 (growth-audit.md §6 #1) |
| `/tools/regex-tester/` | JavaScript regex: highlights, groups, replace preview, worker with 2 s time limit | Done 2026-10-23 at the owner's request, deployed 2026-10-28 (see regex-tester.md) |
| `/tools/flutter-color/` | Hex, rgb(), hsl() and CSS names to Flutter `Color` and back, opacity via round(opacity × 255), Flutter 3.27+ APIs | Done 2026-10-30 (next-tools-research.md #1) |
| `/tools/svg-to-flutter/` | SVG markup or path data to a Flutter `CustomPainter`: all path commands, basic shapes, transforms, inherited styles | Done 2026-10-30 (next-tools-research.md #2) |
| `/tools/flutter-box-shadow/` | BoxShadow editor with a Flutter-faithful preview, Material elevation presets (kElevationToShadow), CSS box-shadow import with blur converted to blurRadius | Done 2026-10-30 (next-tools-research.md, BoxShadow row) |
| `/tools/json-to-json-schema/` | JSON Schema (draft 2020-12 or draft-07) inferred from sample JSON: integer vs number from the text, merged array items, required = keys in every sample, null in type lists, optional additionalProperties false, strict format detection and examples; formatter hands over input | Done 2026-11-04 (next-tools-research.md #4; checked with Ajv 8.20.0) |
| `/tools/json-to-json-schema/` validation panel | Validate a second document against the generated or a pasted schema, errors with path, keyword and message; @cfworker/json-schema 4.1.4 (no eval, CSP-safe) | Done 2026-11-04; checked in Chrome on a local production build under the site CSP (failing sample shows 3 errors with paths, no console errors) |
| `/guides/` + 3 guides | JWT verification, JSON errors, Unix timestamps | Done |
| `/about/`, `/contact/`, `/privacy/`, `/terms/` | Required pages | Done (contact address pending) |
| `/sitemap.xml`, `/robots.txt`, `404.html` | Technical SEO | Done |

## Acceptance criteria (per tool)

Example input, clear/reset, copy, live validation with specific errors, keyboard-reachable controls with visible focus, responsive layout at 375 px, light and dark themes, an on-page privacy statement, documentation with limitations, and unit tests for the core logic. All five tools meet these (see testing-report.md).

## Remaining work, by expected impact

1. ~~Choose a brand~~ Done 2026-10-23: **DevPenh** (a web search found no existing product with that name). ~~Dedicated domain optional~~ Done 2026-11-04: the owner registered **devpenh.com**, so the site no longer depends on the personal subdomain (deployment-guide.md, "Migration").
2. ~~Deploy~~ Done 2026-10-23: live at https://tool.yornchanpenh.com, then moved to **https://devpenh.com** on 2026-11-04 (Cloudflare Workers static assets).
3. ~~Search Console~~ Done 2026-10-23: domain property verified, sitemap submitted.
   Bing Webmaster Tools: owner signed up 2026-10-28 (imported from Search Console). IndexNow submission runs on every deploy (deployment-guide.md). Bing had 0 pages indexed before this.
4. **Publish more guides** from content-calendar.md, focused on API debugging. Done so far: pillar "How to Debug API Responses" (2026-10-23), JSON errors, JWT decode vs verify, Unix timestamps. Compare JSON files (2026-10-23). URL encoding explained (2026-10-23). Flutter JSON type errors (`/guides/flutter-json-type-errors/`, 2026-10-28; every Dart example and error message checked on Dart 3.13.5, and the snippets pass `dart analyze`). Convert local time to UTC (`/guides/convert-local-time-to-utc/`, 2026-10-28; replaces calendar #9, whose basic conversions were already in the Unix timestamps guide; JS, Python and SQLite examples run verbatim). Format and validate JSON (`/guides/format-validate-json/`, 2026-10-28, from a parallel branch merged the same day). Parse DateTime from JSON in Flutter and Dart (`/guides/flutter-datetime-json/`, 2026-10-28; every example and error message run on Dart 3.13.5 with TZ=Asia/Phnom_Penh, plus intl 0.20.3, json_serializable 6.15.2 and build_runner 2.17.1, `dart analyze` clean; first guide beyond content-calendar.md). API monitoring guide (`/guides/how-to-monitor-an-api-endpoint/`, 2026-10-28; vendor facts from official pages, no affiliate links until programs are approved). JSON to Dart models with null safety (`/guides/json-to-dart-null-safety/`, 2026-11-04; chosen from Search Console data, which showed impressions for "json to dart" and "json to dart with null safety" at positions ~87 and ~91; every Dart example and error message run on Dart 3.13.7 and `dart analyze` clean, package examples on json_serializable 6.15.2, json_annotation 4.12.0, freezed 4.0.3, freezed_annotation 3.1.0 and build_runner 2.17.1; linked from the Flutter JSON type errors guide). Flutter Color from hex (`/guides/flutter-color-from-hex/`, 2026-11-04; from the demand in next-tools-research.md ("flutter color from hex", "flutter string hex to color", "flutter color opacity"); every example, printed value and analyzer message run with `flutter test` and `flutter analyze` on Flutter 3.47.9 / Dart 3.13.7 with flutter_lints 6.0.0; linked from the Flutter Color tool page). Validate JSON with JSON Schema in JavaScript (Ajv) (`/guides/validate-json-schema-ajv/`, 2026-11-04; supports the JSON to JSON Schema tool and uses schemas generated by it; every snippet, output and error message run on Node.js 24.21.0 with ajv 8.20.0, ajv-formats 3.0.1 and express 5.3.0; CSP/`unsafe-eval` claim quoted from Ajv's security docs and source, browser CSP case not tested). Flutter JSON serialization (`/guides/flutter-json-serialization/`, 2026-11-04; compares json_serializable and freezed with the same response; examples, generated code, round-trip tests and build_runner behavior run on Flutter 3.47.9 / Dart 3.13.7 with json_serializable 6.15.2, json_annotation 4.12.0, freezed 4.0.3, freezed_annotation 3.1.0 and build_runner 2.17.1; `dart analyze` clean and `dart test` passes). Base64 vs Base64URL (`/guides/base64-vs-base64url/`, 2026-11-04; alphabet mapping, padding and Node/browser decode helpers checked with Node.js 22.23.4). Next: per content-calendar.md (#2 format Next: URL encoding explained. validate JSON, #9 timestamps to UTC, #10 API monitoring once affiliates are approved).
5a. **Repeat use (2026-11-04).** (a) Tool chaining: a valid result in the JSON formatter offers "Generate Dart model" and "Compare with another JSON", which open JSON to Dart or JSON Diff with the same input. The original text is handed over (not the reformatted output, so `1.0` stays a double and large integers are not rounded), in memory only (`src/lib/handoff.ts`: no storage, URL or network; gone after a reload). (b) Remembered settings: the JSON formatter (indent, sort keys, pretty/minified) and JSON to Dart (style, all-nullable) keep option values under `devpenh-prefs:<tool>` in local storage (`src/lib/prefs.ts`, `src/components/usePrefs.ts`); input is never stored, and a test checks that. (c) Installable and offline: `public/sw.js` caches the site's own files (cache-first for `/_next/static/`, network-first for everything else, cross-origin untouched) and `InstallButton` in the footer appears where Chromium offers one-click install. Checked on a local production build in Chrome: the service worker activates, chaining fills JSON to Dart, the indent choice survives a reload with the input empty, and the formatter page opens and works with the server stopped. `/privacy/` describes the cache and the settings keys.
5b. **Homepage discovery (2026-11-04).** Popular tools are a curated list, not a usage ranking. Recently added tools come from the new `added` date in `ToolMeta`. The all-tools directory now has category filters plus the existing keyword search. The homepage shows six related guides and links to the full guide index. Tested with `ToolDirectory.test.tsx`. Tool FAQ coverage and the next tutorial map are in [seo-content-plan.md](seo-content-plan.md).
5. **JSON tool depth:** JSONPath query, optional "ignore array order" diff mode, a Web Worker for very large inputs. JSON Diff "Ignore order", "Match by key" and "Ignore keys" options done 2026-10-28.
6. **Monetization:** Adsterra was chosen as the ad network. Sandboxed ad slots are built behind `NEXT_PUBLIC_ADS_ENABLED` but stay off until the site is added in Adsterra and unit codes are filled in (ad-monetization.md, section 6). AdSense remains an option once there is content and some traffic. Add affiliate links only in relevant guides, with disclosures. Update the privacy policy and add a consent tool before any ad script goes live. Current ordered work, including the CMP and review-network decisions, is in [ads-growth-tasks.md](ads-growth-tasks.md).
7. **Later tools** (~~Base64~~ done 2026-10-28 at `/tools/base64-encoder/`, then possibly cron) only after the first five show real usage. Research shows regex, cron and cURL conversion are dominated by strong incumbents. The regex tester was nevertheless built on 2026-10-23 at the owner's request (regex-tester.md).

## Risks

- Ranking is uncertain in a crowded niche. Mitigation: measure per-page impressions after 60–90 days before expanding.
- AdSense approval for a Cambodia-based publisher is not confirmed on an official eligibility page (ad-monetization.md).
- Free hosting terms can change; the static export can move between hosts without code changes.
