# Deployment Guide

## Current deployment

Live at **https://devpenh.com**, first deployed 2026-10-23, moved to the dedicated domain 2026-11-04.

- Host: Cloudflare Workers static assets (no Worker script), Worker name `yornchanpenh-tools`, configured in `wrangler.jsonc`. Wrangler 4.152 no longer creates classic Pages projects without `--force` and routes new projects to Workers static assets instead. The Worker name is internal and kept on purpose: renaming it would create a second Worker and leave the old one serving `tool.yornchanpenh.com`.
- The custom domain is attached through `routes[].custom_domain`. Cloudflare creates the DNS record automatically once `devpenh.com` is on Cloudflare DNS in the same account.
- `workers_dev` and `preview_urls` are off, so the site exists only on the custom domain (no duplicate `*.workers.dev` copy for search engines).
- Redeploy: `npm run deploy`. It first deploys the ad frame Worker (`ad-frame/wrangler.jsonc`, custom domain `ads.devpenh.com`), then builds with `NEXT_PUBLIC_SITE_URL=https://devpenh.com`, `NEXT_PUBLIC_AD_FRAME_ORIGIN=https://ads.devpenh.com` and `NEXT_PUBLIC_ADS_ENABLED` (default `true`), then runs `wrangler deploy`. This uses the wrangler OAuth login on this machine.
- Cloudflare Web Analytics is enabled on `devpenh.com` (automatic setup, added 2026-11-04; the beacon was confirmed on the live homepage). History before that date belongs to the old `yornchanpenh.com` site and does not carry over. Because the beacon is injected, the CSP already allows it (`static.cloudflareinsights.com` in `script-src`, `cloudflareinsights.com` in `connect-src`), so page views are recorded per page. `/privacy/` discloses this.
- Verified live: pages return 200, unknown paths return 404 with `404.html`, `_headers` security headers present, hashed assets cached as immutable, canonicals and sitemap use the live domain, tools hydrate with no console errors.
- Known quirk: `/tools` → `/tools/` is a **307** (temporary) redirect from Workers' `auto-trailing-slash`. All internal links and canonicals already use the trailing slash, so this only affects hand-typed URLs.

The sections below are the general reference.

## Build

```bash
npm ci
NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run build   # outputs ./out
```

- `NEXT_PUBLIC_SITE_URL` is **required for production**. It sets canonical URLs, Open Graph URLs, the sitemap and `robots.txt`. Without it they point to `https://example.com`.
- Crawler and GEO files (2026-11-08): `robots.txt` gives an explicit `Allow: /` group to ten AI crawlers and answer engines, `llms.txt` has a `## Catalog` section, `/llms-full.txt` lists every tool and guide with its URL, and the homepage emits `Organization` JSON-LD beside `WebSite`. The public audit (`seo-geo-submitter`) reports **439 ok, 0 warn, 0 error** over all 42 sitemap URLs.
- `NEXT_PUBLIC_CONTACT_EMAIL` (optional) shows an address on `/contact/`; `npm run deploy` sets `contact@devpenh.com`.
- `NEXT_PUBLIC_ADSENSE_ENABLED=true` loads Google's ad code on the homepage, guide index and guides only. It also needs `NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true` and the three slot IDs; `npm run deploy` defaults it to `false` (not approved as of 2026-11-03) and `NEXT_PUBLIC_ADS_ENABLED` (Adsterra) to `true`. It never loads on tool pages.
- `NEXT_PUBLIC_PAYPAL_URL` (optional) turns on `/support/`: it must be the full support link, e.g. `https://paypal.me/yourname` or a `https://www.paypal.com/donate?...` button URL. While unset, the page says contributions are closed and no Support link appears in the footer or sitemap.
- To opt out of Next.js build telemetry: `npx next telemetry disable`.
- Preview locally: `npm start` (serves `out/` with `serve`).

## Host options (all static)

### Cloudflare Pages (recommended)

