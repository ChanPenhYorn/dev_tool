# Traffic, Analytics, Bot Protection and SEO — 2026-12-07

Audit and changes made on 2026-12-07. Each number below says where it came from. Numbers marked **(measured)** were read from an API or dashboard that day. Nothing here is an estimate unless it says so.

## 1. Root cause of the inflated traffic numbers

The Cloudflare zone dashboard counts **every request at the edge**, including uptime monitors and crawlers. Its "page views" are not human visits.

Cloudflare GraphQL (`httpRequestsAdaptiveGroups`, zone `devpenh.com`, `requestSource: eyeball`, the 24 hours before 2026-12-07 07:13 UTC) **(measured)**:

| Host `devpenh.com`, by Cloudflare verified-bot category | Requests |
| --- | ---: |
| Monitoring & Analytics (all UptimeRobot) | 858 |
| No verified-bot category | 680 |
| AI Crawler | 225 |
| Search Engine Crawler | 77 |
| Search Engine Optimization | 44 |
| Page Preview | 22 |
| AI Assistant, Advertising & Marketing | 4 |

So 1,230 of 1,910 requests (64%) came from bots that Cloudflare itself verified. The "no category" 680 is **not** a human count. It includes unverified crawlers with ordinary-looking user agents (see section 2) and Next.js `__next._tree.txt` prefetch files, which are not pages.

Two independent human-side measurements agree that real traffic is small:

- **Search Console, last 28 days (to 2026-12-05) (measured):** 10 clicks, 1.3K impressions, CTR 0.8%, average position 30.7. The domain property also covers `wheelbloom.devpenh.com` and `reviewivy.devpenh.com`; the top pages by clicks are all on `devpenh.com`.
- **Cloudflare Web Analytics** (the beacon the site loads itself, bots excluded, owner browsers excluded) is the existing human page-view count. Earlier readings are in `traffic-analysis.md`. It was not re-read for this report.

The "~1,060 US page views" in the zone dashboard are mostly UptimeRobot (US-hosted) and Google's US crawlers.

## 2. Bot and monitoring traffic found

Top user agents on `devpenh.com`, same 24 hours **(measured)**:

| Requests | User agent | Verdict |
| ---: | --- | --- |
| 858 | `UptimeRobot/2.0` | Owner's own monitors. Three of them: `HEAD /` (292), `GET /tools/json-formatter/` keyword check (284), `HEAD /contact/` (282). 3 × 288 checks a day = 5-minute interval. |
| 222 | `GoogleOther` | Google's non-Search crawler (research and product crawls). Cloudflare files it under "AI Crawler". Fetches mostly `__next._tree.txt` files. Not blocked: it is Google, low volume, and blocking it does not change Search. |
| 200 | Chrome 114 on macOS | **Unverified crawler.** Chrome 114 is from 2023. The requests come from Switzerland and walk `/guides/`, `/tools/`, `/about/` and their `__next._tree.txt` files, plus 25 `manifest.webmanifest` fetches from the Netherlands. Pattern of a scripted crawler, not a person. Volume is low and it gets static files, so it is **not blocked**. Watch it (section 13). |
| 31 | `DataForSeoBot/1.0` | Verified SEO-data crawler (category "Search Engine Optimization"). Obeys robots.txt. Not blocked yet (see section 9). |
| 28 | `Nx-zDHub` | Unknown agent. Not blocked on one day of data. |
| 22 | `HeadlessChrome/154` | Headless automation, likely link previews or audits. Already blocked by custom rule 2 where its user agent contains `headlesschrome`. |
| 19 | `KeenableBot` | AI search crawler. |
| 13 | `Barkrowler` | SEO crawler (babbar.tech). |
| 12 + 8 | `Googlebot` desktop + smartphone | Verified search crawler. Allowed. |
| 9 | `bingbot` | Verified search crawler. Allowed. |
| 9 | `DuckDuckBot` | Allowed. |

Response codes on `devpenh.com` **(measured)**: 200: 1,697 · 301: 104 · 403: 62 (custom WAF rules) · 304: 27 · 404: 15.

## 3. Repository changes

