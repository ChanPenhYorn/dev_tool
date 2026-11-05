# SEO Content Plan

Date: 2026-11-04. Query targets are qualitative, from [keyword-opportunities.md](keyword-opportunities.md). No search volumes or difficulty scores are claimed.

**Rule:** one landing page per tool. Do not add near-duplicate pages such as `/tools/json-validator` or `/tools/url-decoder`; cover variants in the tool page's title, intro, FAQ and tutorials. This follows [seo-strategy.md](seo-strategy.md).

## Tool coverage

| Tool | Landing page | Target query families | Tutorials and guides | Status |
|---|---|---|---|---|
| JSON Formatter | `/tools/json-formatter/` | json formatter, json validator, pretty print, api response formatter | [Format and validate JSON](/guides/format-validate-json/), [common JSON errors](/guides/common-json-errors/) | FAQ added 2026-11-04 |
| JSON Diff | `/tools/json-diff/` | json diff, compare json, ignore array order | [Compare two JSON files](/guides/compare-json-files/), [staging vs production responses](/guides/compare-api-responses-staging-production/) | FAQ added 2026-11-04 |
| JWT Decoder | `/tools/jwt-decoder/` | jwt decoder, decode jwt, exp claim, is it safe | [Decoding vs verification](/guides/jwt-decoding-vs-verification/), [JWT expiration](/guides/jwt-expiration-exp-iat-nbf/) | FAQ added 2026-11-04 |
| URL Encoder | `/tools/url-encoder/` | url encode, percent encoding, `%20` vs `+` | [URL encoding explained](/guides/url-encoding-explained/) | FAQ added 2026-11-04 |
| Timestamp Converter | `/tools/timestamp-converter/` | unix timestamp, POSIX timestamp, seconds vs milliseconds | [Unix timestamps explained](/guides/unix-timestamps-explained/), [convert local time to UTC](/guides/convert-local-time-to-utc/) | FAQ and POSIX section added 2026-11-04 |
| Base64 Encoder | `/tools/base64-encoder/` | base64 encode, base64url, base64 to text | [Base64 vs Base64URL](/guides/base64-vs-base64url/) | Guide and FAQ added 2026-11-04 |
| Flutter Color | `/tools/flutter-color/` | hex to flutter color, flutter color opacity | [Flutter Color from hex](/guides/flutter-color-from-hex/) | FAQ added 2026-11-04 |
| SVG to Flutter | `/tools/svg-to-flutter/` | svg to flutter, svg to custompainter | [CustomPainter vs flutter_svg](/guides/svg-to-flutter-custompainter-vs-flutter-svg/) | FAQ and guide added 2026-11-04 |
| Flutter BoxShadow | `/tools/flutter-box-shadow/` | flutter box shadow, css box shadow to flutter | None yet | FAQ added 2026-11-04; next: CSS vs Flutter shadows |
| JSON to Dart | `/tools/json-to-dart/` | json to dart, flutter json model, json_serializable, freezed | [Null safety](/guides/json-to-dart-null-safety/), [JSON serialization](/guides/flutter-json-serialization/) | FAQ and cross-links added 2026-11-04 |
| JSON to JSON Schema | `/tools/json-to-json-schema/` | json schema generator, json to schema, draft 2020-12 | [Validate with Ajv](/guides/validate-json-schema-ajv/) | FAQ added 2026-11-04 |
| Regex Tester | `/tools/regex-tester/` | regex tester, javascript regex, capture groups | `/guides/javascript-regex-flags/` | Guide published 2026-11-05 |
| API debugging hub | `/guides/how-to-debug-api-responses/` | debug api response, api debugging workflow | Pillar guide | Links to all tools and guides |

## Page rules

- Tool page first, explanation below it. Keep ads outside tool controls.
- Every tool page has a visible FAQ answering query variants that the main docs do not cover.
- Every tutorial links to at least one tool and back to the pillar guide.
- Test every code sample on the stated runtime. Do not publish a snippet that was not run.
- Add a new tutorial only when Search Console shows related impressions or the tool page has no matching guide.

## Next three tutorials

1. **Debug 401 Unauthorized with JWTs** (published 2026-11-05 as `/guides/debug-401-unauthorized-jwt/`) — JWT Decoder + Timestamp Converter. Target `401 unauthorized jwt`, `jwt token expired error`.
2. **JSON diff in JavaScript** (published 2026-11-05 as `/guides/deep-compare-objects-javascript/`) — JSON Diff. Target `deep compare objects javascript`, `json diff javascript`.
3. **JavaScript regex flags** (published 2026-11-05 as `/guides/javascript-regex-flags/`) — Regex Tester. Target `javascript regex flags`, `regex global multiline`.

## Long-tail strategy (2026-11-05)

Search Console for the old host showed the site ranking for long, specific queries ("unixtimestamp" 2, "compare two jsons" 6, "type string is not a subtype of type map string dynamic" 9) and not at all for head terms such as "json formatter", where long-established sites dominate. So new pages target specific problems the tools solve that competitors do not.

- Published 2026-11-05: `/guides/print-dart-map-as-json/` ("dart map to json", "flutter print json pretty", jsonEncode errors). Linked from the JSON formatter's repair section. Output from Dart 3.13.7 and the site's own `repairJson`. The same work made the repair refuse `Instance of '…'` logs instead of inventing data.
- Next candidates: strengthen the pages already near page 1 with examples, FAQ and internal links; outside links (awesome-flutter PR, AlternativeTo, Product Hunt, r/FlutterDev) need the owner's accounts.

## Measurement

After 4 weeks, export Search Console queries for `/tools/*` and `/guides/*`. Expand pages with impressions at positions 8–30; revise pages whose title does not match the query. Do not create a new page for every phrasing.