1. Create a Pages project connected to the Git repository, or upload `out/` directly.
2. Build command `npm run build`, output directory `out`, environment variable `NEXT_PUBLIC_SITE_URL`.
3. `public/_headers` is copied to `out/_headers` and applied automatically, and `out/404.html` serves as the not-found page.

### Netlify

Same build command and publish directory. Netlify also reads `_headers`.

### GitHub Pages

Upload `out/`. `_headers` is ignored there, so you lose `X-Frame-Options` and the other headers. The CSP still applies because it is a `<meta>` tag.

Check each provider's current free-tier limits on their official pricing page before choosing. They are not verified here.

## Security headers

- `public/_headers` sets `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` and `X-Frame-Options: DENY`, plus long-lived caching for hashed `/_next/static/*` files.
- The Content-Security-Policy lives in `src/app/layout.tsx` as a `<meta>` tag (see testing-report.md for why). `script-src` includes `'unsafe-inline'` because the static export inlines Next.js's hydration data. **When you add analytics, you must extend this policy** with the provider's domains. Ads do not need this: they run in a sandboxed same-site frame (ad-monetization.md, section 6).

## Domain

1. Brand chosen: **DevPenh** (2026-10-23). "DevKit" was rejected because other developer products use it.
2. Domain registered by the owner: **devpenh.com** (2026-11-04). Purchase needs the owner's approval; this repository never buys domains.
3. Point DNS at the host as its documentation describes, and enable HTTPS (Cloudflare Pages and Netlify do this automatically).
4. Rebuild with the final `NEXT_PUBLIC_SITE_URL`.

### Migration from tool.yornchanpenh.com (2026-11-04)

Code and config are done:

- `wrangler.jsonc` route `devpenh.com`; `ad-frame/wrangler.jsonc` route `ads.devpenh.com`.
- `npm run deploy` builds with `NEXT_PUBLIC_SITE_URL=https://devpenh.com`, `NEXT_PUBLIC_AD_FRAME_ORIGIN=https://ads.devpenh.com` and `NEXT_PUBLIC_CONTACT_EMAIL=contact@devpenh.com`.
- `scripts/indexnow.mjs` submits `https://devpenh.com`; the ad frame's `PARENT_ORIGINS` and `frame-ancestors` allow `https://devpenh.com`.
- `public/ads.txt` is served from the new root because the Worker now owns the apex.

Owner actions in the Cloudflare dashboard, in this order:

1. Add `devpenh.com` as a zone and change the registrar's nameservers to the two Cloudflare ones. Wait for the zone to show **Active**.
2. Run `npm run deploy`. Wrangler creates the `devpenh.com` and `ads.devpenh.com` DNS records and issues the certificates; it removes the old custom-domain routes from both Workers, so `tool.yornchanpenh.com` stops serving.
3. Add a **Redirect Rule** on the `yornchanpenh.com` zone. **Done 2026-11-04**: Single Redirect "tool.yornchanpenh.com -> devpenh.com", wildcard `http*://tool.yornchanpenh.com/*` to `https://devpenh.com/${2}`, **301**, preserve query string. `${1}` captures the `s` of `https`, so the path is `${2}`. Cloudflare's Redirect Rules only apply to proxied hostnames, so `tool` stays as a proxied placeholder `A 192.0.2.1` record (the edge answers before any origin fetch). The dashboard warns that the rule "may not apply to your traffic" because it reads `http*` as a hostname; the warning is wrong here. **Removed 2026-11-13 at the owner's request:** the rule and the `tool` placeholder record were both deleted, so `tool.yornchanpenh.com` no longer resolves and old-domain links break. The text below describes the setup as it was. The zone also has an older rule, "Redirect from WWW to root [Template]", for the portfolio; leave it.
4. Enable **Always Use HTTPS** on the new zone (it was a P0 in growth-audit.md). **Done 2026-11-04.**
5. Add Cloudflare Email Routing for `contact@devpenh.com` and forward it to the owner's inbox. **Done 2026-11-04** for the route, MX and SPF records (destinations do not need re-verification); The owner sent a test message on 2026-11-04 and confirmed it arrived.
6. Enable Web Analytics on the new zone. **Done 2026-11-04.** Automatic setup covers every proxied host in the zone, so it also injected the beacon into the ad frame on `ads.devpenh.com`, counting each ad slot as a page view. Host exclusion in Web Analytics Rules needs the Pro plan, so a free **Configuration Rule** "No Web Analytics on ad frame" (`http.host eq "ads.devpenh.com"`, Disable Real User Monitoring) turns it off there. Checked the same day: no beacon on `ads.devpenh.com`, beacon still present on `devpenh.com`.
7. Redirect `www.devpenh.com` to the apex. **Done 2026-11-04**: proxied placeholder `A www 192.0.2.1` (never on the apex, which belongs to the Worker) and Single Redirect "www -> apex", `http*://www.devpenh.com/*` to `https://devpenh.com/${2}`, 301, preserve query string.