Commits `Add /api/health for uptime monitors and opt-in GA4 events` and the follow-up that trims the bundle.

| Change | Files |
| --- | --- |
| `/api/health` static JSON `{"status":"ok"}` | `public/api/health` |
| Headers for it: `Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow` | `public/_headers` |
| Service worker never caches `/api/*` | `public/sw.js` |
| GA4 loader with consent mode, host check and owner opt-out | `src/lib/ga.ts`, `src/components/Analytics.tsx` |
| Event allowlist: only registry slugs, categories, booleans and bounded integers can be sent | `src/lib/analytics.ts`, `src/lib/analyticsSlugs.ts` |
| `tool_open`, `tool_used`, `tool_error` per tool page | `src/components/ToolTracker.tsx`, `src/components/ToolPage.tsx` |
| `copy_result` and `tool_completed` from the shared copy button | `src/components/ui.tsx` |
| `search_tools` (query length and category only) | `src/components/ToolFilters.tsx` |
| `guide_read` when the reader reaches the end of a guide | `src/components/GuideReadTracker.tsx`, `src/components/GuideLayout.tsx` |
| CSP gains Google Analytics hosts only when GA4 is on | `src/app/layout.tsx` |
| `/privacy/` describes GA4 only when GA4 is on | `src/app/privacy/page.tsx` |
| Tests | `src/lib/analytics.test.ts`, `src/lib/ga.test.ts`, `src/lib/health.test.ts` |

Why `/api/health` is a static file and not a route: the site is a static export on Workers static assets with no Worker script (`wrangler.jsonc`). A static file costs nothing, is served from Cloudflare's edge, loads no HTML, no ads and no analytics, and exposes nothing. It proves that the deployment is serving files, which is what all three current monitors check. Cloudflare's docs confirm `_headers` can override default headers and set `X-Robots-Tag` (developers.cloudflare.com/workers/static-assets/headers/, read 2026-12-07); the Content-Type override was then checked on the live site.

**Not built:**

- **Traffic-quality admin dashboard (spec section 7).** There is no server runtime to hold API credentials, and adding a Worker plus authentication only for this would be new infrastructure. Cloudflare Security Analytics, Cloudflare Web Analytics, GA4 and Search Console already show each metric. Reconsider if a Worker is ever added for another reason.
- **`download_result` and `share_tool` events.** No tool has a download or share button today. The event names are allowed so they can be wired when such buttons exist.
- **`duration_ms`.** Tools compute synchronously in `useMemo`; timings would be noise. The parameter is allowed for later.

## 4. Cloudflare configuration

Read in the dashboard on 2026-12-07 **(measured)**. Plan: Free.

| Setting | State | Decision |
| --- | --- | --- |
| HTTP DDoS protection, Cloudflare managed ruleset | Always active | Keep. |
| Bot Fight Mode | **Off** | Keep off. On the Free plan it cannot be bypassed by a skip rule, so it can challenge UptimeRobot and unverified-but-legitimate tools, and it challenges requests to static JS. Real visitors are not the problem; monitors are. |
| Browser Integrity Check | On | Keep. |
| AI Labyrinth | Off | Keep off. It injects hidden links into pages; not worth the risk to AdSense review. |
| Email Address Obfuscation | On | Keep. |
| Hotlink protection | Off | Keep off; images are tiny and OG images must load on other sites. |
| Replace insecure JS libraries | On | Keep. |
| Custom WAF rules | 3 of 5 used | Unchanged: block scanner paths (31 events in the listed window), block empty/scanner user agents, block script extensions. Expressions in `bot-traffic-audit.md` §5. |
| Web Analytics | Manual JS snippet (beacon token in `npm run deploy`), owner exclusion on `/exclude/` | Keep. Bots are excluded in the Web Analytics view. |

**No Cloudflare setting was changed in this pass.** The evidence does not justify new blocks: apart from UptimeRobot, unverified automation is under 15% of requests and receives static files only. Under Attack Mode, country blocks and global challenges were not considered.

## 5. UptimeRobot

**Applied 2026-12-07** after the owner signed in (Free plan, 3 of 50 monitors):

