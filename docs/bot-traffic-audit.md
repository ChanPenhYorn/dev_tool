# Bot Traffic Audit — 2026-11-03

Pulled from the Cloudflare GraphQL API (`httpRequestsAdaptiveGroups`), filtered to
HTML responses per host. Read-only. This replaces the estimates in
`traffic-analysis.md` §3 with measured numbers.

## 1. Why the dashboards overstate traffic

Two separate problems inflate every number we look at:

1. **The apex is a soft 404.** `yornchanpenh.com` is served by the Cloudflare
   Pages project `yornchanpenh` (which also owns `www` and `test2`). Every
   unknown path returns the homepage HTML with **HTTP 200**, so scanner probes
   count as page views:

   | Path | Status | Body |
   |---|---|---|
   | `/` | 200 | homepage |
   | `/wp-admin/install.php` | 200 | homepage (same SHA-256) |
   | `/.git/config` | 200 | homepage (same SHA-256) |

   No `.git` leak and no WordPress install — the catch-all just echoes the
   homepage. `tool.yornchanpenh.com` is served by the Worker instead, which
   uses `not_found_handling: "404-page"` and therefore *does* return real 404s.

2. **Scanner and monitor traffic dominates.** 23% of page requests to the tool
   host are 404s, and 40% are verified bots.

## 2. Measured numbers

`tool.yornchanpenh.com` — 11 days (2026-10-23 → 2026-11-02):

| Stage | Total | Per day | Per week |
|---|---|---|---|
| Raw HTML page requests | 13,190 | 1,199 | 8,394 |
| After scanner-path filter | 11,300 | 1,027 | 7,191 |
| Plausible human (200 + real browser UA + known OS) | 4,210 | 383 | 2,679 |
| …of which from Cambodia | 3,180 | 289 | 2,023 |
| **Plausible human, non-KH** | **1,030** | **94** | **655** |

`yornchanpenh.com` (apex) — 13 days (2026-10-21 → 2026-11-02):

| Stage | Total | Per day | Per week |
|---|---|---|---|
| Raw HTML page requests | 12,430 | 956 | 6,693 |
| After scanner-path filter | 6,000 | 462 | 3,231 |
| Plausible human | 4,020 | 309 | 2,165 |
| **Real paths only** (see below) | **~1,270** | **98** | **~685** |

The apex "plausible human" figure is not trustworthy. Of the top 30 paths
matching that filter, only `/` (1,270) is a real page; the rest are probes:
`//blog/wp-includes/wlwmanifest.xml`, `/settings.php.bak`, `/media/system/js/core.js`,
`/.env`, `/.git/config`, `/admin/phpinfo.php`, `/panel/.env`.

## 3. Composition of tool-host traffic

| Signal | Value | Reading |
|---|---|---|
| Verified bots | 5,240 (39.7%) | tagged by Cloudflare |
| ↳ "Monitoring & Analytics" | 4,630 | uptime monitors hammering `/` |
| ↳ AI Crawler | 260 | |
| ↳ Search Engine Crawler | 220 | |
| HTTP 404 | 3,070 (23.3%) | path probing |
| Browser = "Unknown" | 5,620 (42.6%) | scripts without a browser UA |
| `Curl` / `ChromeHeadless` | 480 / 120 | explicit automation |
| Desktop : mobile | 12,450 : 730 | real consumer traffic is ~60% mobile |
| `/contact/` requests | 1,740 | only 150 look human → form-spam bot |
| KH share of "human" | 75.5% | our own testing / local burst |

Spike days (Oct 23: 1,200, Oct 28: 1,300) against a ~100–280 baseline are
consistent with our own working sessions, not organic growth.

## 4. Revenue implication

Genuine non-owner human page views: **~650–1,000 per week** across both hosts.
At an Adsterra popunder CPM of roughly $1–2, that is **~$1–3 per week**.

Adsterra's minimum payout is $5, so a payout lands every ~2–5 weeks. That is far
more reachable than AdSense's $100 threshold, but it is still not a revenue
line — it is coffee money until real traffic arrives.

The lever is not more ad units. It is the WAF rules below (so we can finally
measure real traffic) and one affiliate or sponsor slot on
`/tools/json-formatter/`, which is the only page with genuine intent.

## 5. WAF rules to apply

Free plan allows 5 custom rules and does not allow the regex `matches` operator
("not entitled … a Business plan or a WAF Advanced plan is required"), so these
use `contains`, `ends_with` and `lower()`.

**Correction 2026-11-05:** these rules were described as unable to match a real page on either site. That was wrong. The portfolio on `yornchanpenh.com` (a Flutter web app) loaded its own asset `/r1/assets/assets/env/.env` at startup; rule 1 (`/.env`) and rule 3 (ends with `.env`) returned 403 for it, and the app stayed on its loading screen for every visitor from 2026-11-03, including during the AdSense review of `yornchanpenh.com`. The file holds no secrets. Fixed in the portfolio repo (commit after `70df2b5`) by no longer loading it, verified on a local release build, and deployed on 2026-11-05 (`f78a75a`, Pages deployment `5d11c17f`); a first-visit load of `https://yornchanpenh.com/` then rendered in English with no console errors. Before adding a path rule, check the site's own build output for matching files.

