# Growth Audit

Date: 2026-10-23. Scope: the live site at https://tool.yornchanpenh.com and this repository at commit `866d97a`, plus the fixes described below. Labels: **[verified]** means checked in this audit, with the evidence given. **[unconfirmed]** means not checked or not checkable. No search volumes, keyword difficulty, CPC, RPM or traffic figures appear here, because no free source used in this audit provides them reliably.

## 1. Summary

- **The site works.**
  - All five tools work and the build is healthy.
  - Privacy claims match the code: tools make no network calls and no tool input goes to logs or storage.
  - The ad frame cannot read tool input.
- **11 verified defects were fixed** (section 3). None was severe. The worst were:
  - silent data loss in "Sort keys" for a `__proto__` key;
  - truncated values when repairing single-quoted JSON;
  - screen readers announcing JWT and timestamp results again every second.
- **The biggest growth blockers are operational, not code:**
  - The site has almost no usable page-level analytics. The Cloudflare beacon is blocked on content pages by the site's own CSP (section 4.2).
  - HTTP requests are not redirected to HTTPS.
  - Whether Adsterra ads actually fill in the sandboxed frame is still unconfirmed.
  - There are only 6 guides.
- **The $300–$500/month target is far from current reality.** The existing model in `monetization-plan.md` shows that display ads alone would need on the order of 100k+ monthly page views under its placeholder assumptions. The realistic path:
  - grow long-tail traffic with Flutter/Dart and API-debugging content, where competitors are weak;
  - add one or two recurring-commission affiliates (uptime monitoring) inside genuinely useful guides.

## 2. Checks run

| Check | Result |
|---|---|
| `npm run format:check`, `lint`, `typecheck` | Pass, before and after the fixes |
| `npm test` | 100 passed before the fixes, **110 passed** after (10 regression tests added) |
| `npm run build` with the production URL and ads on | Pass. 23 static routes. |
| `npm run check` after the fixes | Pass (exit 0) |
| Timestamp tests under `TZ=America/New_York` and `TZ=Pacific/Kiritimati` | Pass |
| `npm audit --omit=dev` | 0 vulnerabilities |
| Live headers, robots, sitemap and redirects (curl) | See section 4 |
| Live page in Chrome: CSP, ad frame, third-party requests | See section 4.2 |
| Mobile layout at 375 px | **Not re-verified.** The browser window could not be resized in this session. The 2026-10-23 testing report covers it. |
| Real devices, Safari/Firefox, screen reader, Lighthouse/CWV | **Not performed** |

## 3. Defects fixed in this audit

Each fix was first reproduced by a probe script and now has a regression test.

| # | Area | Defect | Fix |
|---|---|---|---|
| 1 | `json.ts` `sortKeysDeep` | "Sort keys A–Z" silently dropped a `"__proto__"` key: assigning it set the prototype instead of creating the key. | Define keys with `Object.defineProperty` |
| 2 | `jsonRepair.ts` `splitSegments` | `{'a': 'x}', 'b': 1}` was repaired to `{"a":"x"}` and the rest was discarded. Single-quoted strings were not skipped. | Skip single-quoted strings that start a value. Apostrophes inside Dart values such as `O'Brien` are still treated as text. |
| 3 | `timestamp.ts` | `1.005` seconds became 1004 ms because of floating-point error. | Scale the digits, not the float |
| 4 | `timestamp.ts` | ISO years 0000–0099 were moved to 1900–1999 (a `Date.UTC` quirk). | Use `setUTCFullYear` / `setFullYear` |
| 5 | `timestamp.ts` | Offsets such as `+99:99` were accepted. | Reject offset hours > 23 and minutes > 59 |
| 6 | `timestamp.ts` `toLocalIso` | The year was not zero-padded (`50-01-01…`). | Use 4-digit or signed 6-digit years, matching `toISOString` |
| 7 | `url.ts` | Form mode replaced lone surrogates with U+FFFD silently, while the other modes report an error. | Same error in all modes |
| 8 | `jsonDiff.ts` | `-0` and `0` were reported as "changed", although both are displayed as `0`. | Compare with `===` |
| 9 | `jwt.ts` | `"alg":"NONE"` produced both the unsigned-token warning and an "empty signature" warning, which contradict each other. | Use the same case-insensitive check for both |
| 10 | JSON formatter docs | The Unicode example said `é` is output as `é`. The `é` escape had been lost. | Show `é` |
| 11 | Accessibility | The JWT time summary and the timestamp result table sat inside `aria-live` regions and re-rendered every second, so screen readers re-announced them. | Moved them out of the live regions. Status and errors are still announced. |

