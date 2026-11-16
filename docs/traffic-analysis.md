# Traffic Analysis

How to read the site's traffic numbers without counting our own visits. Started 2026-10-28.

## 1. Which number to trust

| Source | What it counts | Use it for |
|---|---|---|
| **Search Console** → Performance | Clicks and impressions from Google Search only | The main growth signal. Bots and our own visits are not in it. |
| **Cloudflare Web Analytics** (Analytics & Logs → Web Analytics) | Page views and visits from browsers that ran the beacon | Which pages people read, countries, referrers. Content blockers hide some visitors. |
| **Cloudflare "Web Traffic" / requests** | Every HTTP request: HTML, JS, CSS, fonts, icons, bots | Not visitors. One page load is many requests. Do not use it for growth. |
| **Adsterra dashboard** | Ad impressions, CPM, revenue | Ad income. Impressions are lower than page views because of content blockers and unfilled units. |

- **Beware the apex soft 404.** `yornchanpenh.com` is the Cloudflare Pages project `yornchanpenh` (which also owns `www` and `test2`). It returns **HTTP 200 with the homepage** for any unknown path, so scanner probes such as `/.git/config` and `/wp-admin/install.php` are counted as page views. The tool host is a Worker with `not_found_handling: "404-page"` and returns real 404s. Evidence and the fix are in `bot-traffic-audit.md` §1 and §6.

## 2. Keep our own visits out

- **Owner exclusion:** open https://devpenh.com/exclude/ in every browser and device you use (including the Chrome profile Claude uses for browser tests) and press "Exclude this browser". That browser then loads no ads and, once the manual beacon below is set up, no analytics. The flag is the local-storage key `devpenh-owner` (`src/lib/owner.ts`). Private windows and cleared site data reset it.
- **Manual beacon (owner action, needed for analytics exclusion):** Cloudflare's automatic injection ignores the flag. To make it honour the flag:
  1. Cloudflare dashboard → Web Analytics → devpenh.com → Manage site. Copy the site token from the JS snippet. The token is public; it appears in every page.
  2. Switch automatic setup off for the site, so the beacon is not loaded twice.
  3. Deploy with `NEXT_PUBLIC_CF_ANALYTICS_TOKEN=<token> npm run deploy` (or add it to the deploy script). `src/components/Analytics.tsx` then loads the beacon, except in excluded browsers.
  Until then, ad exclusion works but analytics still count the owner.
- **Done 2026-11-05 for devpenh.com:** site token `3c77d230182a4e6eafd6d0113d41d8cf` (public; read from the automatically injected beacon) is the default in `npm run deploy`, and the Web Analytics site was switched to "Enable with JS Snippet installation" so Cloudflare no longer injects its own copy. From then on, browsers excluded on `/exclude/` send no analytics.
- **Quick sanity check:** real search traffic arrives around the clock, because US and EU daytime is night in Cambodia. A spike only during our working hours is most likely us.

## 3. Weekly log

Fill in once a week from the dashboards. Never estimate a missing value; leave it blank.

| Week ending | Search clicks | Search impressions | CF page views | CF visits | Top referrer | Adsterra impressions | Adsterra revenue | Notes |
|---|---|---|---|---|---|---|---|---|
| 2026-10-28 | 18 (about 10/19–10/28) | | 909 (24 h, see below) | | | | | Mostly our own visits; dev.to article published (outreach-drafts.md) |
| 2026-11-02 | | | | | | | | Not read from the dashboards. Edge-request baseline measured via GraphQL instead — see below. |
| 2026-11-05 | | | 4.44k edge / 165 beacon (24 h) | 1.36k edge / 93 beacon | | 0 from 11-05 (Adsterra off) | | Mostly monitors, our own work and bots; see 2026-11-05 export below |
| 2026-11-05 (7 d) | | | 3.72k edge (Cambodia excluded) | 1.5k edge (Cambodia excluded) | | 0 from 11-05 | | About 60–70% automated; beacon not read for the same window, so no comparison is recorded. See the 7-day export below |