Checked in a browser on 2026-11-04: `https://tool.yornchanpenh.com/tools/json-formatter/?a=1` lands on `https://devpenh.com/tools/json-formatter/?a=1`, and `https://www.devpenh.com/guides/?x=2` lands on `https://devpenh.com/guides/?x=2`. The status codes were not read (curl on the dev machine could not resolve the hosts), so the 301 comes from the rule settings, not a captured response.

Search and ad accounts, after the site is live on the new domain:

1. Search Console: new **Domain property** for `devpenh.com`, submit `https://devpenh.com/sitemap.xml`. Keep the old property so the 301s are visible. **Done 2026-11-04**: ownership was verified automatically through the domain name provider, and the sitemap was accepted with 29 discovered pages. The Change of Address tool does not apply, because the old site was a subdomain of the portfolio domain. **2026-11-08**: `anipenh-seo@sovara-513807.iam.gserviceaccount.com` was granted Full permission; the submitter's API call then reported the sitemap as downloaded with 42 submitted URLs, 0 warnings and 0 errors.
2. Bing Webmaster Tools: add `devpenh.com`. **Done 2026-11-04**: verified with the DNS-only CNAME `d43c0e36c7c531fa8902f63a5dc43342.devpenh.com` → `verify.bing.com` (keep it, or verification lapses), and `https://devpenh.com/sitemap.xml` submitted. IndexNow accepted all 29 URLs the same day (HTTP 202), but a later submission that day (the new guide) returned **HTTP 403 `UserForbiddedToAccessSite`** although the key file at `/33cc82077d3dc12abc1167b412b8dfcf.txt` was live and correct, and the WAF events showed no blocked verifier requests. Narrowed down the same day: the same request to `https://yandex.com/indexnow` returns 202 `success: true`, while `https://www.bing.com/indexnow` returns the 403, the Cloudflare security events show no blocked request for the key file, and Bing Webmaster Tools → IndexNow lists no accepted submission for the site. So the key file and the WAF are fine and Bing has not validated the key for this host; cause on Bing's side [unconfirmed]. Retried on 2026-11-05 after 24 hours: still 403, now also from `api.indexnow.org`, so on 2026-11-05 `scripts/indexnow.mjs` was changed to ping Yandex directly as well. **Resolved 2026-11-08**: rotating the IndexNow key to `db48523ea28a8eed15e6d3a2c99aed0f` cleared Bing's stale validation state. Both `api.indexnow.org` and `www.bing.com/indexnow` returned **202** for a single URL and then **200** for all 42 sitemap URLs. The old key file is kept so any cached reference still resolves. Meanwhile all 30 URLs had also been submitted through Bing Webmaster Tools → URL Submission (quota 100 per day), which accepted them.
3. AdSense: **done 2026-11-04** (status Getting ready, ads.txt Authorized). Added `https://devpenh.com/` as a **new site** (root domain, same publisher `ca-pub-8314443080279132`). Review now covers only the dev tools and guides, not the portfolio. Reapply only after a few more guides are live; the previous rejection is on the publisher account.
   Owner decision 2026-11-04: wait; not added yet.
