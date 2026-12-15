# Search, Ranking and Monetization Fixes — 2026-12-14

Work done on 2026-12-14, prompted by the Cloudflare zone analytics PDF for
`devpenh.com` (Nov 14 – Dec 14, 2026). Every number below says where it came
from. Numbers marked **(measured)** were read from a live request, a build
output or a test run that day.

## 1. What the analytics actually showed

The PDF reports 102.2k requests, 8.11k visits, 600.41 MB transfer, 61.17% cache
hit rate and a **3.23% 5xx error rate** (3.3k requests). Those are edge
request counts, not human visits: the zone dashboard counts every request,
including crawlers and monitors.

**The 5xx errors are not on `devpenh.com`.** Checked on 2026-12-14 **(measured)**:

| Request | Result |
| --- | --- |
| `https://devpenh.com/nonexistent/` | 404 |
| `https://reviewivy.devpenh.com/nonexistent` | **500**, body `error code: 1101` |
| `https://wheelbloom.devpenh.com/nonexistent` | 404 |
| `https://ads.devpenh.com/` (real UA) | 200 |

`reviewivy.devpenh.com` returns 500 for every URL that does not exist. That is
a separate deployment whose source is not in this repository (see
`ads-growth-tasks.md`, the `reviewivy-proxy` note), so it cannot be fixed from
here. **Owner action, see section 8.**

**The 22.2k 403s are a WAF rule, not an outage.** The custom rule "Block empty
and scanner user agents" returns 403 for an empty `User-Agent` **(measured)**:
a request with `-A ""` gets 403 on both `devpenh.com` and `ads.devpenh.com`,
while every real browser and crawler UA gets 200. The PDF's "Top user agents"
column shows `None` and `TLM-Audit-Scanner/2.0`, which is the same traffic.
Those requests are blocked by design.

**The 15.5k 404s are mostly not on this site either.** The PDF's "Top hosts"
column puts `devpenh.com` at 75.28k requests, `ads.devpenh.com` at 9.64k and
`wheelbloom.devpenh.com` at 8.96k. The zone count spans all of them.

**The 37.83k 4xx are mostly crawler noise.** The PDF shows
`/__next._tree.txt` and `/about/__next._tree.txt` as top paths. Those are
Next.js client-navigation payloads, and the export writes 237 of them across
the site. They are fetched by browsers, not linked from pages.

## 2. What was actually wrong, and what changed

### 2.1 The search was a substring filter, so it failed and mis-ranked

The old filter (`src/components/ToolDirectory.tsx`) checked
`field.includes(query)` over the name, summary, category and keywords. Two
consequences, both reproduced on the old code **(measured)**:

- **Multi-word queries failed.** `"diff json"` matched nothing; so did
  `"encode base64"`, `"model dart"`, `"hex color"`, `"css shadow"`,
  `"custom painter"`, `"regex flags"`, `"svg flutter"`, `"formatter json"`.
  The words were in the keywords, but not adjacent in the same field.
- **Order was ignored.** `"json"` returned all four JSON tools plus the JWT
  decoder in registry order, so the closest match was rarely first.

Now `src/lib/toolSearch.ts` scores each entry: an exact name match wins, then
a name prefix, then a name match, then a name word, then summary, category and
keywords. Every token of a multi-word query must match somewhere, so extra
words narrow the result instead of widening it, and ties keep registry order
so the result is stable.

Verified in a real browser on 2026-12-14 **(measured)**, on the built site:

| Query | Before | After |
| --- | --- | --- |
| `diff json` | no results | JSON Diff |
| `json diff` | JSON Diff (4th) | JSON Diff (1st) |
| `hex color` | no results | Flutter Color Converter |
| `epoch` | Timestamp Converter | Timestamp Converter (1st) |

The same module now also powers a **new guide search on `/guides/`**
(`src/components/GuideDirectory.tsx`). Before, `/guides/` was a flat list of
26 links with no search at all. Searching `jwt` there now returns the four
JWT guides first, then the guides that mention JWT.

The search stays fast: from keystroke to re-render was **10 ms** measured in a
real browser, and the module is pure, so no work happens until the query
changes.