### 2026-10-28 baseline

- Search Console Overview: 21 indexed pages, 18 web search clicks in the chart range (about 2026-10-19 to 2026-10-28).
- Cloudflare page views export for the 24 hours to 2026-10-28 15:15 Cambodia time (UTC+7): **909 in total, 22 between 15:00 on Oct 27 and 09:00 on Oct 28, 887 between 09:00 and 15:15 on Oct 28.** Daytime views match the hours we were working on the site (ad changes, deploys, browser checks), so most are taken to be our own. A shared link with real visitors cannot be ruled out from this export alone; a breakdown by country, referrer and device would settle it.
- The 22 overnight page views are the best rough guide to real traffic for that day.

### 2026-11-02 measured baseline

Measured 2026-11-03 from the Cloudflare GraphQL API (`httpRequestsAdaptiveGroups`, HTML responses only). This is **edge request data, not the Web Analytics beacon**, so it is not comparable to the "CF page views" column above. Method, caveats and the rule set: `bot-traffic-audit.md`.

This settles the open question from 2026-10-28. The breakdown by country, device and path says the daytime spike was **not** a shared link arriving — it was bots plus our own sessions.

`tool.yornchanpenh.com` — 11 days to 2026-11-02:

| Stage | Total | Per day | Per week |
|---|---|---|---|
| Raw HTML page requests | 13,190 | 1,199 | 8,394 |
| After scanner-path filter | 11,300 | 1,027 | 7,191 |
| Plausible human (200 + real browser UA + known OS) | 4,210 | 383 | 2,679 |
| …of which from Cambodia | 3,180 | 289 | 2,023 |
| **Plausible human, non-KH** | **1,030** | **94** | **655** |

`yornchanpenh.com` — 13 days to 2026-11-02:

| Stage | Total | Per day | Per week |
|---|---|---|---|
| Raw HTML page requests | 12,430 | 956 | 6,693 |
| After scanner-path filter | 6,000 | 462 | 3,231 |
| Real paths only | ~1,270 | 98 | ~685 |

What inflates these numbers:

- **Apex soft 404** (§1): only `/` is a real path on the apex. The other 29 top paths are probes.
- **40% verified bots** on the tool host, 4,630 of them "Monitoring & Analytics" uptime monitors.
- **23% of tool-host requests are 404s** — path probing.
- **75.5% of "human" tool-host traffic is from Cambodia** — our own sessions.
- **Desktop : mobile is 17:1.** Real consumer traffic is about 60% mobile, so the mobile share (730 requests) is the more believable slice.

Revised estimate of real traffic: **~94 non-KH page views per day** on the tool host. The 22 overnight views on 2026-10-28 were the right order of magnitude; the true figure is a little higher and still small.

Revenue implication at Adsterra's ~$1–2 popunder CPM: **~$1–3 per week**. Adsterra's $5 minimum payout means a payment every 2–5 weeks. Do not raise ad density to close that gap — it will not work at this volume.

### 2026-11-04 Search Console baseline (before the move to devpenh.com)

Read from the old `yornchanpenh.com` domain property, Performance, last 28 days (data to 2026-11-01), filtered to `tool.yornchanpenh.com`: **20 clicks, 422 impressions, average CTR 4.7%, average position 22.6.** The clicks went to the homepage, `/about/` and `/guides/`; no guide or tool page had more than one click.

| Page | Clicks | Impressions | Avg. position |
|---|---|---|---|
| `/` | 11 | 40 | 6.4 |
| `/guides/common-json-errors/` | 1 | 73 | 35.3 |
| `/guides/flutter-json-type-errors/` | 0 | 66 | 7.0 |
| `/guides/unix-timestamps-explained/` | 0 | 48 | 52.4 |
| `/guides/compare-json-files/` | 0 | 22 | 24.7 |

Top queries by impressions: "posix timestamp" (12, position 55.7), "unix timestamp" (11, 16.5), "json to dart" (6, 86.7), "type string is not a subtype of type map string dynamic" (5, 8.6). Tool pages barely appear yet; guides bring the impressions.