SEO improvement made: guide `TechArticle` JSON-LD now includes `datePublished`, `author` (organization) and URLs for the publisher and author. A new `published` field was added to `GUIDES` in `src/lib/site.ts`.

**Reported but not fixed. Suspected; needs a screen-reader test:**
- `Alert` (`role="alert"`/`status`) is nested inside `aria-live` containers, which may cause double announcements.
- The seven Copy buttons in the timestamp table all have the same accessible name.
- The diff tool does not warn when integers above 2^53 make two different values compare equal.
- `findUnsafeIntegers` misses forms like `12345678901234567890.0`.

## 4. Technical SEO and operations

### 4.1 Verified OK

- `robots.txt` allows everything and points to `https://tool.yornchanpenh.com/sitemap.xml`.
- The sitemap lists all 18 indexable URLs with absolute HTTPS URLs.
- Every indexable page has:
  - a self-referencing canonical URL;
  - a unique title and description;
  - exactly one `<h1>`.
- Structured data:
  - tool pages have `BreadcrumbList`;
  - guides have `BreadcrumbList` and `TechArticle`;
  - the homepage has `WebSite`.
- `/ads/frame/` sends `X-Robots-Tag: noindex` and `X-Frame-Options: SAMEORIGIN`. All other pages send `DENY`, `nosniff`, a referrer policy, a permissions policy and COOP.
- Weight: about 176–185 KB of gzipped JS per page (mostly the React/Next runtime) and 8–10 KB of gzipped HTML.

### 4.2 Issues found (not fixed in code; they need owner action or a decision)