| Monitor (ID) | Before | After |
| --- | --- | --- |
| "devpenh.com" (804453605) | HTTP `https://devpenh.com/`, 5 min | HTTP `https://devpenh.com/api/health`, 5 min. Monitor type can't be changed in the editor, so it stays an HTTP status check (up on 2xx/3xx) rather than a keyword check; a static 200 is what it needs to prove. |
| "Keyword on devpenh.com/tools/json-formatter/" (804453644) | Keyword, alert when "JSON Formatter" is absent, 5 min | Same, **every 1 hour** |
| "devpenh.com/contact" (804453607) | HTTP `https://devpenh.com/contact/`, 5 min | **Paused** (not deleted, so its history stays; delete it in the dashboard if no longer wanted) |

None of the three monitors is attached to a status page. Email alerts to the owner are unchanged.

Original recommendation, for reference:

| Monitor | Now | Change to |
| --- | --- | --- |
| 1 | HTTP `HEAD https://devpenh.com/` | **Keyword** monitor on `https://devpenh.com/api/health`, keyword `"status":"ok"`, alert when keyword **not** found. 5 min. |
| 2 | Keyword `GET /tools/json-formatter/` | Keep as the "a real page renders" check, but raise the interval to 60 min. It catches a broken build that still serves files. |
| 3 | HTTP `HEAD https://devpenh.com/contact/` | **Delete.** It checks the same deployment as monitor 1. |

Effect, by arithmetic: 864 monitor requests a day become 288 + 24 = 312, and only 24 of them load an HTML page. The monitor requests still appear in Cloudflare's zone analytics (they are still requests); the change separates them from content pages and cuts HTML page loads by about 97%. Keep the public status page pointing at the new monitor.

`ads.devpenh.com`, `wheelbloom.devpenh.com` and `reviewivy.devpenh.com` are separate deployments; no monitor was seen hitting them in the 24-hour sample. Add one only if they need uptime alerts.

## 6. Analytics status

| Tool | Purpose | Status |
| --- | --- | --- |
| Cloudflare zone analytics / Security Analytics | Requests, bandwidth, security events, bots | Working. Not a visitor count. |
| Cloudflare Web Analytics | Human page views, referrers, countries, Core Web Vitals | Working, bots excluded, owner excluded. |
| Google Analytics 4 | Users, sessions, returning users, tool events | **On since 2026-12-07.** Owner approved creating property "DevPenh" (ID `567602920`, account `282029928` "Default Account for Firebase", time zone Cambodia) with web stream "devpenh.com web" (stream ID `16494543641`, measurement ID `G-8EKFK7GN4F`, enhanced measurement on). The setup form pre-filled the name "Chanpenh"; it was renamed to "DevPenh". The ID is public and is the default in `npm run deploy`. |
| Search Console | Organic clicks and impressions | Working. Domain property verified, `https://devpenh.com/sitemap.xml` read 2026-12-07, 45 URLs, status Success. |

GA4 design:

- Runs only when the build has `NEXT_PUBLIC_GA4_ID`, only on `devpenh.com` (never localhost or previews), and never in a browser opted out on `/exclude/`.
- Consent mode: analytics storage **denied by default** in the EEA, UK and Switzerland (cookieless pings only), granted elsewhere; all ad storage and personalization denied everywhere. Google signals and ad personalization signals off. When AdSense's certified consent message goes live it updates consent mode.
- Page views: one from `config`, then GA4's enhanced measurement (history changes) for client-side navigation. The code never sends `page_view` itself, so pages are not double counted (`ga.test.ts` checks this).
- Every event passes `sanitizeEvent()`. Parameters other than `tool_slug`, `tool_category`, `guide_slug`, `success`, `duration_ms`, `query_length` and `result_count` are dropped; slugs must be in `analyticsSlugs.ts`; numbers are clamped. Tests send JSON with a password and a JWT through it and check that nothing leaks.
- Internal traffic: the `/exclude/` opt-out stops GA4 in the owner's browsers. GA4's IP-based internal-traffic filter is optional on top.
- `/api/health` is a static file, so it can never run analytics or ads.

## 7. SEO

