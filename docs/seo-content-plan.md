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
| Flutter BoxShadow | `/tools/flutter-box-shadow/` | flutter box shadow, css box shadow to flutter | [CSS box-shadow to Flutter](/guides/css-box-shadow-to-flutter/) | FAQ added 2026-11-04; guide published 2026-11-10 |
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

## FAQ coverage (2026-12-16)

Every guide now publishes its questions as `FAQPage` structured data and
shows them on the page. The 22 guides that had none got four or five
questions each, written from the guide's own content: the exact error
message, the exact command, the exact version the example was run on.

| Guide | Questions | Guide | Questions |
| --- | ---: | --- | ---: |
| `common-json-errors` | 4 | `jsonwebtoken-errors` | 5 |
| `validate-json-schema-ajv` | 4 | `json-parse-object-object-not-valid-json` | 5 |
| `url-encoding-explained` | 4 | `convert-local-time-to-utc` | 5 |
| `jwt-expiration-exp-iat-nbf` | 4 | `unix-timestamps-explained` | 5 |
| `how-to-debug-api-responses` | 5 | `compare-json-files` | 5 |
| `compare-api-responses-staging-production` | 4 | `deep-compare-objects-javascript` | 5 |
| `javascript-regex-flags` | 5 | `base64-vs-base64url` | 5 |
| `jwt-decoding-vs-verification` | 5 | `debug-401-unauthorized-jwt` | 5 |
| `format-validate-json` | 5 | `how-to-monitor-an-api-endpoint` | 5 |
| `print-dart-map-as-json` | 5 | `flutter-json-type-errors` | 5 |
| `flutter-datetime-json` | 4 | `json-to-dart-null-safety` | 5 |
| `flutter-json-serialization` | 5 | `flutter-color-from-hex` | 5 |
| `css-box-shadow-to-flutter` | 5 | `svg-to-flutter-custompainter-vs-flutter-svg` | 5 |

A guide's questions must answer something the guide does not already say in
its body, and the answer must be grounded in the guide. A question that
repeats the body adds nothing, and an answer that invents a limit or a
version is worse than no question.

The guide index at `/guides/` now searches on these phrasings too, not only
on the title words, so `type string is not a subtype` finds the Flutter JSON
type guide. The details are in
[seo-search-metadata-2026-12-16.md](seo-search-metadata-2026-12-16.md).

## Next three tutorials

1. **Debug 401 Unauthorized with JWTs** (published 2026-11-05 as `/guides/debug-401-unauthorized-jwt/`) — JWT Decoder + Timestamp Converter. Target `401 unauthorized jwt`, `jwt token expired error`.
2. **JSON diff in JavaScript** (published 2026-11-05 as `/guides/deep-compare-objects-javascript/`) — JSON Diff. Target `deep compare objects javascript`, `json diff javascript`.
3. **JavaScript regex flags** (published 2026-11-05 as `/guides/javascript-regex-flags/`) — Regex Tester. Target `javascript regex flags`, `regex global multiline`.

## Long-tail strategy (2026-11-05)

Search Console for the old host showed the site ranking for long, specific queries ("unixtimestamp" 2, "compare two jsons" 6, "type string is not a subtype of type map string dynamic" 9) and not at all for head terms such as "json formatter", where long-established sites dominate. So new pages target specific problems the tools solve that competitors do not.