4. Adsterra: add the new domain as a website and confirm the existing unit codes still fill from `ads.devpenh.com`. **Added 2026-11-04** as `https://devpenh.com` (category Other, adult ads off, status Approved). Units under `devpenh.com`: Banner 728×90 (`728x90_1`), Native Banner (`NativeBanner_1`) and Banner 300×250 (`300x250_1`), all Active; `ad-frame/public/index.html` switched to their keys on 2026-11-04. The old units under `tool.yornchanpenh.com` and `ads.yornchanpenh.com` are left in place, unused. Whether the new units fill is **[unconfirmed]**. A check on 2026-11-04 from the owner's work machine saw all three slots empty, but that machine's endpoint security intercepts requests (the ad script returned 503 inside the frame and Gmail is blocked), so it says nothing about real visitors. Check from a phone on mobile data. If slots stay empty there, create new units under the `devpenh.com` website in Adsterra and replace the keys in `ad-frame/public/index.html`.

## Search Console

1. Add a Domain property and verify through a DNS TXT record (no code change needed).
2. Submit `https://your-domain/sitemap.xml`.
3. Use URL Inspection on the homepage and one tool page to confirm Google can render them.

## Analytics (optional)

None is installed. Search Console alone covers query and page data. If you want more, choose a privacy-respecting option, update `/privacy/` before enabling it, and add its origin to the CSP.

## Ad network checklist (do not start yet)

- [ ] Site live on its final domain with original content and guides
- [ ] Privacy policy updated to disclose ad cookies and the providers used
- [ ] Google-certified consent tool configured for the EEA, UK and Switzerland
- [ ] CSP extended for the ad provider
- [ ] Ad slots placed outside tool input and output areas and away from buttons
- [ ] Application submitted (needs your approval). Details in ad-monetization.md

## Affiliate checklist

- [ ] Pick 1–2 programs from affiliate-research.md whose terms were verified on official pages
- [ ] Confirm the payout method works from Cambodia (most use PayPal; withdrawal to a local bank is unconfirmed)
- [ ] Add a disclosure near each affiliate link and in the privacy policy
- [ ] Use links only in relevant guides, never inside tools

## Content publication checklist

- [ ] Each article tested against a real runtime (examples copied from actual output)
- [ ] Added to `GUIDES` in `src/lib/site.ts` (drives the sitemap, navigation and related links)
- [ ] Unique title under ~60 characters and description under ~155
- [ ] Links to at least one tool and one related guide

## First 30 days

| Week | Action | Metric |
|---|---|---|
| 1 | Deploy, verify Search Console, submit the sitemap | All pages "Indexed" in the Pages report |
| 2 | Publish 2 guides from content-calendar.md | Impressions per page |
| 3 | Fix any crawl or mobile issues Search Console reports | Zero coverage errors |
| 4 | Review queries and pages with impressions; plan next guides from real queries | Click-through rate, top queries |

Don't judge revenue potential until there are at least 60–90 days of Search Console data.

## IndexNow (Bing and other engines)

Added 2026-10-28. `npm run deploy` saves the live sitemap before uploading (`node scripts/indexnow.mjs snapshot`) and afterwards submits every URL that is new or whose `<lastmod>` changed (`submit`) to `api.indexnow.org`, `www.bing.com`, `yandex.com`, `search.seznam.cz` and `searchadvisor.naver.com` separately, so a refusal from one engine does not stop the others (changed 2026-11-05 after Bing's 403). Only public page URLs are sent. The key is public by design and lives in `public/33cc82077d3dc12abc1167b412b8dfcf.txt`; the same value is in the script. A failed ping logs a warning and does not fail the deploy.

Sitemap `<lastmod>` for tools and fixed pages is the time of the last git commit touching that page's source (`src/app/sitemap.ts`); guides use `updated` from `GUIDES`. Commit before deploying, or changed pages keep their old date.

Bing Webmaster Tools: the owner signed up and imported the site from Google Search Console on 2026-10-28.