Checked live 2026-12-07: `robots.txt`, `sitemap.xml` (45 URLs) and `ads.txt` return 200; a Googlebot user agent gets 200 on tool pages; canonical, Open Graph, breadcrumbs and JSON-LD were already in place per tool and guide (`ToolPage`, `GuideLayout`, `metadata.ts`). Nothing in this pass changed SEO markup.

Search Console evidence, last 28 days **(measured)**:

| Page | Clicks | Impressions | Position |
| --- | ---: | ---: | ---: |
| `/guides/common-json-errors/` | 2 | 245 | 24.6 |
| `/guides/flutter-json-type-errors/` | 2 | 174 | 8.1 |
| `/guides/validate-json-schema-ajv/` | 1 | 110 | 29.9 |
| `/guides/convert-local-time-to-utc/` | 1 | 47 | 39.1 |
| `/guides/json-parse-object-object-not-valid-json/` | 1 | 28 | 26.8 |
| `/` | 1 | 16 | 9.6 |
| `/guides/jwt-expiration-exp-iat-nbf/` | 0 | 71 | 50.0 |
| `/guides/url-encoding-explained/` | 0 | 70 | 49.2 |

The JSON Formatter, Base64 and Timestamp tool pages do not appear in the top 10 by clicks or impressions. Organic interest today is in exact-error guides, not broad tool keywords. Page indexing for the whole domain property (includes the two subdomains): 54 indexed, 39 "Crawled – currently not indexed", 8 "Discovered – currently not indexed", 11 noindex, 5 redirects, 2 not found.

## 8. AdSense protection

- Ads remain off (`NEXT_PUBLIC_ADSENSE_ENABLED=false`, Adsterra paused) while account `pub-2113285548164234` is in review. Not changed.
- No ads on `/api/health` (static JSON), `/exclude/`, privacy, terms or contact. AdSense placements are limited to the homepage, guide index and guides (`src/lib/ads.ts`); never inside tool input or output.
- Owner browsers opted out on `/exclude/` load no ads and no analytics, so no self-impressions or accidental self-clicks.
- `ads.txt` returns 200 and is exempt from the empty-user-agent WAF rule.
- No traffic generation, auto-refresh or click prompts exist in the code.
- Before turning AdSense on: the certified consent message (also needed for GA4 consent in the EEA), then the slot env vars. Unchanged from `ads-growth-tasks.md`.

## 9. Security

- Existing headers on every response: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `X-Frame-Options: DENY`, plus the CSP meta tag.
- `/api/health` adds `no-store` and `noindex`, and reveals no version, host or environment.
- Candidate WAF additions, **not applied** because one day of data is not enough evidence. If DataForSeoBot and Barkrowler are still over ~1% of requests after 7 days, append to custom rule 2: `or (lower(http.user_agent) contains "dataforseobot") or (lower(http.user_agent) contains "barkrowler")`. Rule 2 already blocks Semrush and Ahrefs, so this would be consistent. Alternatively disallow them in robots.txt, which both honor.

## 10. Performance

Gzipped size of the JS files each page's HTML loads, built locally with `NEXT_PUBLIC_SITE_URL=https://devpenh.com` before and after **(measured)**:

| Page | Before | After | Change |
| --- | ---: | ---: | ---: |
| `/` | 184,958 B | 186,390 B | +1,432 B (+0.8%) |
| `/tools/json-formatter/` | 194,567 B | 196,297 B | +1,730 B (+0.9%) |
| `/guides/common-json-errors/` | 183,347 B | 184,849 B | +1,502 B (+0.8%) |

A first version imported the tool and guide registries into the client and cost about 6 KB per page; `analyticsSlugs.ts` removed that. With GA4 off, no extra network request is made. With GA4 on, `gtag.js` loads `async` after hydration.

## 11. Tests

