# Testing Report

Date: 2026-10-23. Environment: macOS (Darwin 25.2), Node.js 24.21.0, npm 11.19.0, Google Chrome (desktop) with the Claude in Chrome extension.

## Automated checks

| Check | Command | Result |
|---|---|---|
| Formatting | `npm run format:check` | Pass (Prettier) |
| Lint | `npm run lint` | Pass, 0 problems |
| Types | `npm run typecheck` | Pass (`next typegen && tsc --noEmit`, strict mode) |
| Unit and component tests | `npm test` | **110 passed** in 10 files (updated 2026-10-23, see growth-audit.md) |
| Production build | `npm run build` | Pass; 20 static routes, 18 HTML files, `out/` is 2.5 MB |
| Production dependency audit | `npm audit --omit=dev` | 0 vulnerabilities |
| Full dependency audit | `npm audit` | 5 high, all in the dev-only lint chain (`braces` via `fast-glob` → `@next/eslint-plugin-next`). The suggested fix downgrades `eslint-config-next` to 14.x, so it was not applied. These packages are not shipped to users. |

Test coverage by module: `json.ts` (parse, error location, formatting, sort, minify, unsafe integers, stats), `jsonLocate.ts` (18 malformed cases plus valid inputs), `jsonDiff.ts` (nested objects, arrays, missing keys, null, type changes, key order, `__proto__` keys, root primitives), `jwt.ts` (UTF-8, base64url validation, Bearer prefix, JWE, malformed segments, `alg: none`, non-JSON payloads, time status), `url.ts` (three modes, emoji, lone surrogates, malformed escapes, URL parsing), `timestamp.ts` (unit detection, ns precision, negatives, fractions, ISO offsets, impossible dates). Component tests cover the JSON formatter and JWT decoder UIs.

## Manual browser checks

Run against the production build served locally at `http://127.0.0.1:4321`.

| Check | Result |
|---|---|
| JSON formatter: trailing comma reports line 2, column 12; large integer warning shown; Unicode preserved | Pass |
| JSON diff example: type change, removal, array changes and nested add all listed with correct paths | Pass |
| JWT decoder: example decodes, shows "Expired … ago"; two-segment input shows a segment-count error | Pass |
| URL encoder: component encoding of example; `%zz` decode error names its location; parser decodes `caf%C3%A9` | Pass |
| Timestamp converter: 13-digit input auto-detected as ms; `+07:00` offset converted correctly; live clock runs | Pass |
| Homepage search filters tools ("epoch" → timestamp converter) | Pass |
| Theme toggle switches and persists in `localStorage` | Pass |
| All 16 pages at 375 px width: no horizontal page scroll (wide tables scroll inside their own container) | Pass |
| Internal links: 20 unique internal links across all pages return 200 | Pass |
| Console errors on page load and interaction (without CSP) | None |
| Canonical URL present and correct on every page; titles unique | Pass |
| `robots.txt` and `sitemap.xml` generated with absolute URLs | Pass (currently `https://example.com` placeholder) |
| Fonts self-hosted; no requests to Google Fonts in output HTML | Pass |
| No `eval(` in the shipped JavaScript chunks | Pass |

### CSP finding

When a `Content-Security-Policy` **HTTP header** was applied to every response, including JavaScript files, the test browser reported `SyntaxError: Unexpected end of input` for every chunk and the page did not hydrate. This happened even with a harmless policy (`frame-ancestors 'none'`). The chunk files are byte-for-byte complete and pass `node --check`. Applying the same full policy to HTML responses only worked correctly. The test Chrome profile has an extension that injects scripts into pages, which is the likely cause, but this could not be confirmed in a clean browser (headless Chrome on this machine launches the updater instead of rendering).

Resolution: the policy is now delivered as a `<meta http-equiv>` tag, which applies only to documents. It was verified in the same browser: `eval` is blocked, the page hydrates, no errors. After deployment, re-test in a clean browser profile.

## Not performed

- Real mobile devices and Safari/Firefox (layout was checked only by narrowing desktop Chrome).
- Screen-reader testing. Semantic structure, labels, `aria-live` regions and keyboard focus were implemented but not audited with assistive technology.
- Lighthouse or Core Web Vitals measurement.
- Playwright end-to-end tests (not configured).
- Behaviour of `_headers` on a real host (not deployed).

## Production audit (2026-11-13)

Environment: macOS, Node.js 24.21.0, Google Chrome via Playwright 1.65.0 (`channel: "chrome"`), @axe-core/playwright 4, Lighthouse 12, Dart 3.13.7 / Flutter (puro default env). Browser scripts lived in a scratch directory, not the repo.

### Live site (https://devpenh.com, before the fixes below)

