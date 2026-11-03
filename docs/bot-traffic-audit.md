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

Free plan allows 5 custom rules. These three are safe — none of them can match a
real page on either site.

**Rule 1 — Block exploit and scanner paths** (action: Block)

```
(http.request.uri.path matches ".*(wp-admin|wp-includes|wp-content|wp-login|xmlrpc\.php|wp-config|wlwmanifest\.xml|phpmyadmin|phpinfo\.php|/admin\.php|install\.php|/\.env|/\.git|/\.svn|/\.aws|\.DS_Store|settings\.php|amplify\.yml|media/system/js).*")
```

**Rule 2 — Block empty and scanner user agents** (action: Block)

```
(http.user_agent eq "" or http.user_agent matches "(?i).*(sqlmap|nikto|nmap|masscan|zgrab|censys|python-requests|python-urllib|go-http-client|libwww|scrapy|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|headlesschrome|phantomjs).*")
```

**Rule 3 — Block script extensions on a static site** (action: Block)

```
(http.request.uri.path matches ".*\.(php|asp|aspx|jsp|cgi|bak|old|sql|env)$")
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