- `npm run check` (Prettier, ESLint, typecheck, Vitest, production build): **passed** before the first deploy (36 test files, 474 tests) and again after the bundle fix (36 files, 475 tests).
- New tests: event allowlist (unknown events, free text, passwords and tokens dropped, numbers clamped), GA4 loader (one script, consent defaults first, no manual `page_view`, opt-out loads nothing), registry sync, `/api/health` body and headers.
- Live checks with curl after deploy: `/api/health` 200, `content-type: application/json; charset=utf-8`, `cache-control: no-store`, `x-robots-tag: noindex, nofollow`, body `{"status":"ok"}`; HEAD 200; UptimeRobot user agent 200; `/`, a tool, a guide, `/privacy/`, `robots.txt`, `sitemap.xml`, `ads.txt` 200; Googlebot user agent 200.
- GA4 end-to-end check in a real browser: see section 12.

## 12. Deployment

Deployed with `npm run deploy` on 2026-12-07 and pushed to `origin/main` after each step: `/api/health` and dormant GA4 code (Worker version `5a77f0a9`), bundle trim (`bc9e7b2c`), GA4 on with `G-8EKFK7GN4F` (`74d33141`).

GA4 end-to-end check on the live site, same day, in Chrome:

- With the `/exclude/` opt-out set: `gtag` undefined, no Google requests. Opt-out works.
- With the opt-out removed for the test (then restored): `gtag.js?id=G-8EKFK7GN4F` loaded, no CSP violations, two `/g/collect` requests. Typing `{"password":"hunter2SECRET", bad` into the JSON formatter produced `tool_open`, `tool_used` and `tool_error` with only `tool_slug`, `tool_category` and `success`; no request URL or `dataLayer` entry contained the typed text.
- GA4 Realtime for property DevPenh: 1 active user (this test), events `first_visit`, `session_start`, `page_view` ×1, `tool_open`, `tool_used`, `tool_error`. One page load gave one `page_view`, so pages are not double counted. This test visit is the only owner visit in the property.

## 13. Remaining blockers and manual actions

1. **UptimeRobot** — done 2026-12-07 (section 5). Optionally delete the paused `/contact/` monitor.
2. **GA4 settings left for the owner** (optional): Admin → Data retention → 14 months; Admin → Data streams → devpenh.com web → Configure tag settings → Define internal traffic, then Data filters → activate "Internal traffic"; Admin → Custom definitions → event-scoped dimensions `tool_slug`, `tool_category`, `guide_slug` so the event parameters appear in reports.
3. **Consent message** — needed for AdSense anyway; once live it also grants GA4 storage for consenting EEA/UK/CH visitors.
4. **Watch for 7 days** — Chrome 114 crawler, DataForSeoBot, Barkrowler, `Nx-zDHub`; apply section 9 only if they persist.

## 14. Monthly cost

$0. Cloudflare Free, Workers static assets (static requests are free), UptimeRobot Free, GA4 and Search Console free. No dependency added.

## 15. Rollback

- Code: `git revert` the two commits from 2026-12-07, then `npm run check && npm run deploy`. Or roll back the Worker in Cloudflare → Workers & Pages → `yornchanpenh-tools` → Deployments → previous version.
- GA4 only: deploy without `NEXT_PUBLIC_GA4_ID`; CSP and privacy text revert automatically.
- UptimeRobot: edit monitor 804453605 back to `https://devpenh.com/`, set the json-formatter keyword monitor back to 5 minutes, and resume the `/contact/` monitor.
- Cloudflare: nothing changed.

## 16. Next steps for organic growth

Ranked by evidence from section 7 and `seo-backlink-gap.md`:

1. **Backlinks and listings** are the main gap (5 external links as of 2026-11-11). Making the repo public (pending owner decision) unlocks awesome-lists and open-source directories.
2. **Improve the guides that already get impressions but sit at position 25–50**: `common-json-errors` (245 impressions, pos 24.6), `validate-json-schema-ajv`, `jwt-expiration-exp-iat-nbf`, `url-encoding-explained`. Better titles for their actual queries, a direct answer near the top, and links to the matching tool.
3. **More exact-error guides** where the site already ranks (Flutter JSON type errors at position 8.1): one carefully tested guide at a time, not batches.
4. Re-read Search Console in 28 days and compare clicks per page against this table. Use GA4 `tool_used` and `copy_result` (if enabled) to see which tools people actually use, rather than Cloudflare request counts.