The new `devpenh.com` Domain property starts from zero. On 2026-11-04 indexing was requested (URL Inspection → Request indexing) for `/`, `/tools/json-formatter/`, `/tools/json-to-dart/`, `/guides/common-json-errors/` and `/guides/unix-timestamps-explained/`; all showed "Discovered – currently not indexed" before the request. Google allows roughly 10 such requests per day per property [unconfirmed exact limit]. A Bing Site Scan (100 pages) was queued the same day.

2026-11-05 follow-up:

- Google URL Inspection showed these as already indexed: `/guides/jwt-expiration-exp-iat-nbf/`, `/guides/compare-api-responses-staging-production/`, `/tools/json-to-json-schema/` and `/tools/timestamp-converter/`.
- Indexing was requested for `/guides/flutter-json-serialization/`, `/guides/base64-vs-base64url/`, `/guides/svg-to-flutter-custompainter-vs-flutter-svg/` and `/tools/json-diff/`. `/tools/json-diff/` was "URL is unknown to Google"; the others were "Discovered – currently not indexed".
- The fifth request, for `/tools/jwt-decoder/`, returned "Quota Exceeded". The daily limit is lower than 10 for this property, or the earlier requests counted toward it [unconfirmed]. Retry `/tools/jwt-decoder/` first.
- The sitemap was resubmitted. Google had last read it on 2026-11-04 with 29 pages; it now lists 38. The Overview shows 8 HTTPS pages, and the Performance and Indexing reports are still "Processing data".
- The Bing Site Scan finished: 39 pages, 0 errors and 1 warning. The warning is "Title too long" (over 70 characters) for `/guides/flutter-json-type-errors/`, whose 80-character title is the exact error text people search for. It was kept on purpose and should be revisited only if that page's click-through rate turns out low.
- Bing URL Submission accepted 7 URLs: the 5 new guides, `/` and `/tools/`.
- Bing IndexNow still returns 403 `UserForbiddedToAccessSite` for both `www.bing.com/indexnow` and `api.indexnow.org`; Yandex returns 200.
- About 10:20 (UTC+7) the same day, requests went through again for `/guides/debug-401-unauthorized-jwt/` and `/guides/deep-compare-objects-javascript/` (both "URL is unknown to Google"). The next one, `/guides/javascript-regex-flags/`, returned "Quota Exceeded". Both batches fell on the same Pacific-time day (about 16:30 and 19:20 PT on 2026-11-04), so the limit is not a simple daily count that resets at midnight Pacific; it may be a rolling or burst limit [unknown; Google does not publish it]. Practical rule: try a few requests every few hours and stop at the first "Quota Exceeded". Still to request: `/guides/javascript-regex-flags/`, `/tools/jwt-decoder/` ("Discovered – currently not indexed"), `/tools/url-encoder/`, `/tools/base64-encoder/`, `/tools/regex-tester/`.

### 2026-11-05 edge analytics export (first full day on devpenh.com)

Owner's Cloudflare "Analytics" PDF for 2026-11-04 08:24 to 2026-11-05 08:24 (UTC+7): **4.44k page views, 1.36k visits.** This is edge data, not the Web Analytics beacon: it includes `ads.devpenh.com` (487 page views; the beacon is disabled there), GoogleBot 94, BingBot 53, ChromeHeadless 74 and Curl 56. Read it as follows:

- **Uptime monitors, about 750.** The third-largest user agent (750) starts `Mozilla/5.0+(compatible;`, which is the format of UptimeRobot's user agent [inference from the truncated string]. The owner runs three monitors (affiliate-research.md); at a 5-minute interval that is up to 864 requests a day. They probably explain much of `/` (1.19k) and `/contact/` (311) [unconfirmed which URLs the monitors hit].
- **Our own work, most of Cambodia's 1.97k.** Cambodia (1.97k) is close to macOS (2k), and page views peak during our working sessions (about 11:00–14:00 and 20:00–21:00) while deploying and browser-testing. The Hong Kong and Singapore data centres (1.08k and 830) are where Cambodian traffic is usually served.
- **United States, 2k, mostly automated.** Served from Ashburn, Seattle, Columbus, Newark, Portland and Chicago. Unknown OS (1.58k) and unknown browser (1.45k) are large. Some real US visitors may be in it, but this export cannot separate them.
- **Mobile, 710** (iOS 251, Android 116 by OS). This is the most likely human share, including the owner's phone.
- Ad frame views (487) stop from 2026-11-05, when Adsterra was switched off for the AdSense reapplication.

