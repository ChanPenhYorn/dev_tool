# Market Research

Date: 2026-10-23. Owner: research track (spec section 2). Related: [competitor-analysis.md](competitor-analysis.md), [keyword-opportunities.md](keyword-opportunities.md), [monetization-plan.md](monetization-plan.md).

## Data limitations (read first)

- **No volumes or difficulty scores.** No free source available to this research gave reliable keyword volumes, keyword difficulty, CPC or RPM. This document contains none of those numbers. All ratings below are **qualitative judgements** (High / Medium / Low).
- **Evidence base.** Ratings rest on competitor pages inspected on 2026-10-23 (cited in competitor-analysis.md), the US-only WebSearch tool (not Google), and general knowledge of the task each tool serves.
- **Validation plan.** Real demand will be measured after launch with Google Search Console impressions and clicks per page. See [seo-strategy.md](seo-strategy.md).

## Criteria definitions

- **Competition:** how strong and numerous incumbents are, based on observed sites.
- **Differentiation:** how realistic it is to be noticeably better (privacy disclosure, no server round-trips, UX, features).
- **Repeat use:** how often a developer returns during normal work.
- **Effort:** implementation effort for a solo developer using client-side code.
- **Privacy risk:** how sensitive typical input is (higher means local processing matters more).
- **Ad suitability:** how easily ads can be placed without touching input or output areas.
- **Affiliate fit:** how naturally relevant developer products (hosting, monitoring, API tools) fit the surrounding content.
- **Maintenance:** ongoing upkeep (spec changes, dialects, dependencies).

## Candidate evaluation

| # | Candidate | Likely intent | Competition | Differentiation | Repeat use | Effort | Privacy risk | Ad suitability | Affiliate fit | Maintenance |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | JSON format / validate / compare | Do the task now ("format this", "why is this invalid", "what changed") | **High** (jsonformatter.org, jsonlint.com, codebeautify, jsoncrack, many clones) | **Medium-High**, mostly via diff quality, local-only processing, clear errors and large-input handling | **High** (daily for API and backend work) | Low (format) to Medium (diff, large input) | Medium-High (API payloads can contain PII or secrets) | Good (sidebar or below-tool, away from editors) | Medium (API monitoring, hosting via API-debugging guides) | Low |
| 2 | JWT decoding | Inspect claims, check `exp`, debug auth | **High** (jwt.io by Auth0/Okta, token.dev, jwt.ms, jsonlint) | **Medium**: vendor-neutral, explicit "token never leaves page", decode-vs-verify education, timestamp claims shown in UTC and local | Medium-High (during auth work) | Low | **High** (live credentials) | Fair (keep ads well away from token input) | Medium (auth providers, monitoring), program availability unverified | Low |
| 3 | URL encoding | Encode or decode a string or query parameter | High (urlencoder.org and many clones) | **Low-Medium**: live, local processing (urlencoder.org POSTs by default), component vs full-URL modes, query-string breakdown | Medium | Very low | Low-Medium (URLs can contain tokens) | Good | Low | Very low |
| 4 | Base64 | Encode or decode text, sometimes files | High (base64encode.org and clones) | Low (commodity) | Medium | Very low | Medium | Good | Low | Very low |
| 5 | Regex testing | Build or debug patterns | **Very high** (regex101.com dominant) | Low | High | High (multiple flavors need engines) | Low-Medium | Fair | Low | Medium |
| 6 | Cron expressions | Explain or build a schedule | High (crontab.guru by Cronitor) | Low-Medium (Quartz/seconds-field dialects possibly underserved, unverified) | Low-Medium | Medium | Low | Good | **Medium-High** (cron/uptime monitoring) | Medium (dialects) |
| 7 | Timestamp conversion | Convert epoch to date and back, check s vs ms | High (epochconverter.com very complete) | Low-Medium (clean UX, clear UTC vs local labelling, JWT `exp`/`iat` link) | High | Low | Low | Good | Low | Low (DST and timezone caveats only) |
| 8 | cURL → code | Turn a DevTools "Copy as cURL" into code | High (curlconverter.com, MIT and excellent) | Low | Medium | High (parser plus many generators) | Medium-High (cookies, auth headers) | Fair | Medium (API tools) | High |
| 9 | API response formatting | Make a pasted API response readable | Overlaps fully with #1 | Low as a separate tool | High | Low (reuses #1) | Medium-High | Good | Medium | Low |
| 10 | API troubleshooting guides | Learn how to debug a failing request | Medium-High (vendor blogs, MDN, Stack Overflow) | **Medium-High**, if guides are tested, practical and link to working tools | Low per article, but steady discovery traffic | Medium (writing effort) | n/a | **Best** (article pages) | **Best** (monitoring, hosting, API clients in context) | Medium (keep examples current) |