### 2.2 The RSC payloads were crawlable duplicate content

The static export writes four `.txt` payloads per route. Live check on
2026-12-14 **(measured)**: `https://devpenh.com/tools/json-formatter/index.txt`
returns **200**, `text/plain`, no `X-Robots-Tag`, and contains the same prose
as the HTML page (checked for "Base64 is not compression", "data URI",
"padding", "RFC 4648" — all present in the payload).

237 such files were reachable and indexable, each a near-duplicate of a real
page. `public/_headers` now sends `X-Robots-Tag: noindex, nofollow` for
`/*.txt`, and detaches it for the files that must stay crawlable: `robots.txt`,
`ads.txt`, the IndexNow key, the Bing key, the Naver verification file and
`llms.txt`/`llms-full.txt`.

Verified with `wrangler dev` on 2026-12-14 **(measured)**:

```
/tools/json-formatter/index.txt        x-robots-tag=[noindex, nofollow]
/tools/json-formatter/__next._full.txt x-robots-tag=[noindex, nofollow]
/robots.txt                            x-robots-tag=[]
/ads.txt                               x-robots-tag=[]
```

### 2.3 The 404 page was a soft 404, and cost 187 KB per view

Live check on 2026-12-14 **(measured)**: `/404/` and `/_not-found/` both
returned **200** with the "Page not found" page. A 200 on a missing URL is a
soft 404, which search engines read as a real page.

That page also loaded the whole React runtime for a list of links:
**187,306 bytes gzipped per view** (181,673 B of JS + 5,633 B of HTML),
measured from the built `out/404.html`.

Two fixes:

- `scripts/postbuild.mjs` (new, run by `npm run build`) rewrites `out/404.html`
  as a small static page with **no JavaScript** and removes the `404/` and
  `_not-found/` directory copies. The page is now **4,250 bytes raw, 1,253
  bytes gzipped, 0 scripts** **(measured)**, and still lists all 12 tools and
  26 guides so a visitor who hits a bad URL has a way in.
- `public/_redirects` sends `/404` and `/404/` to the homepage with a 301, so
  those two URLs are not indexable as pages of their own.

Verified with `wrangler dev` on 2026-12-14 **(measured)**:

```
/nonexistent/  404  (the static 404 page)
/404            301  -> /
/_not-found/    404
```

`npm run deploy` now calls `npm run build` instead of `next build`, so the
postbuild step runs on deploy too.

### 2.4 Two pages had no path from the homepage

Before **(measured)**:

- The homepage linked 7 of 26 guides.
- The hub guide (`/guides/how-to-debug-api-responses/`, which every guide
  links back to) linked 3 of 26 guides.

Both now link **all 26 guides**. The homepage gets a grouped list under
"Related guides" and the hub guide gets "The rest of the series".
`src/lib/guideLinks.test.ts` fails if either page stops linking a guide, or
lists one twice.

### 2.5 One tool had no FAQPage structured data

`/tools/regex-tester/` had six FAQ questions in prose but **no** `FAQPage`
JSON-LD, so those questions could not rank as question-shaped results. The
other 11 tools had it.

The six questions moved into the shared FAQ registry
(`src/components/ToolFaq.tsx`), where they render in the same place as every
other tool's questions and are published as `FAQPage` data. A new test asserts
that **every** tool has at least one question, so the gap cannot come back.

### 2.6 Two pages were thin, and one had a wrong number

- `/tools/svg-to-flutter/` had no worked example. It now has a full input SVG
  and the complete generated painter, verified against Flutter 3.47.9
  **(measured)**: the generated path's bounds are `6.0,8.0 20.0x16.0`, matching
  the SVG's own geometry. Page went from 776 to 1,027 visible words.
- `/tools/flutter-box-shadow/` had no worked conversion. It now shows
  `box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15)` becoming
  `BoxShadow(color: Color(0x26000000), offset: Offset(0, 2), blurRadius: 6.06)`.
  Both numbers were checked **(measured)**: the converter produces
  `blurRadius` 6.0621 and alpha 38 (`0x26`), and
  `Shadow.convertRadiusToSigma(12) = 7.4282` on Flutter 3.47.9 matches the
  `sigma = blurRadius × 0.57735 + 0.5` formula the page states.
