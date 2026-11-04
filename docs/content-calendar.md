# Content Calendar

Date: 2026-10-23. Owner: research track (spec section 6). Strategy: [seo-strategy.md](seo-strategy.md). Queries: [keyword-opportunities.md](keyword-opportunities.md).

## Ground rules

- **Cadence:** about one article per week after the five tools are live, or slower if quality requires. Ten articles is a target, not a deadline.
- **Testing:** every example is tested, and the article records what it was tested with (runtime and version, browser).
- **Links:** every article links to at least one working tool (`/tools/<slug>`) and to the pillar guide.
- **No volume claims.** The target queries are qualitative (see keyword-opportunities.md).
- **Affiliate links** appear only where marked, with inline disclosure and `rel="sponsored"`, and only after the owner approves and the program accepts the site.

## Validation methods (referenced in the table)

- **V1, Search Console:** after 6–8 weeks, check the page's impressions and the actual queries. Success means impressions for the target query family.
- **V2, SERP check:** before writing, search the target query in a clean browser. Record "People also ask" and autocomplete phrasings, and note whether results are tools or articles. Write only if articles rank, so the intent matches.
- **V3, Tool engagement:** an analytics event on clicks from guide links into the tool, using a counter only with no input data. Success means a measurable share of article readers open the tool.
- **V4, Accuracy review:** re-run every example against the live tool and the stated runtime before publishing, and again every 6 months.

## Calendar

| # | Week (after tools launch) | Working title / slug | Target queries (qualitative) | Intent | Purpose | Internal links | Validation |
|---|---|---|---|---|---|---|---|
| 1 | W1 | How to Debug API Responses: A Practical Workflow — `/guides/how-to-debug-api-responses` (**pillar**) | how to debug api response; api debugging workflow | Learn | Hub for the cluster. Walks one real failing request end to end: status → headers → body → token → timestamps. | All five tools: `/tools/json-formatter`, `/tools/json-diff`, `/tools/jwt-decoder`, `/tools/url-encoder`, `/tools/timestamp-converter`; all other guides | V2, V1, V3 |
| 2 | W2 | How to Format and Validate JSON — `/guides/format-validate-json` | how to format json; validate json; json pretty print | Learn/Tool | Explains formatting vs validation, indentation, minify, and size limits in the browser. | `/tools/json-formatter` (primary), `/tools/json-diff`, pillar | V2, V1, V3, V4 |
| 3 | W3 | Common JSON Parsing Errors and How to Fix Them — `/guides/json-parsing-errors` | unexpected token in json at position; json trailing comma; json single quotes | Fix | Reproduces real `JSON.parse` error messages (tested runtime versions listed) with before and after fixes. | `/tools/json-formatter`, pillar, #9 | V2, V1, V4 |
| 4 | W4 | How to Compare Two JSON Files (and What Counts as a Difference) — `/guides/compare-json-files` | compare two json files; json diff; json compare ignore order | Learn/Tool | Explains key order, array order, null vs missing key, and type changes, with examples run through the diff tool. | `/tools/json-diff` (primary), `/tools/json-formatter`, pillar | V2, V1, V3, V4 |
| 5 | W5 | How to Decode a JWT Safely — `/guides/decode-jwt-safely` | decode jwt; jwt decode without secret; is it safe to paste jwt online | Learn | Shows JWT structure, Base64URL decoding, and what local decoding does and does not protect. Includes a "don't paste production tokens into unknown sites" checklist. | `/tools/jwt-decoder` (primary), `/tools/timestamp-converter`, #6, pillar | V2, V1, V3, V4 |
| 6 | W6 | JWT Decoding vs Signature Verification — `/guides/jwt-decode-vs-verify` | jwt decode vs verify; verify jwt signature; jwt alg none | Learn | Spec-required distinction. Explains why decoded claims are untrusted until verified server-side, with library pointers (no new verification feature in the tool). | `/tools/jwt-decoder`, #5, pillar | V2, V1, V4 |
| 7 | W7 | URL Encoding Explained with Practical Examples — `/guides/url-encoding-explained` | percent encoding; encodeURIComponent vs encodeURI; url encode space %20 or + | Learn | Tested JS examples; path vs query-string rules; double-encoding bugs. | `/tools/url-encoder` (primary), pillar | V2, V1, V3, V4 |
| 8 | W8 | Unix Timestamps Explained: Seconds, Milliseconds and UTC — `/guides/unix-timestamps-explained` | what is unix timestamp; milliseconds to date; epoch time | Learn | Seconds vs ms detection, the 2038 note, JWT `exp`/`iat` as examples. | `/tools/timestamp-converter` (primary), `/tools/jwt-decoder`, #9 | V2, V1, V3, V4 |
| 9 | W9 | How to Convert Timestamps to UTC (JS, Python, SQL) — `/guides/convert-timestamp-to-utc` | convert timestamp to utc; unix time to utc javascript | Learn | Tested snippets per language (versions stated); local-time pitfalls and DST caveat. | `/tools/timestamp-converter`, #8, pillar | V2, V1, V4 |
| 10 | W10 | How to Monitor an API Endpoint (Free and Paid Options) — `/guides/monitor-api-endpoint` | api monitoring; monitor api uptime; api health check | Learn/Commercial | Practical health-check setup (status code plus JSON body assertion). Honest comparison of options the author has tested. **Only article with affiliate links** (e.g. UptimeRobot, Better Stack, if accepted). | Pillar, `/tools/json-formatter`, `/tools/json-diff` | V2, V1, affiliate dashboard clicks and conversions |