| Check | Result |
|---|---|
| `robots.txt`, `sitemap.xml` (45 URLs), `ads.txt` | 200; robots allows all; every sitemap URL returns 200 |
| Canonical, meta robots, `X-Robots-Tag` | Every page self-canonical; no `noindex` anywhere |
| Redirects | `http://`, `www.`, `tool.yornchanpenh.com` and no-slash URLs 301 to the slash URL |
| Titles, one H1, descriptions, JSON-LD | Unique titles, one H1 per page, all JSON-LD parses (WebSite/Organization, TechArticle, WebApplication, FAQPage, BreadcrumbList) |
| Third-party requests | Only Cloudflare Web Analytics; no ad scripts while ads are off |
| Privacy | A marker typed into every field of all 12 tools appeared in no request URL or body, in neither storage nor cookies (also checked base64 and URL-encoded) |
| Lighthouse, mobile (home, JSON formatter, regex tester, common JSON errors guide) | Performance 99–100, LCP 1.3–1.9 s, CLS 0, TBT 0–10 ms; SEO 100; Accessibility 96–100; Best practices 96 |
| **Bug: client navigation payload 404** | `/tools/:slug` and `/guides/:slug` in `public/_redirects` also matched `/tools/__next._tree.txt` and `/guides/__next._tree.txt`, redirected them to `….txt/` and returned 404 on every page that links to `/tools/` or `/guides/`. Fixed with one rule per tool and guide. |
| axe (WCAG 2.2 AA) | `scrollable-region-focusable` on code blocks and tables (keyboard users could not scroll them); `color-contrast` on the category count in the active filter chip; `link-in-text-block` on guide "Try the tools" links |

### Tool logic (independent references)

Node built-ins, Python `json`/`datetime`, Ajv 8 (2020 and draft-07) and Dart/Flutter compilers were used as references. Fixed defects, each with a regression test that fails on the old code:

- JSON formatter and diff: `1e400` became `null`, `1e-400` became `0`, `-0` became `0` and long decimals were rounded without a warning; the warning now covers every number whose value changes (`findLossyNumbers`).
- JSON formatter, diff and schema: valid JSON nested thousands of levels deep threw a stack overflow that replaced the whole page; it now shows a "nested too deeply" message.
- JSON repair: quoted JSON that jsonrepair could not fix (`{"a": +1}`) fell back to the Dart parser and produced keys with literal quotes; it is now reported as unrepairable.
- JSON diff, ignore order: 300,000 repeated items took about 6.7 s (quadratic `Array.shift`); now 132 ms.
- JWT decoder: no warning when claims contain numbers JavaScript rounds, or when `exp`/`nbf`/`iat` look like milliseconds; `exp: 1e13` was called "not a NumericDate".
- Base64: a leading UTF-8 BOM was dropped from decoded text.
- Timestamp: negative values with sub-millisecond parts were rounded toward zero (a later instant).
- JSON to Dart, freezed: fields named `override`, `identical`, `copyWith`, `pragma` or `freezed`, and a class named `<Other>CopyWith`, broke `build_runner` or the analyzer. After the fix, 19 fixtures × 3 styles × all-nullable on/off (114 files) build with build_runner and `flutter analyze` reports 0 errors (1,046 before). Round-trip tests: 78 of 102 pass; every failure is the documented int-to-double widening or a key missing from some samples.
- SVG to Flutter: `<svg>` without `xmlns` (copied from HTML) gave "No drawable shapes"; a small viewBox rounded to 0 with precision 0 produced division by zero; class names such as `Path` or `Paint` hid Flutter types. 27 fixtures then analyze with 0 errors.

Checked and passing without changes: regex matches and replacement against native `matchAll`/`replace` (258 cases), URL modes against `encodeURIComponent`/`encodeURI`/`URLSearchParams`, Base64 against Node `Buffer` (8,000 random round-trips), timestamp detection and ISO parsing in four time zones, generated JSON Schemas against Ajv (42 samples × 2 drafts), `__proto__` keys (no prototype pollution), Flutter colour output (121 values and all 256 alphas via `flutter test`), BoxShadow output and elevation presets against `kElevationToShadow`.

Lower-severity findings left as documented limitations are in known-limitations.md.

### After the fixes (local `wrangler dev` of the production build)

| Check | Result |
|---|---|
| `npm run check` | Pass (see the commit for test counts) |
| `/tools/__next._tree.txt`, `/guides/__next._tree.txt` | 200; `/tools/<slug>` and `/guides/<slug>` still 301 |
| 45 pages × desktop 1366 px and mobile 375 px, light and dark | 0 console errors, 0 horizontal overflow, 0 axe WCAG 2.2 AA violations |
| Links | All internal links 200; one external link (Checkly docs) had moved and was updated |
| `npm audit --omit=dev` | 0 vulnerabilities (7 moderate in the dev-only lint chain) |