Conclusion: real external visitors are a small fraction of 4.44k and cannot be counted from this export. Use Web Analytics (the beacon) with owner exclusion, and Search Console clicks, for growth decisions.

**Same day, Web Analytics (beacon, "Exclude bots = Yes", last 24 hours to about 10:45 UTC+7):** 165 page views, **93 visits**. By country: Cambodia 71, United States 15, Netherlands 3, Poland 2, Germany 1, Indonesia 1. Referrers: direct 65, **www.google.com 14**, devpenh.com 14 (internal). Top landing paths: `/` 56, `/tools/json-formatter/` 13, `/guides/common-json-errors/` 6, `/about/` 4, `/guides/` 3. Devices: desktop 73, mobile 20. Hosts include `ads.devpenh.com` 18 (ad-frame loads). So about 22 visits came from outside Cambodia, and 14 visits arrived from Google search: those are the real external audience for the day. Page load time 670 ms; Core Web Vitals 99–100% good. Note: Web Analytics has a separate `devpenh.com` site (automatic setup); owner visits are still counted until the manual beacon in section 2 is set up.

### 2026-11-05 7-day edge analytics export

Owner's Cloudflare "Analytics" PDF for 2026-10-29 21:36 to 2026-11-05 21:36 (UTC+7), filter **Country does not equal Cambodia**: **3.72k page views, 1.5k visits, 2.5 pages/visit, 77% desktop.** Same caveat as the day-1 export: this is edge data and includes every non-browser client. The `100.0%` increase flags mean there is no earlier baseline for the window, not that traffic grew.

What the export shows:

- **`Mozilla/5.0+(compatible; …` = 1.23k page views (33%)**, equal to the `/` page-view count. That is one generic UA pattern fetching only the homepage — the uptime monitors, same source as the 750 in the day-1 export, at a lower rate. It inflates `/` and every visit total; it does not touch the tools.
- **`/contact/` = 433 page views (12%)**, the third path. A contact page is not a landing page for a JS-tools site; this is scanner and monitor behaviour, as on day 1 (311).
- **Unknown/Others is 2.18k OS (59%) and 2.1k browser (56%).** Real browsers do not report that.
- **Crawlers and headless clients count as visits:** GoogleBot 115, BingBot 54, ChromeHeadless 74. The headless figure is inside the window before Rule 2 (`bot-traffic-audit.md`) took effect on 11-03, so it should drop next week.
- **United States 2.71k (73%)**, served from Ashburn 1.03k, Seattle 469, Columbus 335, Newark 214, Chicago 160, Portland 152, San Jose 124. Australia 155 equals the Sydney colo count exactly. Country and data-centre totals matching one-to-one is what bot egress looks like, not an audience.
- **`ads.devpenh.com` 369 page views** (host card). That is ad-frame traffic from before Adsterra was switched off on 11-05; confirm it reads zero next week.

Cross-check against the beacon: 165 page views and 93 visits in 24 hours on 11-05 (section above, which still counted the owner). Scaled over a week that is about 1.15k page views — so the human share of 3.72k is roughly 20–30%, and part of that is us until owner exclusion is complete.

Reading of the export: about 60–70% automated, with the remainder dominated by `/tools/*` spread (`json-formatter` 476, `json-to-dart` 80, `base64-encoder` 69, `flutter-color` 68, `jwt-decoder` 67) and `/about/` 91, `/tools/` 84, `/guides/` 81. The crawl counts (GoogleBot 115, BingBot 54) are the useful part: indexing is reaching the new guides.

