# Keyword Opportunities

Date: 2026-10-23. Owner: research track.

## Limitation statement

**No free source used in this research gave reliable search volumes, keyword difficulty or CPC.** This document therefore lists **no numbers**.

- The queries below are qualitative targets. They come from:
  - the wording competitors use in titles and descriptions (see [competitor-analysis.md](competitor-analysis.md));
  - common developer phrasing;
  - the tasks each tool performs.
- Google Keyword Planner would need a Google Ads account. No account was created, per the spec.
- Third-party "free" keyword tools publish modelled estimates of unknown accuracy, so they were not used.

**How to validate after launch (free):**

1. **Google Search Console** (primary). Record impressions, clicks, average position and the queries actually shown, per page.
2. **Google autocomplete and "People also ask".** Check manually in a clean or incognito browser and record the phrasing variants.
3. **Google Trends.** Use it for *relative* interest between phrasings only, not absolute volume.
4. **Bing Webmaster Tools.** Its keyword research is free with a verified site. Treat the numbers as estimates and label them as such if recorded.

## Intent legend

- **Tool:** the user wants to perform the task immediately. The tool page should rank.
- **Learn:** the user wants an explanation. A guide should rank and link to the tool.
- **Fix:** the user has an error message. A troubleshooting guide plus the tool should rank.

## Per-tool target queries

### `/tools/json-formatter`

| Query (qualitative) | Intent | Notes |
|---|---|---|
| json formatter / json formatter online | Tool | Head term, very competitive. Do not expect early ranking. |
| json validator / validate json online | Tool | Same page; title should cover both "formatter" and "validator". |
| json pretty print / json beautifier | Tool | Variant phrasing; cover naturally in copy. |
| format json in browser without uploading | Tool | Privacy-led long tail; matches the differentiation. |
| format large json file online | Tool | Only target if size limits are documented honestly. |
| api response formatter / format api response json | Tool | Covers merged candidate #9; no separate page. |
| json minify | Tool | Feature of the same page (minify toggle). |
| unexpected token in json at position | Fix | Guide: common JSON parsing errors. |
| json trailing comma error / json single quotes invalid | Fix | Same guide. |

### `/tools/json-diff`

| Query | Intent | Notes |
|---|---|---|
| json diff / compare json online | Tool | Head terms; incumbent jsondiff.com is dated (no viewport meta). |
| compare two json files | Tool | Support file drop or paste. |
| json compare ignore order / ignore array order | Tool | Long tail; only target if the option is implemented. |
| semantic json diff | Tool | Used by jsondiff.com and semanticdiff.com titles. |
| compare api responses between environments | Learn | Guide plus tool. |
| diff json in javascript / deep compare objects | Learn | Guide with tested code. |

### `/tools/jwt-decoder`

| Query | Intent | Notes |
|---|---|---|
| jwt decoder / decode jwt online | Tool | Dominated by jwt.io; differentiate on vendor-neutral, local-only processing. |
| jwt decode without secret | Learn/Tool | Explain that decoding needs no key, and why that matters. |
| is it safe to paste jwt online | Learn | Strong fit for an honest privacy explanation. |
| jwt decode vs verify | Learn | Guide; spec requires this distinction. |
| jwt exp claim / jwt expiration time | Learn/Tool | Show `exp`, `iat`, `nbf` as UTC and local; links to timestamp tool. |
| jwt token expired error | Fix | Troubleshooting guide. |

### `/tools/url-encoder`

| Query | Intent | Notes |
|---|---|---|
| url encode / url decode online | Tool | Commodity; competitors POST to server by default (urlencoder.org). |
| percent encoding | Learn | Guide. |
| encodeURIComponent vs encodeURI | Learn | Guide with tested examples. |
| url encode space %20 or + | Learn | Covers query string vs path differences. |
| decode query string parameters | Tool | Optional query-parameter breakdown view. |

### `/tools/timestamp-converter`

| Query | Intent | Notes |
|---|---|---|
| unix timestamp converter / epoch converter | Tool | epochconverter.com is very complete; compete on clarity, not breadth. |
| timestamp to date / epoch to date | Tool | |
| milliseconds to date / unix time milliseconds | Tool/Learn | The s vs ms confusion is a recurring theme in result snippets. |
| convert timestamp to utc | Learn/Tool | Guide plus tool; label local time explicitly. |
| current unix timestamp | Tool | Live "now" value. |
| year 2038 problem | Learn | Optional guide later. |

### `/guides/` (API debugging cluster)

| Query | Intent | Notes |
|---|---|---|
| how to debug api response | Learn | Pillar guide; links to all five tools. |
| malformed json response / invalid json from api | Fix | Links to formatter. |
| 401 unauthorized jwt debugging | Fix | Links to JWT decoder and timestamp converter. |
| api monitoring tools | Learn/Commercial | **Only** guide where affiliate links (monitoring) fit naturally; needs an honest comparison. |

## Prioritisation (qualitative)

1. **Long-tail Learn and Fix queries in the guides.** These are realistic early wins for a new domain. Head terms are dominated by established sites.
2. **JSON diff tool queries.** This is the weakest incumbent field observed.
3. **Privacy-led modifiers** ("without uploading", "safe to paste"). These match the product's real data handling.
4. **Head terms for the other tools.** Treat these as long-term only.

Re-rank this list after 8–12 weeks of Search Console data. Do not create separate near-duplicate pages per keyword variant.
