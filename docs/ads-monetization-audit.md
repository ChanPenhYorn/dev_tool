# Ads Monetization Audit

Date: 2026-10-23, updated 2026-10-29. Scope: the advertising setup in this repository and on https://tool.yornchanpenh.com and https://yornchanpenh.com, checked against Google AdSense policies. **An AdSense site exists and is in review; no approval is confirmed.**

## 1. Current advertising implementation (verified in code and on the live site)

| Item | Finding | Evidence |
|---|---|---|
| Network | Adsterra only. Three units: Banner 728×90, Banner 300×250, Native Banner. | `public/ads/frame/index.html` (`UNITS`) |
| Popunders | **None found.** No popunder, Social Bar, interstitial, `window.open`, redirect or click handler exists in the code. The brief's premise of "Adsterra popunder ads" does not match the repository. | `grep` for `window.open`, `location.href =`, `popunder` in `src/` and `public/` returned no matches |
| Live site | Page HTML loads no third-party script. The only Adsterra host (`bauval.org`) is referenced from `/ads/frame/`. | `curl` of `/tools/json-formatter/` and `/ads/frame/` on 2026-10-23 |
| Isolation | Each unit loads in an iframe sandboxed **without** `allow-same-origin`, so ad code cannot read tool input, the parent DOM or `localStorage`. The frame cannot navigate the top page (no `allow-top-navigation`). `allow-popups` is kept so that a click on an ad can open the advertiser's page. | `src/components/AdSlot.tsx` |
| Placement | One unit per page: at the bottom of tool pages (after the docs and sidebar), and after the article on guides. None on legal, contact or 404 pages. | `ToolPage.tsx`, `GuideLayout.tsx` |
| Switch | `NEXT_PUBLIC_ADS_ENABLED=true` turns ads on. Default is off. `/privacy/` switches its text automatically. | `src/lib/ads.ts`, `src/app/privacy/page.tsx` |
| AdSense | Root domain `yornchanpenh.com` added to AdSense 2026-10-29, publisher `ca-pub-8314443080279132`. Ownership meta tag and real `/ads.txt` are live on the root via the portfolio repo; the tool subdomain carries the same ID. Status **Requires review**; no approval. Full ad code path implemented 2026-10-29, off by default, limited to the homepage, guide index and guides. | `src/lib/ads.ts`, `src/components/AdsenseUnit.tsx`, portfolio `web/index.html`, `web/ads.txt` |
| Adsterra | **Off on the live site since 2026-10-29.** Creatives seen that day included a fake download button and an adult dating banner. Deploy default changed to `false`. | `package.json`, live pages |
| Consent | No CMP yet. Google's CMP must be configured in AdSense before `NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true`. | `docs/ad-monetization.md` §1 |
| Contact | `/contact/` has no address because `NEXT_PUBLIC_CONTACT_EMAIL` is unset. | `src/app/contact/page.tsx` |

## 2. Policy and user-experience risks