Actions from this export:

1. Keep growth decisions on Search Console clicks and Web Analytics (beacon, bots excluded, owner excluded per section 2). Do not quote the 3.72k.
2. Clean future exports in the dashboard: Analytics → Web Traffic → add filters `User agent does not contain "compatible"`, `User agent does not contain "bot"`, and `Host is not ads.devpenh.com`; save the view. The "Top user agents" card proves that filter dimension is available on this zone. Bot-score filtering needs Bot Management (paid) and is not an option here.
3. Move uptime monitors off `/` onto a path that is not a page (for example `/robots.txt`), so the homepage count means landing pages. Keep the monitors running: blocking them would hide outages (`bot-traffic-audit.md` §5).
4. Re-read the same 7-day view after 2026-11-12. Expected after the WAF rules: `/contact/` and the `compatible` UA down sharply; `json-formatter` roughly flat.

### Google indexing requests: what is left (updated 2026-11-05)

The owner requested indexing (Search Console → URL Inspection → Request indexing) for every sitemap URL except the ones below. Bing has all 42 sitemap URLs.

Pending: none. On 2026-11-11 indexing was requested for `/guides/common-json-errors/`, `/guides/unix-timestamps-explained/` (both updated 2026-11-06) and `/guides/url-encoding-explained/` (updated 2026-11-11).

Done earlier: the owner requested `/guides/how-to-monitor-an-api-endpoint/` on 2026-11-06 (it had shown "Duplicate, Google chose different canonical than user", the mid-move state). `/guides/how-to-debug-api-responses/` was already indexed.

Optional, only with spare quota (hub pages Google also reaches from the homepage menu): `https://devpenh.com/tools/`, `https://devpenh.com/guides/`.