- `/tools/base64-encoder/` claimed a 1,000-byte file encodes to "about 1,368"
  characters. **That was wrong.** Checked with Python 3 and Node.js **(measured)**:
  1,000 bytes encode to **1,336** characters (`4 × ceil(1000/3)`). The page now
  says 1,336 and gives the formula.

### 2.7 `/support/` was indexed while it offers nothing

The page says contributions are not open yet and the sitemap already leaves it
out. It now also sends `robots: { index: false, follow: true }` while
`PAYPAL_ENABLED` is false, so the page and the sitemap agree. Publishing a
PayPal link restores it.

## 3. What was measured but deliberately not changed

| Finding | Decision |
| --- | --- |
| 3.3k 5xx in the PDF | All of it is `reviewivy.devpenh.com`, a different deployment. Not fixable from this repository. |
| 22.2k 403s | The WAF rule blocking empty and scanner user agents. Working as designed; verified that no real browser or crawler UA is blocked. |
| 15.5k 404s | Crawlers probing paths, plus the soft-404 paths now fixed in section 2.3. |
| 102.2k requests vs 8.11k visits | Cloudflare counts edge requests. The site's own human page views are far lower; see `TRAFFIC_ANALYTICS_OPTIMIZATION.md` section 1. |
| 61.17% cache hit rate | The HTML pages send `public, max-age=0, must-revalidate` by Cloudflare's default. Only `/_next/static/*` is immutable. Nothing to fix without giving up on instant deploys. |
| 182 KB of JS per page | Almost all of it is the React and Next runtime. The per-tool libraries are already split into their own chunks, and `analyticsSlugs.ts` keeps the registries out of the bundle. |
| Googlebot, AdsBot, Mediapartners-Google | All get 200, which matters for the AdSense review. Verified 2026-12-14. |
| Ads on | Off (`NEXT_PUBLIC_ADS_ENABLED=false`, AdSense off, frame paused). Not changed; the AdSense review state is an owner decision. |

## 4. Changes in the repository

| Change | Files |
| --- | --- |
| Ranked, token-based search module | `src/lib/toolSearch.ts`, `src/lib/toolSearch.test.ts` |
| Tool search uses the ranked module, with suggestions when nothing matches | `src/components/ToolDirectory.tsx`, `src/components/HomeToolDiscovery.tsx` |
| New guide search on `/guides/` | `src/components/GuideDirectory.tsx`, `src/components/GuideDirectory.test.tsx`, `src/app/guides/page.tsx` |
| Search events carry the result count, so zero-result searches are visible | `src/components/ToolFilters.tsx` |
| Guide registry in search shape, with stopwords removed | `src/lib/site.ts` |
| `X-Robots-Tag: noindex` for the RSC payloads | `public/_headers` |
| `/404` and `/404/` redirect to the homepage | `public/_redirects`, `src/lib/redirects.test.ts` |
| Static 404 page, no JavaScript; soft-404 copies removed | `scripts/postbuild.mjs`, `src/lib/notFoundPage.test.ts` |
| `/support/` noindexed while contributions are closed | `src/app/support/page.tsx` |
| Regex tester FAQ published as `FAQPage` data | `src/components/ToolFaq.tsx`, `src/components/ToolFaq.test.tsx` |
| Homepage and hub guide link every guide | `src/app/page.tsx`, `src/app/guides/how-to-debug-api-responses/page.tsx`, `src/lib/guideLinks.test.ts` |
| Worked examples on two thin tool pages; one wrong number corrected | `src/app/tools/svg-to-flutter/page.tsx`, `src/app/tools/flutter-box-shadow/page.tsx`, `src/app/tools/base64-encoder/page.tsx` |
| The build runs the postbuild step | `package.json` |
| The test suite sets `NODE_ENV=test` itself, so it works in any shell | `vitest.config.mts` |

## 5. Tests