- Published 2026-11-05: `/guides/print-dart-map-as-json/` ("dart map to json", "flutter print json pretty", jsonEncode errors). Linked from the JSON formatter's repair section. Output from Dart 3.13.7 and the site's own `repairJson`. The same work made the repair refuse `Instance of '…'` logs instead of inventing data.
- Published 2026-11-11: `/guides/json-parse-object-object-not-valid-json/` ("json parse unexpected token o", "[object Object] is not valid JSON"). Chosen from Search Console (28 days to 2026-11-09): several `JSON.parse` error-message queries ("json parse unexpected token o" at ~92, "json parse error unexpected character" at 6, "json.parse: unexpected character at line 2 column 1" at 10), and no existing page covered parsing an already-parsed object. Messages run on Chrome 151, Node.js 24.21.0 and 18.20.8, and JavaScriptCore (macOS 27.2); fetch, axios 1.21.1, Express 5.3.0 and localStorage cases reproduced. Linked from common-json-errors.
- Published 2026-11-11: `/guides/jsonwebtoken-errors/` (every `jwt.verify` and `jwt.sign` message: "jwt malformed", "invalid token", "invalid signature", "invalid algorithm", "jwt expired" and the rest, plus jose 6 codes). No page covered "jwt malformed"; Search Console showed JWT verification queries ("jwt signature verification", "jwt access token expired", "json web signature decode") at positions 86–97. Every message produced on Node.js 24.21.0 with jsonwebtoken 9.0.3 and jose 6.2.17; the `verifyToken` helper run verbatim. Linked from the 401 guide and the JWT decoder.
- 2026-11-11: Ajv guide title changed to "Ajv: Validate JSON Schema in JavaScript (npm, Formats, Errors)" to match its queries ("ajv npm", "ajv validate", "ajv format"; positions 38–78). Check CTR and position again after 2026-12-01.
- 2026-11-16: `/guides/jwt-expiration-exp-iat-nbf/` retitled "JWT Expiration Time: Check exp, iat and nbf" and given two sections: checking expiry in the browser (decode with `atob` and `TextDecoder`, compare `exp` in seconds) and "Is there a default JWT expiration time?" (none in jsonwebtoken 9.0.3 or jose 6.2.17; a unitless `expiresIn` string is milliseconds, so `"15"` gives a 0-second token). Chosen from Search Console (28 days to 2026-11-14): about 40 expiry queries ("how to get jwt token expiration time", "jwt default expiration time", "check jwt token expiration") at positions 57–99, the page itself at 56.1 with 56 impressions. All code run on Node.js 24.21.0. `/guides/common-json-errors/` now names Safari's `JSON Parse error: Unexpected identifier "object"` in its pointer to the [object Object] guide (that query reached common-json-errors at position 7; message checked with macOS JavaScriptCore). Recheck positions after 2026-12-01.
- 2026-11-17: tool FAQs (`src/components/ToolFaq.tsx`, also published as FAQPage data) extended from Search Console queries. JWT decoder: verifying with a JWKS (`jose` 6 `jwtVerify` + `createRemoteJWKSet`; run with `createLocalJWKSet`, since the remote variant needs a live endpoint) and what `jsonwebtoken`'s `decode` returns ("jwks decoder", "jsonwebtoken decode", "jwt decode verify signature" at 51–79). URL encoder: dash, plus-sign and Python questions ("url encode dash" 78.5, "plus sign url encode" 41, "url encoder python" 75). Timestamp converter: milliseconds to a date in JavaScript and Python ("unix millis" 83). All outputs run on Node.js 24.21.0 and Python 3.9.6. The Page indexing report showed every not-indexed URL belongs to other subdomains, ad frames, `/exclude/` or favicon variants, so no tools or guides page needs an indexing request.
- Context (2026-11-11): Search Console Links shows only 5 external links from 2 sites (dev.to, flutterx.com). Backlinks are the main gap; guides alone will not lift head terms.
- Next candidates: strengthen the pages already near page 1 with examples, FAQ and internal links; outside links (awesome-flutter PR, AlternativeTo, Product Hunt, r/FlutterDev) need the owner's accounts.

## AI search (GEO) and worldwide reach (2026-11-06)

Baseline and changes, so later reviews can compare:

- **AI crawler access:** Cloudflare → AI Crawl Control → Overview (last 7 days to 2026-11-06): 867 requests from AI crawlers, 834 allowed, 33 unsuccessful. Allowed by company: Google 342, Microsoft 123, Anthropic 105, OpenAI 84, Apple 66. Nothing blocks AI crawlers; a request with each crawler's user agent (GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, bingbot, YandexBot, Applebot, DuckDuckBot) returned HTTP 200.
- **Cloudflare Agent Readiness → Diagnostics:** "Quick wins" 3/5 before, **4/5 after** adding a Content-Signal line to robots.txt (`search=yes,ai-input=yes`; AI training left unstated, which states no preference). The remaining item, Markdown for Agents, needs the paid Pro plan.
- **robots.txt** is now generated by `src/app/robots.txt/route.ts` (the metadata API cannot emit Content-Signal). Crawl rules are unchanged: allow everything, sitemap listed.
- **`/llms.txt`** (https://llmstxt.org/, a community proposal; no search engine is confirmed to read it) lists every tool and guide, generated from the registries by `src/lib/crawlerFiles.ts`.
- **FAQPage structured data** on every tool page that has a "Common questions" section (`src/components/ToolFaq.tsx`). Google shows FAQ rich results only for a few authoritative sites, so this is mainly for Bing and AI answer engines.
- **Bing Webmaster Tools → AI Performance** (Copilot and partner citations): 0 citations so far. Check monthly. ChatGPT search and Copilot draw on Bing's index, so Bing indexing is the main lever for AI answers.
- **Bing geo-targeting:** the setting no longer exists in Bing Webmaster Tools, so nothing limits the site to one country. Crawl Control is at the default rate.

Owner actions for other regions (each needs an account the owner creates):

- **Yandex Webmaster** (https://webmaster.yandex.com/): verify devpenh.com and submit the sitemap. IndexNow pings to Yandex already succeed on every deploy.
- **Naver Search Advisor** (https://searchadvisor.naver.com/) for South Korea: verify and submit the sitemap.
- **IndexNow on every deploy** (`scripts/indexnow.mjs`) now pings Yandex, Seznam (Czech Republic) and Naver (South Korea) directly; all three returned HTTP 200 on 2026-11-06. Bing and `api.indexnow.org` still return 403; Yep returned 422 and was left out.
- DuckDuckGo, Yahoo and Ecosia use Bing's index, so Bing Webmaster Tools covers them.

## Brand query after the domain move (2026-11-09)

Searching `devpenh` gives different results by locale, checked from Chrome while signed in as the Search Console owner:

- **google.com, `gl=us`:** `devpenh.com` is result 1, followed by `/guides/`, `/tools/` and `/contact/`; an AI Overview describes DevPenh.
- **google.com.kh, `gl=kh`:** page 1 has no `devpenh.com` result. It has the Hashnode 401 JWT post, a Facebook post, DPDC, dev.gov.kh and Datacenters.com. One variant showed `devpenh.com/tools/` at about position 7.
- **`yornchanpenh`:** `yornchanpenh.com` is result 1 and `tool.yornchanpenh.com` result 2. The old host still ranks; `devpenh.com` does not appear.

Cause is not a redirect fault. All 42 sitemap URLs on `tool.yornchanpenh.com` return **301** to the matching `devpenh.com` path (checked 2026-11-09), and all 42 live pages return 200 with a self-canonical and no `noindex`. Instead:

1. `devpenh` collides with "Daun Penh" entities in the Cambodian locale.
2. The domain is days old and has almost no authority. Search Console showed 209 impressions and 9 clicks (3–7 Nov) and **0 impressions for queries containing `devpenh`**; the Pages report still said "Processing data".
3. Hashnode is the strongest mention of the brand, and every Hashnode post is self-canonical to `hashnode.com`, not to the matching `devpenh.com` guide. The old host keeps the history until Google consolidates the 301s (weeks, not days).

Code change made: the homepage H1 now names the brand ("DevPenh — developer tools that keep your data in your browser").

Owner actions, each needing an account:

- Hashnode → each post → canonical URL → the matching `https://devpenh.com/guides/...` URL. Add `https://devpenh.com/` to the blog header and profile bio.
- Dev.to profile and posts: add links to `https://devpenh.com/`; keep canonicals pointing at the site when cross-posting.
- Medium, LinkedIn and Facebook: point the profile/website field at `https://devpenh.com/`.
- Search Console → do **not** use Change of Address on the `yornchanpenh.com` domain property, because the portfolio still lives there. If a URL-prefix property exists for `tool.yornchanpenh.com` only, that property can use it.

Recheck in 2–4 weeks: `site:devpenh.com` count, the Pages report, and the `devpenh` query in `google.com.kh`. On 2026-11-13 the owner had the `tool.yornchanpenh.com` redirect rule and DNS record deleted. Old-domain URLs now fail instead of redirecting, so their history no longer passes to devpenh.com. Google will drop them from its index over the coming weeks.

Check on 2026-11-13 (owner's search, page 1 only, result count not shown): `site:devpenh.com` lists the homepage, `/guides/`, `/tools/`, `/privacy/`, `/support/`, `/terms/`, `/about/` and `/contact/`, plus the separate subdomain projects `wheelbloom.devpenh.com` and `reviewivy.devpenh.com`. The new domain is indexed. No individual tool or guide page appeared on page 1, so whether those are indexed is **[unconfirmed]**. Check them in Search Console's URL Inspection, or search `site:devpenh.com/tools/` and `site:devpenh.com/guides/`.

## Measurement

After 4 weeks, export Search Console queries for `/tools/*` and `/guides/*`. Expand pages with impressions at positions 8–30; revise pages whose title does not match the query. Do not create a new page for every phrasing.