Not needed (no search demand; linked from every page's footer): `/about/`, `/contact/`, `/privacy/`, `/terms/`.

New pages published after 2026-11-05 must be added to the pending list.

### 2026-11-06 snapshot (owner asked for an early review)

- **Public health:** 42/42 sitemap URLs return 200; robots.txt has the Content-Signal line; `/llms.txt` 200; `tool.yornchanpenh.com/`, `tool.yornchanpenh.com/tools/json-formatter/` and `www.devpenh.com/` return 301 to the same path on devpenh.com.
- **Web Analytics** (beacon, bots excluded, last 24 hours, the first day with owner exclusion on): 17 visits. Countries: United States 3, Cambodia 3, South Korea 2, Romania 2, Canada 2, France 2, Singapore 1, India 1, United Kingdom 1. Referrers: direct 15, google.com 1, bing.com 1. Paths: `/` 10, `/tools/json-to-dart/` 2, `/guides/debug-401-unauthorized-jwt/` 2, `/about/` 2. Cambodia fell from 71 (5 Nov, owner counted) to 3, so the exclusion works.
- **Search Console, devpenh.com property, last 7 days:** 0 clicks, 0 impressions. Google reports with a delay, and results still show the old host.
- **Search Console, yornchanpenh.com property, last 7 days:** 26 clicks, 358 impressions, CTR 7.3%, average position 23.6. Clicks: `tool.yornchanpenh.com/about/` 12 (position 2.3), `tool.yornchanpenh.com/` 6, `yornchanpenh.com/` 3, `/tools/flutter-color/` 2, `/support/` 2. Most impressions without clicks: `/guides/flutter-json-type-errors/` 95 at 7.3 (its title was shortened on 2026-11-05, so the effect is not in this data yet), `/guides/common-json-errors/` 50 at 37.7, `/guides/unix-timestamps-explained/` 42 at 48.9, `/guides/flutter-datetime-json/` 39 at 8.7.

### 2026-11-09: "Duplicate, Google chose different canonical than user"

Search Console sent this reason for some pages on `devpenh.com`. Site-side checks found no broken canonical tags:

- All 42 sitemap URLs return 200 with a self-referencing canonical.
- `www.devpenh.com` and `http://` return 301 to the apex HTTPS URL.
- `tool.yornchanpenh.com` still returns 301 to the matching `devpenh.com` path, but Google still shows the old host in results. Consolidation after a domain move takes weeks.
- The only internal near-duplicate was `/tools/`: 88% of its 8-word shingles appeared on `/`, because the homepage rendered the full 12-card directory as well as Popular and Recently added. Removed that third section; the full directory now lives only on `/tools/`.

Two code changes shipped with this note:

1. `HomeToolDiscovery` no longer renders the full directory. The homepage keeps search/filter, Popular and Recently added.
2. `public/_redirects` changes the asset router's non-slash `307` to `301` for every index, tool and guide path, so Google sees one permanent URL shape.

Owner action: in Search Console → Pages → the affected rows, record the URL and Google-selected canonical. If the selected canonical is `tool.yornchanpenh.com` or a dev.to/Hashnode copy, keep the 301s and canonical links, request indexing for the `devpenh.com` URL, and recheck in 2–4 weeks. Do not change the self-canonical tags.

### 2026-11-11 first-week review

The scheduled cloud routine (`trig_01V6WYXYLeYZJtS35gwWKJvf`) ran at 09:00 but failed in 3 seconds: "Authentication failed while accessing the repository", because the cloud agent cannot read the private GitLab repository. The review was done in a local session instead.

- **Public health:** 45/45 sitemap URLs return 200; `/llms.txt` 200; old hosts and `www` return 301 to the same path on devpenh.com; homepage and JSON formatter canonicals point to themselves with no noindex. robots.txt now lists the content signal under `*` and under ten named AI crawlers (commit `73b02aa`, another session); all allow everything.
- **Search Console, devpenh.com property, last 7 days (data to about 9 Nov):** 10 clicks, 348 impressions, CTR 2.9%, average position 26.2. Google now reports devpenh.com URLs directly, so the move from tool.yornchanpenh.com is taking effect.
  - Pages: `/tools/` 6 clicks / 41 impressions / position 3.9; `/guides/flutter-json-type-errors/` 1 / 80 / 6.9 (first click; its title was shortened on 2026-11-05); `/guides/common-json-errors/` 1 / 59 / 32.6; `/tools/json-formatter/` 1 / 17 / 6.9; `/guides/` 1 / 10 / 2.7; `/guides/url-encoding-explained/` 0 / 32 / 53.0; `/guides/validate-json-schema-ajv/` 0 / 26 / 37.5; `/tools/json-to-json-schema/` 0 / 17 / 16.8; `/tools/regex-tester/` 0 / 15 / 10.2; `/guides/flutter-color-from-hex/` 0 / 14 / 7.6; `/guides/print-dart-map-as-json/` 0 / 7 / 6.4 (published 2026-11-05); `/guides/debug-401-unauthorized-jwt/` 0 / 7 / 13.4.
  - Queries: "type string is not a subtype of type map string dynamic" 8 impressions at 6.2; "url encoding" 3 at 56.3; "ajv npm" 3 at 78; "json compare" 3 at 78.3; "url parameter encoding" 2 at 22.5; "json parse unexpected token o" 2 at 92.5; "401 http" 1 at 5.0; "json parse error unexpected character" 1 at 6.0; "js deep compare objects" 1 at 7.0; "json.parse: unexpected character at line 2 column 1 of the json data" 1 at 10.0.
- **Web Analytics** (beacon, bots excluded, owner excluded since 2026-11-05, last 7 days): 102 visits. Countries: Cambodia 31, United States 26, Poland 10, France 7, Canada 5, Australia 4, United Kingdom 3, Germany 2, Netherlands 2, India 2 (18 in total). Referrers: direct 84, google.com 12, bing.com 6. Paths: `/` 63, `/tools/json-formatter/` 10, `/guides/debug-401-unauthorized-jwt/` 9, `/about/` 3, `/guides/flutter-json-type-errors/` 3. Desktop 82, mobile 20.
- **Cloudflare AI Crawl Control** (last 7 days): 1.51k AI-crawler requests (+379% on the previous period), 1.42k with HTTP 200, 46 unsuccessful. Allowed by company: Google 620, Apple 252, Microsoft 216 (was 123 on 6 Nov), Anthropic 124, OpenAI 107, Amazon 70, Baidu 47, Perplexity 20, Meta 5. Most crawled path: `/sitemap.xml` (82).
- **Bing Webmaster AI Performance** (Copilot and partners): **13 citations** (baseline 0 on 2026-11-06).

Next: check whether the shortened titles lift clicks for the type-errors guide (position ~7) and the JSON errors guide; review again around 2026-11-20 with two weeks of devpenh.com data.

### 2026-11-16 snapshot (owner saw devpenh.com listed when searching "devpenh")

Search Console, devpenh.com property, last 28 days (data runs 3 to 14 Nov, so a brand listing that appeared after 14 Nov is not in it yet):

- **Totals:** 14 clicks, 817 impressions, CTR 1.7%, average position 29.4 (11 Nov: 10 / 348 / 2.9% / 26.2). Overview: 77 indexed pages, 36 not indexed.
- **Pages:** `/tools/` 6 / 43 / position 4.7; `/guides/flutter-json-type-errors/` 2 / 134 / 7.4; `/guides/common-json-errors/` 1 / 128 / 33.8; `/guides/convert-local-time-to-utc/` 1 / 18 / 29.8; `/tools/json-formatter/` 1 / 17 / 6.9; `/guides/json-parse-object-object-not-valid-json/` 1 / 17 / 26.7 (published 11 Nov); `/guides/` 1 / 11 / 2.7; `/tools/svg-to-flutter/` 1 / 3 / 6.3; `/guides/url-encoding-explained/` 0 / 62 / 48.8; `/guides/jwt-expiration-exp-iat-nbf/` 0 / 56 / 56.1. 60 pages have impressions.
- **Queries (141 in total):** "type string is not a subtype of type map string dynamic" 13 impressions at 6.4; "json parse unexpected token o" 10 at 82.0; "url encode dash" 8 at 78.5; "prize wheel" 5 at 12.6 (the wheelbloom.devpenh.com subdomain, not this site); "json web signature decode" 5 at 53.0; "posix timestamp" 5 at 53.6; "json parse error unexpected character" 4 at 8.5; "string.prototype.matchall called with a non-global regexp argument" 4 at 9.5; "json to dart" 4 at 64.5; "compare json" 4 at 76.2. No listed query has a click; the clicks come from queries Google hides as rare, most likely brand searches given the Cambodia row.
- **Countries (83 in total):** Cambodia 8 clicks / 49 impressions / position 3.8; United States 1 / 232 / 44.3; United Kingdom 1 / 30; Russia 1 / 27; Ethiopia 1 / 19; France 1 / 14; Turkey 1 / 10; India 0 / 63; Brazil 0 / 62; Indonesia 0 / 29.

Reading: impressions more than doubled in five days and indexing covers most of the site. Clicks still come mostly from Cambodia at top positions (brand and navigational searches), while the rest of the world sees the site at positions 25 to 45, where almost nobody clicks. Exact-error guides sit on page 1 (positions 6 to 10); head terms ("json to dart", "compare json") sit at 64 to 78. This matches [the backlink gap](seo-content-plan.md): long-tail guides work, head terms need links.

## 4. Review around 2026-11-20

Planned with the owner on 2026-10-30. Export from Search Console (Performance, last 28 days) and Bing Webmaster Tools:

- **Queries and pages:** rewrite titles and descriptions for pages with impressions but few clicks.
- **Countries:** decide on a Khmer version. Only if Cambodia is a meaningful share of clicks or impressions, or Khmer-language queries appear, test one or two Khmer guides with `hreflang` links to the English pages. Otherwise stay English-only (the site's scope in CLAUDE.md).
- **Referrers** (Cloudflare Web Analytics): visits from dev.to and linkedin.com decide whether to keep writing dev.to articles.