`npm run check` **passed** on 2026-12-14 **(measured)**: Prettier, ESLint,
`next typegen` + `tsc --noEmit`, Vitest and the production build with the
postbuild step.

- **Vitest: 40 files, 516 tests passed** (baseline was 36 files, 475 tests).
- **ESLint: clean.**
- **Typecheck: clean.**
- **Production build: clean**, 45 static routes.
- **Prettier: all files formatted.**

One environment fix was needed to get there. This shell exports
`NODE_ENV=production`, which breaks React's `act` ("React.act is not a
function") and makes npm omit the dev dependencies on install. That was
pre-existing, confirmed by stashing the changes and running the same test
**(measured)**: the baseline failed the same way. `vitest.config.mts` now sets
`NODE_ENV=test` before it resolves React, so `npm test` and `npm run check`
work whatever the shell exports.

New tests: ranked search scoring and ordering (20), guide search (4), ranked
order and suggestions in the tool directory (3), the FAQPage coverage of every
tool (1), the hub and homepage guide links (6), the 404 page (5), the soft-404
redirects (1).

Live checks on 2026-12-14 **(measured)**: the built site in a real browser for
the tool search, the guide search and the 404 page; `wrangler dev` for the
`_headers` rules, the 404 status codes and the redirect; Flutter 3.47.9 for the
colour and box-shadow numbers; Python 3 and Node.js for the Base64 length.

## 6. Performance

Measured in a real browser against the built site on 2026-12-14 **(measured)**:

| Page | DOM content loaded | First contentful paint |
| --- | ---: | ---: |
| `/` | 33 ms | 54 ms |
| `/tools/` | 12 ms | 12 ms |
| `/guides/` | 23 ms | 22 ms |
| `/tools/json-formatter/` | 29 ms | 50 ms |

Search keystroke to re-render: **10 ms**.

## 7. Effect on the AdSense review

The review that produced the "Low value content" reason (2026-12-10) also
flagged thin pages. This pass:

- gives every tool a `FAQPage` structured data set, so all 12 can qualify for
  question-shaped results;
- adds original, tested content to the two thinnest tool pages;
- fixes the duplicate-content problem the 237 crawlable payloads created;
- makes the site consistent about which pages exist (`/support/` now agrees
  with the sitemap).

Nothing here changes the AdSense account state, the CMP, or the ad
placements. Those remain owner actions.

## 8. Owner actions

1. **`reviewivy.devpenh.com` returns 500 for every unknown URL.** It is a
   separate deployment, not in this repository. Either fix its asset
   configuration or point the subdomain elsewhere. It is counted in this
   zone's analytics, so it also inflates the 5xx rate that a reviewer sees.
2. **Deploy.** `npm run deploy` publishes the postbuild step, the `_headers`
   rules and the redirects. Deploying is not part of this change.
3. **Re-read Search Console in 28 days** and compare the guide pages that
   already had impressions (`common-json-errors`, `validate-json-schema-ajv`,
   `jwt-expiration-exp-iat-nbf`, `url-encoding-explained`) against the
   positions in `TRAFFIC_ANALYTICS_OPTIMIZATION.md` section 7. The guide
   index, the homepage and the hub guide now all link them, so a change in
   position is attributable.
4. **Watch the `search_tools` event with `result_count`.** A run of
   zero-result searches is the clearest signal for a missing tool. The event
   carries the query length and the count, never the query text.
5. **AdSense review**, if the owner resubmits: nothing in this pass touches
   the account. The site-side blockers from `ads-growth-tasks.md` (one network
   at a time, CMP live, original content) still apply.

## 9. Rollback

- The search module: delete `src/lib/toolSearch.ts` and restore the
  `includes` filter in `ToolDirectory.tsx` and `HomeToolDiscovery.tsx`.
- The 404 page and the `_headers` rules: revert `public/_headers`,
  `public/_redirects` and `package.json`, and delete `scripts/postbuild.mjs`.
- The guide links and the FAQ move: revert the three page files.
- No database, no schema, no external state is involved, so a revert is a
  plain `git revert` followed by `npm run check && npm run deploy`.

## 10. Cost

$0. No dependency was added. The postbuild script uses only Node's standard
library.