| Priority | Issue | Evidence | Recommended action |
|---|---|---|---|
| **P0** | **HTTP is not redirected to HTTPS** | `curl -sI http://tool.yornchanpenh.com/` returns `HTTP/1.1 200 OK` with no `Location` header | Cloudflare dashboard → SSL/TLS → Edge Certificates → enable **Always Use HTTPS**. Owner action; it is an account setting. After that, consider an HSTS header (without `includeSubDomains` unless every subdomain serves HTTPS). |
| **P0** | **Page-level analytics are effectively missing** | In Chrome, Cloudflare injects the `static.cloudflareinsights.com` beacon. The CSP `<meta>` blocks it: the resource entry shows status 0 and 0 bytes, and `__cfBeacon` is undefined. The beacon can run only inside `/ads/frame/`, so Web Analytics sees the frame URL, not the real page. `privacy/page.tsx` describes this correctly. | Decide one of these: **(a)** Allow the beacon by adding `https://static.cloudflareinsights.com` to `script-src` and `https://cloudflareinsights.com` to `connect-src`, then update `/privacy/`. The beacon gets page URL, referrer and timing, never tool input. **(b)** Keep it blocked and rely on Search Console only. Without (a), there are no page views per page, which section 7's success criteria need. Recommendation: **(a)**. |
| **P1** | **Ad fill is unconfirmed** | On the live JSON formatter page the leaderboard iframe exists but had `display:none` in the test browser. A content blocker in that profile is the likely cause [unconfirmed]. No request to the Adsterra host was observed from the parent page; the frame was hidden. | Check in a clean profile with no extensions. Check impressions in the Adsterra dashboard. If they stay at zero, follow the "Open questions" in `ad-monetization.md` §6. |
| P1 | No consent tool (CMP) for EEA/UK/CH visitors while ads are live | `ad-monetization.md` §6 lists it as a known gap | Required before AdSense. Google's own CMP is free inside AdSense. Adsterra's requirements are [unconfirmed]. |
| P2 | `/ads.txt` returns 404 | curl | Add it only with lines the ad network supplies. Whether Adsterra provides an ads.txt line is [unconfirmed]; check the dashboard. Needed for AdSense later. |
| P2 | ~~No `og:image` on any page~~ Fixed 2026-10-28: every page uses `/og.png` (generated at build by `src/app/og.png/route.tsx`) with `summary_large_image` | Built HTML has no `og:image` and `twitter:card` is `summary` | Add one static 1200×630 PNG per site (or per tool) through `openGraph.images` in `pageMetadata`. This helps shares on Reddit, X and Slack. |
| P2 | No named author or "About the author" | No author name on `/about/` or in the guides | E-E-A-T signal for guides. Owner decision, since it is personal information. Adding a real name and experience to `/about/` and the guide bylines is recommended. |
| P3 | Trailing-slash redirects are 307, not 301/308 | `curl` on `/tools/json-formatter` gives a 307 | This is Cloudflare `auto-trailing-slash` behaviour. Internal links already use the slash form, so impact is low. |
| P3 | Four titles exceed about 60 characters | Lengths 67, 72, 73 and 73, including the "\| DevPenh" suffix | Google may rewrite or truncate them. Shorten after Search Console shows which queries the pages get. |
| P3 | ~~No contact address~~ Fixed 2026-10-28: `contact@yornchanpenh.com` (Cloudflare Email Routing to the owner's inbox), set in `npm run deploy` | `/contact/` is a placeholder (`known-limitations.md`) | Set `NEXT_PUBLIC_CONTACT_EMAIL`. AdSense reviewers and affiliate programs look for a working contact. |

**Search Console baseline, read 2026-10-28 from the Overview page:** 21 indexed pages, 11 not indexed, 18 total web search clicks in the chart range (about 2026-10-19 to 2026-10-28). Indexing was requested that day for `/guides/how-to-monitor-an-api-endpoint/` (new), `/tools/json-to-dart/` and `/tools/json-diff/` (changed); `/guides/flutter-json-type-errors/` was already indexed. Earlier note: **Indexing status was [unconfirmed].** This audit had no Search Console access. Owner action: Search Console → Pages and Performance. Record indexed count, impressions and queries as the baseline for section 7.

## 5. Keyword and competitor research

Method:
- Google autocomplete, from the public `suggestqueries.google.com` endpoint, quoted verbatim;
- WebSearch result composition (not Google, US-only);
- competitor HTML inspection;
- GitHub repository stats.

Google Trends returned HTTP 400. All observations were made on 2026-10-23. Earlier research is in `keyword-opportunities.md` and `competitor-analysis.md`.

| Opportunity | Observed demand signal | Observed competition |
|---|---|---|
| JSON → Dart models | Autocomplete for "json to dart" returns "converter", "model", "null safety", "quicktype", "online", "freezed". "flutter json" returns "flutter json to model". | javiercbk/json_to_dart: 1,335 stars, last push 2024-04-16. Its README lists `List<Null>` output, keyword syntax errors and no nested arrays. itsallwidgets.com still loads retired Universal Analytics. The "freezed online" search returned only CLI packages and IDE plugins. quicktype is strong but general. |
| Flutter JSON type errors | "type '_map<string, dynamic>' is not a subtype" has 10 autocomplete variants; "flutter formatexception" also appears. | The search returned mostly non-English forums, a 2018 Google Groups thread and Medium posts. No authoritative English page. |
| JSON compare ignoring order | Autocomplete: "json compare ignore order", "…ignore array order", "…ignore fields", "json diff ignore array order", "compare json responses". | Small new entrants. jsondiff.com documents no such option. DevPenh's diff compares arrays by index. |
| API monitoring | "api monitoring tools", "…free", "…open-source" | Vendor blogs only (UptimeRobot, LoadFocus, Gravitee, notifier.so). No neutral comparison was found. |

Rejected for now (the regex tester was later built anyway at the owner's request, 2026-10-23; see regex-tester.md): regex, cron, cURL converter, JSONPath/jq, YAML, UUID, hash, HTTP status codes. Each has a dominant incumbent or a commodity results page. Base64/Base64URL has clear demand but a crowded results page; it is a cheap later add-on next to the JWT decoder.

## 6. Next three things to build

They are ranked by demand evidence, competitive gap, effort and monetization fit. All three are client-side only and need no new paid dependency.

1. **JSON → Dart model generator** (`/tools/json-to-dart/`). Effort **M**. Built 2026-10-23 with plain and `json_serializable` output; `freezed` output added 2026-10-28 (checked with freezed 4.0.3, json_serializable 6.15.2, build_runner 2.17.1: `dart analyze` clean with `invalid_annotation_target: ignore`, round trips pass). Generated code for 13 test payloads passed `dart analyze` (recommended lints) and a round trip on Dart 3.13.5. Not yet deployed.
   - Output: null-safe classes with `fromJson`/`toJson`, array item types merged, reserved words renamed, and an optional `json_serializable`/`freezed` mode.
   - Write it in `src/lib/tools/jsonToDart.ts` with tests.
   - Run `dart analyze` on generated samples before publishing.
   - Builds on the existing Flutter log-repair feature: paste a log, repair it, generate models.
   - Monetization: display ads; no natural affiliate.
2. **Guide: "Flutter JSON errors: `_Map<String, dynamic>` is not a subtype…"** Effort **S**. Published and deployed 2026-10-28 at `/guides/flutter-json-type-errors/`; every error message and fix was run on Dart 3.13.5 and the fixes pass `dart analyze`. A parallel draft at `/guides/flutter-json-errors/` (merged to main the same day, never deployed) was dropped in favour of this already-indexed URL; its shorter title and description were kept.
   - Cover Map vs List, `List<dynamic>` casts, `FormatException` and `int`/`double` errors.
   - Test every example on a real Dart SDK.
   - Link to the formatter's repair feature and to tool #1.
   - Monetization: display ads; it also feeds traffic to #1.
3. **JSON Diff "ignore array order" option, plus guide "How to monitor an API endpoint".** Effort **S–M**. Diff options built 2026-10-28 (ignore order, match by key, ignore keys). Monitoring guide published 2026-10-28 without affiliate links.
   - Diff options: compare arrays as multisets, optionally match items by a key such as `id`, and an "ignore keys" list.
   - Explain in the docs that ignoring order is a policy choice.
   - The guide is the site's first natural affiliate page (section 8).

## 7. Prioritized action plan

Cost key: **$0** means no money, only time. No item requires a paid API, subscription or new infrastructure.

### A. Immediate fixes (this week)

| Action | Owner | Cost | Success criterion |
|---|---|---|---|
| Review and commit this audit's fixes; deploy when approved | Owner approves deploy | $0 | Live site serves the fixed build; `npm run check` passes |
| Enable Always Use HTTPS | Owner (Cloudflare) | $0 | `curl -I http://tool.yornchanpenh.com/` returns 301 to HTTPS |
| Decide on analytics (option a in §4.2) | Owner decision, then code | $0 | Cloudflare Web Analytics shows per-page views for `/tools/*` and `/guides/*` |
| Verify ad fill in a clean browser and the Adsterra dashboard | Owner | $0 | Non-zero impressions reported in Adsterra within 7 days |
| Set a contact email | Owner | $0 (existing mailbox) | `/contact/` shows a working address |
| Search Console baseline | Owner | $0 | Indexed pages, impressions and top queries recorded in `docs/` with the date |

### B. SEO growth (weeks 1–8)

| Action | Cost | Success criterion |
|---|---|---|
| Flutter JSON errors guide (§6 #2) | $0 | Indexed within 2 weeks; at least 200 impressions for "is not a subtype"/"formatexception" queries within 8 weeks |
| Add `og:image` and named-author bylines | $0 | All pages have `og:image`; author shown on all guides |
| Publish the remaining content-calendar guides (#2 format/validate JSON, #9 timestamps to UTC), one per week | $0 | 10 guides live by week 8; each indexed |
| Fold "JWT expired / 401" debugging into the existing JWT guide (no new thin page) | $0 | JWT guide gains impressions for "jwt expired" queries |
| Share genuinely useful tools where allowed (for example a Show HN or relevant subreddit, following each community's self-promotion rules) | $0 | Referral visits recorded; no spam reports |

### C. New features (weeks 2–10)

| Action | Cost | Success criterion |
|---|---|---|
| JSON → Dart generator (§6 #1) | $0 | Generated code passes `dart analyze` on 10+ sample payloads; at least 300 impressions for "json to dart" queries within 10 weeks of indexing |
| JSON Diff ignore-order and ignore-keys options (§6 #3) | $0 | Unit tests for multiset and key matching; at least 150 impressions for "ignore order" queries within 8 weeks |
| ~~Large-integer warning in JSON Diff (§3 open item)~~ Done 2026-10-28 | $0 | Warning shown when either side has unsafe integers |

### D. Monetization (after B/C produce traffic)

| Action | Cost | Success criterion |
|---|---|---|
| CMP for EEA/UK/CH before applying to AdSense | $0 (Google CMP) | Consent banner shown to EEA visitors only |
| Confirm that PayPal Cambodia can receive and withdraw USD (fees) | $0 | Recorded in `affiliate-research.md` |
| "How to monitor an API endpoint" guide; apply to UptimeRobot, then Better Stack (owner approval) | $0 | Guide indexed; affiliate links carry `rel="sponsored"` plus an inline disclosure; first tracked click within 30 days of approval |
| Apply to AdSense once the §5 checklist in `ad-monetization.md` is met (owner approval) | $0 | Approval decision received |
| Monthly review against `monetization-plan.md`: replace assumed RPM, CTR and conversion with measured values | $0 | Model rows C, F, H and J hold real data after 3 months |

**Optional cost:** a dedicated domain (price depends on the registrar and TLD [unconfirmed]; buy only with owner approval). It is not required. Moving later needs 301 redirects.

## 8. Affiliate programs (re-verified 2026-10-23 on official pages)

No accounts were created and nothing was applied for. No official page names Cambodia as eligible or excluded, so **acceptance of a Cambodia-based publisher is unconfirmed for every program.** Stripe does not support Cambodia, so programs that pay only through Stripe are unsuitable.

| Rank | Program | Official terms (quoted) | Payout | Fit |
|---|---|---|---|---|
| 1 | UptimeRobot (uptimerobot.com/affiliate/) | "20% LIFETIME (recurring) commission"; "Cookies are valid for 30 days"; "There is no approval for affiliate registrations" | $100 minimum, PayPal only | API monitoring guide |
| 2 | Better Stack (betterstack.com/affiliates) | "25% of the net revenue" for the first year | Over $100, PayPal only, paid after a 60-day refund window | Monitoring and logging guide |
| 3 | DigitalOcean (digitalocean.com/affiliates; Awin profile 123996) | "10% commission each month, for an entire year"; 30-day attribution on Awin | Awin (Payoneer; Cambodia support unconfirmed) | "Host a small API" guide |
| 4 | Namecheap (knowledge-base article 9933, updated 2025-02-12) | Domains "20%", hosting "35%", SSL "35%"; cookie "30 days" | Impact or CJ | Domain/SSL mentions |
| 5 | Educative (learn.educative.io/affiliate-program) | "Commissions (20%)"; cookie "30 days" | PayPal; prefers "sizable communities" | "Learn more" links in JSON/JWT/API guides |

Changes since `affiliate-research.md`:
- **Porkbun:** "The affiliate program has been discontinued", and the Ambassador program is gone from the page.
- **Tower:** affiliate program "no longer active".
- **Hetzner:** referral credits discontinued (seen in a search summary of an official page).
- **Linode:** the old affiliate URL now returns 404. Only a $25 credit referral remains.
- **Railway:** pays 15% for 12 months, but cash is via Stripe Connect.
- **No program found:** Postman, Supabase, Clerk, Render, Sentry, Cronitor, Checkly, Auth0/Okta, HTTP Toolkit, Proxyman, Frontend Masters.
- **Still blocked (HTTP 403; read manually):** Vultr's affiliate, referral and creator pages; Namecheap's main affiliate page and agreement; Udemy's affiliate page.

Placement rules are unchanged (`affiliate-research.md`): guides only, never on tool pages; inline disclosure plus `rel="sponsored"`; recommend only products the author has actually used.

## 9. Not verified

- Mobile layout at 375 px in this session; real devices; Safari and Firefox.
- Screen-reader behaviour, including the accessibility fix in §3 #11, which was verified only by code reading.
- Lighthouse and Core Web Vitals.
- Search Console indexing and queries (no access).
- Adsterra fill, impressions, payout methods and policy.
- Whether PayPal can withdraw USD to a Cambodian bank, and affiliate network acceptance of a Cambodia-based publisher.
- Every success-criterion threshold in §7 is a target chosen for tracking, not a forecast.