**devpenh.com (2026-11-04):** the same three rules were added to the new `devpenh.com` zone as custom rules 1–3 (Block, Active) after the move; the zone had none, and the rule preview showed 380 matching requests (9.3% of traffic) in the previous 30 days. Checked in a browser: `/wp-admin/` and `/test.php` get the Cloudflare block page, `/tools/json-formatter/` loads normally. The rule 1 match count is the dashboard preview, not a measured block count.

**Status: applied 2026-11-03 via the dashboard.** Verified from outside:
`/.git/config`, `/.env`, `/index.php`, `/wp-login.php`, and the `python-requests`,
`Go-http-client`, `AhrefsBot` and empty user agents all return 403; normal pages
and a Googlebot user agent return 200.

**Rule 1 — Block exploit and scanner paths** (action: Block)

```
(http.request.uri.path contains "wp-admin") or (http.request.uri.path contains "wp-includes") or (http.request.uri.path contains "wp-content") or (http.request.uri.path contains "wp-login") or (http.request.uri.path contains "wp-config") or (http.request.uri.path contains "xmlrpc.php") or (http.request.uri.path contains "wlwmanifest.xml") or (http.request.uri.path contains "phpmyadmin") or (http.request.uri.path contains "phpinfo.php") or (http.request.uri.path contains "/admin.php") or (http.request.uri.path contains "install.php") or (http.request.uri.path contains "/.env") or (http.request.uri.path contains "/.git") or (http.request.uri.path contains "/.svn") or (http.request.uri.path contains "/.aws") or (http.request.uri.path contains ".DS_Store") or (http.request.uri.path contains "settings.php") or (http.request.uri.path contains "amplify.yml") or (http.request.uri.path contains "media/system/js")
```

**Rule 2 — Block empty and scanner user agents** (action: Block)

```
not (http.request.uri.path in {"/ads.txt" "/robots.txt"}) and ((http.user_agent eq "") or (lower(http.user_agent) contains "sqlmap") or (lower(http.user_agent) contains "nikto") or (lower(http.user_agent) contains "nmap") or (lower(http.user_agent) contains "masscan") or (lower(http.user_agent) contains "zgrab") or (lower(http.user_agent) contains "censys") or (lower(http.user_agent) contains "python-requests") or (lower(http.user_agent) contains "python-urllib") or (lower(http.user_agent) contains "go-http-client") or (lower(http.user_agent) contains "libwww") or (lower(http.user_agent) contains "scrapy") or (lower(http.user_agent) contains "semrush") or (lower(http.user_agent) contains "ahrefs") or (lower(http.user_agent) contains "mj12bot") or (lower(http.user_agent) contains "dotbot") or (lower(http.user_agent) contains "petalbot") or (lower(http.user_agent) contains "bytespider") or (lower(http.user_agent) contains "headlesschrome") or (lower(http.user_agent) contains "phantomjs"))
```

**2026-11-18:** `/ads.txt` and `/robots.txt` are exempt from rule 2, so they are never blocked for an empty or scanner user agent. Reason: AdSense showed ads.txt "Not found" (last checked 2026-11-13 09:50 GMT+7), and rule 2 had blocked four empty-user-agent requests for `/ads.txt` at 09:52 that day (from a Cloudflare WARP IP in Cambodia, not Google; no Google ASN 15169 blocks in 30 days). Applied in the dashboard and checked with curl: an empty user agent gets 200 for both files and 403 for `/tools/json-formatter/`.

**Rule 3 — Block script extensions on a static site** (action: Block)

```
(ends_with(http.request.uri.path, ".php")) or (ends_with(http.request.uri.path, ".asp")) or (ends_with(http.request.uri.path, ".aspx")) or (ends_with(http.request.uri.path, ".jsp")) or (ends_with(http.request.uri.path, ".cgi")) or (ends_with(http.request.uri.path, ".bak")) or (ends_with(http.request.uri.path, ".old")) or (ends_with(http.request.uri.path, ".sql")) or (ends_with(http.request.uri.path, ".env"))
```

Apply with `node scripts/cloudflare-waf.mjs --apply` (needs a token with
`Zone → WAF → Edit`), or paste the expressions into
Dashboard → Security → WAF → Custom rules.

Deliberately **not** blocked: the 4,630 "Monitoring & Analytics" requests. Those
are uptime monitors; if they are ours, blocking them means we stop noticing
outages. They only pollute the stats, not the ad revenue.

## 6. The structural fix

Rules 1–3 stop the probes, but the apex will keep returning 200 for anything
that slips through. Fix it at the source: make the `yornchanpenh` Pages project
emit a `404.html`. Pages serves that file with a 404 status automatically, and
unknown paths stop counting as page views. The tool host already does this
correctly via `not_found_handling: "404-page"`.

## 7. Re-measure

After the rules are live, wait 7 days and compare:

```
raw HTML page requests   expect ~-25%
HTTP 404 share           expect < 5%
```

If the 404 share does not fall, the rules did not deploy — check the ruleset
order and that the phase is `http_request_firewall_custom`.
