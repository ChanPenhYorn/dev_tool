# Deployment Guide

## Current deployment

Live at **https://tool.yornchanpenh.com**, first deployed 2026-10-23.

- Host: Cloudflare Workers static assets (no Worker script), Worker name `yornchanpenh-tools`, configured in `wrangler.jsonc`. Wrangler 4.152 no longer creates classic Pages projects without `--force` and routes new projects to Workers static assets instead.
- The custom domain is attached through `routes[].custom_domain`. Cloudflare created the DNS record automatically because `yornchanpenh.com` is on Cloudflare DNS in the same account.
- `workers_dev` and `preview_urls` are off, so the site exists only on the custom domain (no duplicate `*.workers.dev` copy for search engines).
- Redeploy: `npm run deploy`. It first deploys the ad frame Worker (`ad-frame/wrangler.jsonc`, custom domain `ads.yornchanpenh.com`), then builds with `NEXT_PUBLIC_SITE_URL=https://tool.yornchanpenh.com`, `NEXT_PUBLIC_AD_FRAME_ORIGIN=https://ads.yornchanpenh.com` and `NEXT_PUBLIC_ADS_ENABLED` **defaulting to `false`** (changed 2026-10-29), then runs `wrangler deploy`. This uses the wrangler OAuth login on this machine.
- Cloudflare Web Analytics is on for the whole `yornchanpenh.com` zone (automatic setup, EU visitors excluded), checked 2026-10-23. Per-hostname rules need the Pro plan, so it cannot be turned off for `tool.` alone. Since 2026-10-28 the site CSP allows the injected beacon (`static.cloudflareinsights.com` in `script-src`, `cloudflareinsights.com` in `connect-src`), so page views are recorded per page. `/privacy/` discloses this.
- Verified live: pages return 200, unknown paths return 404 with `404.html`, `_headers` security headers present, hashed assets cached as immutable, canonicals and sitemap use the live domain, tools hydrate with no console errors.
- Known quirk: `/tools` → `/tools/` is a **307** (temporary) redirect from Workers' `auto-trailing-slash`. All internal links and canonicals already use the trailing slash, so this only affects hand-typed URLs.

The sections below are the general reference.

## Build

```bash
npm ci
NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run build   # outputs ./out
```

- `NEXT_PUBLIC_SITE_URL` is **required for production**. It sets canonical URLs, Open Graph URLs, the sitemap and `robots.txt`. Without it they point to `https://example.com`.
- `NEXT_PUBLIC_CONTACT_EMAIL` (optional) shows an address on `/contact/`; `npm run deploy` sets `contact@yornchanpenh.com`.
- `NEXT_PUBLIC_ADSENSE_ENABLED=true` loads Google's ad code on the homepage, guide index and guides only. It also needs `NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true` (a certified consent message is live) and `NEXT_PUBLIC_ADSENSE_SLOT_HOME`, `NEXT_PUBLIC_ADSENSE_SLOT_GUIDE` and `NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_MID` from an approved account. Off by default; see `ad-monetization.md` §1. It never loads on tool pages.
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
2. Buy the domain from any registrar (purchase needs your approval).
3. Point DNS at the host as its documentation describes, and enable HTTPS (Cloudflare Pages and Netlify do this automatically).
4. Rebuild with the final `NEXT_PUBLIC_SITE_URL`.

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

Added 2026-10-28. `npm run deploy` saves the live sitemap before uploading (`node scripts/indexnow.mjs snapshot`) and afterwards submits every URL that is new or whose `<lastmod>` changed to `https://api.indexnow.org/indexnow` (`submit`). Only public page URLs are sent. The key is public by design and lives in `public/33cc82077d3dc12abc1167b412b8dfcf.txt`; the same value is in the script. A failed ping logs a warning and does not fail the deploy.

Sitemap `<lastmod>` for tools and fixed pages is the time of the last git commit touching that page's source (`src/app/sitemap.ts`); guides use `updated` from `GUIDES`. Commit before deploying, or changed pages keep their old date.

Bing Webmaster Tools: the owner signed up and imported the site from Google Search Console on 2026-10-28.