## Backlog (after the first ten, only if data supports it)

- **"Debugging 401 Unauthorized with JWTs"** (Fix). Write it if Search Console shows JWT error queries.
- **"Diffing API responses between staging and production"** (Learn). Expands #4 if the JSON diff page earns impressions.
- **"Base64 vs Base64URL"** (Learn). Published 2026-11-04 at `/guides/base64-vs-base64url/`; every example checked with Node.js 22.23.4 and the browser helpers use `btoa`/`atob`. Linked from the Base64 and JWT tools.
- **"Where to host a small API for free or cheap"** (Commercial). Possible hosting affiliate fit (DigitalOcean etc.). Only with tested, honest recommendations and verified program terms.
- **"JSON to Dart Models with Null Safety in Flutter"** (Learn/Tool). Published 2026-11-04 at `/guides/json-to-dart-null-safety/`. Chosen from Search Console data (2026-11-04): impressions for "json to dart" (position ~87) and "json to dart with null safety" (position ~91). All Dart examples run on Dart 3.13.7; package examples on json_serializable 6.15.2, freezed 4.0.3, build_runner 2.17.1. No V2 SERP check recorded.
- **"Flutter Color from Hex: 0xFF, Parsing and Opacity"** (Fix/Tool). Published 2026-11-04 at `/guides/flutter-color-from-hex/`. Source: autocomplete demand recorded in next-tools-research.md ("flutter color from hex", "flutter string hex to color", "hex to flutter color code", "flutter color opacity"). All examples and analyzer messages run on Flutter 3.47.9 / Dart 3.13.7. No V2 SERP check recorded.
- **"Validate JSON with JSON Schema in JavaScript (Ajv)"** (Learn/Tool). Published 2026-11-04 at `/guides/validate-json-schema-ajv/`. Supports the JSON to JSON Schema tool (`/tools/json-to-json-schema/`). All snippets run on Node.js 24.21.0 with ajv 8.20.0, ajv-formats 3.0.1, express 5.3.0. No V2 SERP check done.

## Per-article publishing checklist

- [ ] V2 SERP check recorded (date, observed phrasings, result types).
- [ ] All examples run. Runtime and versions noted in the article.
- [ ] At least one original element (reproduced error, screenshot of tool on a real case, comparison table).
- [ ] Links to the tool(s) and the pillar. The pillar links back.
- [ ] Unique title and meta description. Canonical set. `Article` structured data with real author and dates.
- [ ] No ads inside code blocks. Ad slots per house rules. Affiliate disclosure inline if any affiliate link is present.
- [ ] Added to `/guides/` index and sitemap.
