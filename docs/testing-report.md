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
