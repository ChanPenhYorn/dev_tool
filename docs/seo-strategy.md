# SEO Strategy

Date: 2026-10-23. Owner: research track (spec section 6). Related: [keyword-opportunities.md](keyword-opportunities.md), [content-calendar.md](content-calendar.md).

**Ranking is not guaranteed.** No keyword volumes or difficulty scores are used here; see the limitation statement in keyword-opportunities.md.

## 1. Positioning

**One-line promise:** "Privacy-first JSON and API debugging tools. Your input is processed in this page and never sent to a server."

This promise must stay literally true:

- no fetch-by-URL feature;
- no server processing;
- no tool input sent in analytics events.

Its competitive basis is the missing or partial data-handling statements observed on competitor tool pages ([competitor-analysis.md](competitor-analysis.md)).

## 2. Information architecture

| Route | Role | Primary query theme |
|---|---|---|
| `/` | Directory, value proposition | brand; "json and api debugging tools" |
| `/tools/json-formatter` | Lead tool; also covers "API response formatter" (no separate page) | json formatter, validator, pretty print |
| `/tools/json-diff` | Lead tool | json diff, compare json |
| `/tools/jwt-decoder` | Companion | jwt decoder, decode jwt |
| `/tools/url-encoder` | Companion (encode and decode on one page) | url encode, url decode |
| `/tools/timestamp-converter` | Companion | unix timestamp converter, epoch to date |
| `/guides/` | Guide index grouped by topic | — |
| `/guides/<slug>` | Articles per content calendar | Learn / Fix queries |
| `/about`, `/contact`, `/privacy`, `/terms` | Trust pages (also AdSense prerequisites) | — |

**Recommendations:**

- **Keep the routes from implement.md unchanged.** Use one page per tool. Do not create variant pages (for example, `/tools/json-validator` or `/tools/url-decoder`). Cover variants in the page title, H1, intro and FAQ instead. Spammy near-duplicates would conflict with Google's "scaled content abuse" policy (https://developers.google.com/search/docs/essentials/spam-policies).
- **Suggested titles:** "JSON Formatter & Validator", "URL Encoder & Decoder".

## 3. On-page template for each tool page

1. **H1 plus a one-sentence description** of what the tool does.
2. **The tool,** placed above the fold on desktop and mobile.
3. **Inline privacy line under the tool**, for example: "Processed locally in your browser. Nothing you paste is sent to a server or stored." (Model: jwt.ms "it never leaves your browser".) Link it to `/privacy`.
4. **"How to use"** in 3–5 steps, with the example input the tool already provides.
5. **Tool-specific explanation:**
   - JWT: decoding is not verification.
   - Timestamp: seconds vs milliseconds, UTC vs labelled local time.
   - JSON Diff: how arrays, nulls and type changes are reported.
   - JSON Formatter: documented size limits.
6. **Limitations section,** stated honestly.
7. **Related tools and 2–3 related guides.**
8. **FAQ,** visible on the page. Use FAQ structured data only if it matches visible content. Google currently restricts FAQ rich results to certain sites, so do not expect rich results.

## 4. Technical SEO checklist (implementation owned by the app engineer)

For verification at launch, per spec section 6:

- Unique `<title>` and meta description per page.
- Self-referencing canonical on every page.
- `sitemap.xml` with only indexable pages.
- `robots.txt` that references the sitemap.
- Real 404 status for unknown routes (verify with the static host).
- Open Graph and Twitter meta tags.
- `BreadcrumbList` on tools and guides.
- `WebApplication` or `SoftwareApplication` structured data only with accurate fields. **No `aggregateRating`** (spec forbids fake ratings).
- `Article` structured data on guides, with a real author name and real dates.
- Pass mobile usability and Core Web Vitals checks. Reserve ad slot space to prevent layout shift (see ad-monetization.md).
- No indexable thin pages: no tag pages, empty categories, or search result pages.

## 5. Internal linking model

- **Hub and spoke.** `/guides/how-to-debug-api-responses` is the pillar and links to all five tools and every guide. Each guide links back to the pillar.
- **Tool ↔ guide:**
  - each tool page links to its 2–3 most relevant guides;
  - each guide links to the tool(s) it demonstrates, using descriptive anchor text (for example, "format and validate JSON"), not "click here".
- **Tool ↔ tool workflow links:**
  - JWT decoder → timestamp converter (for `exp` and `iat`);
  - URL encoder → JWT decoder (for tokens found in query strings);
  - JSON formatter ↔ JSON diff.
- **Homepage** links to all tools and to the 3–4 best guides.

## 6. Content quality rules

- **Tested examples.** Every code sample and example input is run before publishing. Record the runtime or version tested (for example, Node.js version or browser) in the article.
- **Original value.** Each article includes at least one thing not found in generic results: a reproduced error and its fix, a comparison table, or a screenshot of the tool on a real case.
- **No volume publishing.** No spun, mass-produced or keyword-stuffed text. Do not publish all ten articles in one go just to fill the site (see content-calendar.md cadence).
- **Real author.** Show a real author name and a short, truthful bio on `/about`. No invented credentials.
- **Clean affiliate use.** Affiliate links appear only where relevant, with inline disclosure and `rel="sponsored"`.

## 7. Off-site (free, legitimate)

- Publish the source on GitHub (MIT). A real, maintained repo builds trust and can earn natural links.
- Share genuinely useful guides where self-promotion is allowed (for example, DEV Community cross-posts with a canonical link back, or relevant answers that disclose the author's affiliation). No link schemes or paid links.

## 8. Measurement and validation

| Check | Tool (free) | When |
|---|---|---|
| Indexing, coverage, sitemap status | Google Search Console | Weekly after launch |
| Queries, impressions, CTR, position per page | Search Console Performance report | Weekly; trend over 4-week windows |
| Bing indexing and queries | Bing Webmaster Tools | Monthly |
| Core Web Vitals and mobile | PageSpeed Insights / Lighthouse | Before launch and after each major change |
| Structured data validity | Rich Results Test / Schema Markup Validator | Before launch |
| Broken internal links | Build-time link check (app track) | Every build |

**Decision rules:**

- **After 8–12 weeks of indexing:**
  - Expand pages that earn impressions at positions 8–30. Improve their content, examples and internal links.
  - Pages with no impressions may target a phrasing nobody uses. Re-check autocomplete and People Also Ask, then revise titles.
- **New tools.** Add one only when Search Console shows related queries landing on existing pages (for example, Base64 queries arriving on the URL encoder page) or when a guide needs it.
