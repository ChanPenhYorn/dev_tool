# Traffic Analysis

How to read the site's traffic numbers without counting our own visits. Started 2026-10-28.

## 1. Which number to trust

| Source | What it counts | Use it for |
|---|---|---|
| **Search Console** → Performance | Clicks and impressions from Google Search only | The main growth signal. Bots and our own visits are not in it. |
| **Cloudflare Web Analytics** (Analytics & Logs → Web Analytics) | Page views and visits from browsers that ran the beacon | Which pages people read, countries, referrers. Content blockers hide some visitors. |
| **Cloudflare "Web Traffic" / requests** | Every HTTP request: HTML, JS, CSS, fonts, icons, bots | Not visitors. One page load is many requests. Do not use it for growth. |
| **Adsterra dashboard** | Ad impressions, CPM, revenue | Ad income. Impressions are lower than page views because of content blockers and unfilled units. |

## 2. Keep our own visits out

- **Owner exclusion:** open https://tool.yornchanpenh.com/exclude/ in every browser and device you use (including the Chrome profile Claude uses for browser tests) and press "Exclude this browser". That browser then loads no ads and, once the manual beacon below is set up, no analytics. The flag is the local-storage key `devpenh-owner` (`src/lib/owner.ts`). Private windows and cleared site data reset it.
- **Manual beacon (owner action, needed for analytics exclusion):** Cloudflare's automatic injection ignores the flag. To make it honour the flag:
  1. Cloudflare dashboard → Web Analytics → tool.yornchanpenh.com → Manage site. Copy the site token from the JS snippet. The token is public; it appears in every page.
  2. Switch automatic setup off for the site, so the beacon is not loaded twice.
  3. Deploy with `NEXT_PUBLIC_CF_ANALYTICS_TOKEN=<token> npm run deploy` (or add it to the deploy script). `src/components/Analytics.tsx` then loads the beacon, except in excluded browsers.
  Until then, ad exclusion works but analytics still count the owner.
- **Quick sanity check:** real search traffic arrives around the clock, because US and EU daytime is night in Cambodia. A spike only during our working hours is most likely us.

## 3. Weekly log

Fill in once a week from the dashboards. Never estimate a missing value; leave it blank.

| Week ending | Search clicks | Search impressions | CF page views | CF visits | Top referrer | Adsterra impressions | Adsterra revenue | Notes |
|---|---|---|---|---|---|---|---|---|
| 2026-10-28 | 18 (about 10/19–10/28) | | 909 (24 h, see below) | | | | | Mostly our own visits; dev.to article published (outreach-drafts.md) |

### 2026-10-28 baseline

- Search Console Overview: 21 indexed pages, 18 web search clicks in the chart range (about 2026-10-19 to 2026-10-28).
- Cloudflare page views export for the 24 hours to 2026-10-28 15:15 Cambodia time (UTC+7): **909 in total, 22 between 15:00 on Oct 27 and 09:00 on Oct 28, 887 between 09:00 and 15:15 on Oct 28.** Daytime views match the hours we were working on the site (ad changes, deploys, browser checks), so most are taken to be our own. A shared link with real visitors cannot be ruled out from this export alone; a breakdown by country, referrer and device would settle it.
- The 22 overnight page views are the best rough guide to real traffic for that day.

## 4. Review around 2026-11-20

Planned with the owner on 2026-10-30. Export from Search Console (Performance, last 28 days) and Bing Webmaster Tools:

- **Queries and pages:** rewrite titles and descriptions for pages with impressions but few clicks.
- **Countries:** decide on a Khmer version. Only if Cambodia is a meaningful share of clicks or impressions, or Khmer-language queries appear, test one or two Khmer guides with `hreflang` links to the English pages. Otherwise stay English-only (the site's scope in CLAUDE.md).
- **Referrers** (Cloudflare Web Analytics): visits from dev.to and linkedin.com decide whether to keep writing dev.to articles.