1. **AdSense cannot use the current sandboxed-frame design.** The AdSense policy FAQ says it violates policy to place ads on iframe pages: "you're not allowed to place ads in a frame within another page" (https://support.google.com/adsense/answer/3394713) [verified]. **Resolved in code 2026-10-29:** AdSense runs in the page but only on the homepage, guide index and guides, which contain no tool input. Tool pages keep the isolated Adsterra frame or no ads.
2. **Running both networks.** AdSense makes the publisher responsible for every network on the site: "It is your responsibility to ensure that no ad network or affiliate uses such methods" (https://support.google.com/adsense/answer/48182). Google ads are not allowed on sites that "contain or trigger pop-unders" (https://support.google.com/adsense/answer/1346295) [verified]. Whether Adsterra's banner or native units ever trigger pop-unders is **[unconfirmed]**. None were observed, but Adsterra's script host returns 503 to `localhost`, so live fill could not be tested here. No official Adsterra page on exclusivity or ads.txt was found **[unconfirmed]**.
3. **Ad label.** AdSense allows only "Advertisements" or "Sponsored Links" as a label (https://support.google.com/adsense/answer/1346295) [verified]. The visible label said "Advertisement". **Fixed** (section 4).
4. **Empty ad boxes.** When a content blocker or a network error stopped the ad, the slot showed an "Advertisement" label over an empty 90–250px box. **Fixed** (section 4).
5. **No contact address.** AdSense reviewers and affiliate programs look for a working contact method [assumption]. Owner action required.
6. **No CMP** for EEA, UK and Swiss visitors. Google requires a certified CMP for personalised ads in those regions (https://support.google.com/adsense/answer/13554116, cited in `ad-monetization.md`). Google's own CMP is set up inside AdSense; **still open.** Do not set `NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true` until it is live.
7. **Content volume.** The site has 5 tools and 6 guides. Google publishes no minimum. Approval is not guaranteed.

## 3. Recommended placements

The current placement already meets the house rules in `ad-monetization.md` §3 and the brief: one unit below each tool interface, well away from its controls, and one after each guide article. **No mid-article unit was added.** Guides are short (one to two screens), so a second unit would sit close to code blocks and add little revenue relative to the cost in readability. Revisit this when guides get longer.

## 4. Changes made

| File | Change | Why |
|---|---|---|
| `public/ads/frame/index.html` | The frame posts `devpenh-ad-status` (`loaded` or `failed`) to the parent when the ad script loads or errors. | Lets the slot know whether an ad can appear. |
| `src/components/AdSlot.tsx` | The slot hides itself on `failed`, or if no status arrives within 8 s of the frame loading (for example, a blocked frame). Visible label changed to "Advertisements". | No broken or empty ad boxes; label matches AdSense's allowed wording. |
| `src/lib/ads.ts`, `src/lib/ads.test.ts` | `adStatusFromMessage`, `AD_STATUS_TIMEOUT_MS` and tests. Adds `ADSENSE_PUBLISHER_ID`. | Message parsing stays pure and tested. |
| `src/app/layout.tsx`, `public/ads.txt` | AdSense ownership meta tag and ads.txt line. | Owner request (AdSense site verification). |
| `package.json` | `deploy` honours `NEXT_PUBLIC_ADS_ENABLED` and now defaults to `false` (changed 2026-10-29, previously `true`). | Ads stay off during AdSense review unless a deploy explicitly turns them on. |
| `src/app/privacy/page.tsx`, `docs/ad-monetization.md` | Label wording and status updated. | Keep the docs accurate. |

Verified in Chrome against a local build with ads on (2026-10-23):

- **Failure path:** Adsterra's host refused `localhost`, and the slot was removed from the page.
- **Success path:** with the leaderboard script replaced by a local stub, the slot and its frame stayed visible for 12 s, past the 8 s timeout.

## 5. Decisions for the owner

1. **Which network?** Recommendation: **run one network at a time.**
   - **Stay on Adsterra** (current setup). Ad code stays isolated from tool input.
   - **Switch to AdSense after approval.** Deploy with `NEXT_PUBLIC_ADS_ENABLED=false` to turn Adsterra off. The AdSense script must then run in the page, and the privacy page and CSP must change to say so. Integrate it only with the ad-unit IDs from your approved account.

   Because of risk 2, consider turning Adsterra off while AdSense reviews the site. This is a judgement call, not a documented Google rule.
2. **Contact email:** set `NEXT_PUBLIC_CONTACT_EMAIL` before applying.
3. **Deploy:** needed for Google to see the meta tag and `/ads.txt`.

## 6. Affiliates

Covered in `docs/affiliate-research.md` (checked 2026-10-23): UptimeRobot, Better Stack, DigitalOcean and others, with commissions quoted only from official pages and Cambodia eligibility marked unconfirmed. No affiliate links were added in this change. Add them only to relevant guides, with a disclosure next to each link, and apply only with owner approval.

## 7. Rollback

- **Turn all ads off:** `NEXT_PUBLIC_ADS_ENABLED=false npm run deploy`.
- **Undo the code changes:** `git revert` the commit that adds this file. The slot then reverts to showing an empty labelled box when an ad fails.
- **Remove AdSense verification:** delete `public/ads.txt` and the `other` metadata entry in `src/app/layout.tsx`.

## 8. Update 2026-10-28: blocked-ad fallback

The slot no longer disappears when an ad fails. It renders a small `From DevPenh` card with links to the tools, guides and support page. This keeps the page useful for visitors with a content blocker and makes a blocked ad distinguishable from a broken layout. The card is deliberately not labelled as an advertisement, so it cannot be mistaken for a paid unit, and it does not ask anyone to disable a blocker.

No ad-block circumvention was added. Serving Adsterra's script from this site's own domain, or proxying it, would break Adsterra's tracking and likely its terms. The supported path for ad-block recovery is the network's own anti-adblock feature in the publisher dashboard.


## 9. Update 2026-10-28: more visible placements

The owner asked for more ad revenue. Search Console showed 18 web search clicks between about 2026-10-19 and 2026-10-28, so traffic, not the number of slots, is the main limit. Within the house rules (`ad-monetization.md` §3) these changes make the existing units easier to see:

- Tool pages: on desktop the one unit moved from the page bottom to the sidebar (rule 2 allows a desktop sidebar). The sidebar widened from 16rem to 300px to fit the 300×250 banner.
- Guides: a second, inline banner before the middle section (rule 3 allows two). Guides are now 770–1,680 words, which section 3 said to wait for.
- Homepage and `/guides/`: one banner at the bottom. `/tools/` was left without ads because it is mostly navigation.

Not done, deliberately: Popunder, Social Bar and in-page push (rule 5, and AdSense does not allow pop-unders), sticky units, more than one unit per tool page, ad-block circumvention. The effect on revenue is not known yet; compare Adsterra impressions per day before and after the deploy.

Later the same day the owner asked for the bottom banner on every tool page as on the homepage, so desktop tool pages now show both the sidebar unit and the bottom banner. House rule 2 was changed from one unit to two to match.

## 10. Update 2026-10-29: AdSense implemented, Adsterra stopped

- **Root domain:** AdSense rejects `tool.yornchanpenh.com` in the Add site form and requires `yornchanpenh.com`. The site was added as the root on 2026-10-29 and shows **Requires review**.
- **Publisher ID corrected:** the account uses `ca-pub-8314443080279132`. The previously committed `ca-pub-2113285548164234` was wrong and is replaced in the meta tag, `public/ads.txt`, docs and tests.
- **Root verification:** portfolio `web/index.html` carries the AdSense meta tag and `web/ads.txt` serves the real file (before this, `/ads.txt` returned the SPA HTML). Both are live.
- **AdSense code:** `src/lib/ads.ts` (flags, placement mapping, slot validation), `src/components/AdsenseUnit.tsx` (script injected only when a unit mounts, single push, `data-ad-status` handling, 15 s timeout, owner exclusion, house-card fallback), `src/app/layout.tsx` (CSP origins only while enabled), `src/app/privacy/page.tsx` (Google disclosures and opt-outs).
- **Placements:** homepage and guide index (`page`), guide after-article (`guide`), guide mid-article (`inline`). Tool pages and sidebars never load Google code.
- **CSP:** Google supports only a strict nonce CSP for AdSense (https://support.google.com/adsense/answer/16283098) [verified]. A static export cannot issue a per-response nonce, so an allowlist of Google ad hosts is used while AdSense is on. Documented compromise, not a Google-supported configuration.
- **Adsterra off:** creatives on 2026-10-29 included a fake download button and an adult dating banner. Live deploy used `NEXT_PUBLIC_ADS_ENABLED=false`, and the deploy default changed to `false`, so ads stay off during review.
- **2026-11-03:** AdSense not approved. Deploy default switched to Adsterra on, AdSense off. Unit IDs (`4725672392` page, `7743552126` guide end, `1236311536` guide mid) kept for a later re-review.
- **Tests:** 35 ad tests cover slot validation, placement routing, single push, unfilled fallback, owner exclusion and tool-page exclusion.

Rollback: unset `NEXT_PUBLIC_ADSENSE_ENABLED`; the site falls back to Adsterra only where `NEXT_PUBLIC_ADS_ENABLED=true`.

## 11. Update 2026-11-04: dedicated domain

AdSense rejected the site added as the root `yornchanpenh.com` (2026-11-03). The root there is the portfolio, so the review covered a one-page Flutter site alongside the tools. The owner registered **devpenh.com**, which makes DevPenh its own root.

Changed in this repository:

- `wrangler.jsonc` route is `devpenh.com`; `ad-frame/wrangler.jsonc` route is `ads.devpenh.com`.
- `npm run deploy` builds with `NEXT_PUBLIC_SITE_URL=https://devpenh.com`, `NEXT_PUBLIC_AD_FRAME_ORIGIN=https://ads.devpenh.com`, `NEXT_PUBLIC_CONTACT_EMAIL=contact@devpenh.com`.
- Ad frame trusts only `https://devpenh.com` (`PARENT_ORIGINS`, `frame-ancestors`); `/privacy/` names the new frame address.
- `scripts/indexnow.mjs` and the SVG-to-Flutter generated header use `devpenh.com`.
- `public/ads.txt` is now served from `https://devpenh.com/ads.txt` by the Worker itself.

Not changed: publisher ID, AdSense unit IDs, ad placements and the Adsterra unit codes.

Still owner work, and it gates the re-review: Cloudflare zone + nameservers, `npm run deploy`, a **301** redirect rule from `tool.yornchanpenh.com/*`, Always Use HTTPS, Email Routing for `contact@devpenh.com`, and adding `https://devpenh.com/` as a new AdSense site (deployment-guide.md, "Migration from tool.yornchanpenh.com").

The single-subdomain effect on rankings is unmeasured: the old host is weeks old with little traffic, so the move costs little now, but the new root starts with no history.

## 12. Update 2026-11-04: Adsterra allows one unit per size

Checked in the Adsterra dashboard: a website can have only one unit per format and size. `devpenh.com` already has `728x90_1`, `300x250_1` and `NativeBanner_1`; those sizes are disabled in the Create Ad Unit dialog. The planned split into a separate unit per placement is therefore not possible on Adsterra.

One new unit was created: **Banner 160x600** (`160x600_1`, key `14d4b03f724306e688a333d29045371f`). The desktop tool sidebar now uses it instead of the shared 300×250. This gives the sidebar its own statistics and a taller, usually more viewable placement. `PLACEMENT_KEYS` in `ad-frame/public/index.html` remains in place for AdSense or a future network that supports per-placement units; Adsterra uses the shared units for every placement except the sidebar and guide native.

AdSense can still separate `page`, `guide` and `inline` by slot ID if the site is approved.