## Findings

1. **JSON tools (#1) carry the most repeat use, and diff is the weakest incumbent area.** jsondiff.com has no viewport meta tag, legacy analytics and a repo last pushed in April 2024. Formatter incumbents are strong in breadth, but their data-handling statements are partial or missing.
2. **#9 is not a separate tool.** "API Response Formatter" duplicates the JSON formatter. A separate page would risk near-duplicate content. Fold it into the JSON formatter and cover it in guides.
3. **#10 is the content engine, not a tool.** It is the best surface for ads and affiliate links, and it ties the tools together into a workflow.
4. **Avoid regex, cron and cURL for launch.** regex101.com, crontab.guru and curlconverter.com are strong, free and well maintained.
5. **#2, #3 and #7 are cheap companions.** They fit the same "debugging an API call" workflow (decode token → check `exp` timestamp → decode URL parameters → format and compare payloads). They lack strong standalone differentiation, so they should not lead the brand.

## Recommendation: primary niche

**Primary niche: privacy-first JSON and API-payload debugging.**

- **Lead tools:** JSON Formatter/Validator and JSON Diff.
- **Workflow companions:** JWT Decoder, URL Encoder/Decoder and Timestamp Converter.
- **Content engine:** API-debugging guides (#10).

Why this beats the alternatives:

- **Repeat use.** JSON work recurs daily for backend, frontend and mobile developers, which gives the highest repeat-use potential.
- **A real, observable gap.** A modern, mobile-ready, well-documented JSON diff is missing, and data-handling disclosures across JSON and JWT tools are thin.
- **Low effort and maintenance.** Everything is client-side, uses standard-library `JSON.parse`, has no dialect matrix, and needs no server.
- **Natural monetization.** API-debugging guides are a natural place for monitoring and hosting affiliates (see [affiliate-research.md](affiliate-research.md)). Tool pages stay clean.
- **Coherent brand.** One coherent workflow ("debug an API response") builds topical authority better than an unrelated grab-bag of utilities.

## Impact on the MVP and routes

- **Keep the five MVP tools and the routes in implement.md** (`/tools/json-formatter`, `/tools/json-diff`, `/tools/jwt-decoder`, `/tools/url-encoder`, `/tools/timestamp-converter`). Nothing found justifies changing the list.
- **Prioritise depth on JSON Formatter and JSON Diff:**
  - precise error line and column
  - documented size limits
  - diff options (ignore key order is inherent; optionally ignore array order and selected keys)
  - a flat list of changed paths
- **Drop "API Response Formatter" as a standalone tool.** Merge it into `/tools/json-formatter`. This changes the "later tools" list.
- **Optional later feature:** JSONPath querying inside the formatter. jsonlint.com and jsonpathfinder.com have it, so it is table stakes rather than a differentiator.
- **Rename before buying a domain.** "DevKit" is already used by several developer-tool products (see competitor-analysis.md).
- **No fetch-by-URL feature.** Several competitors offer one. Leaving it out keeps the "input never leaves the page" statement true and avoids CORS and SSRF-like concerns.
