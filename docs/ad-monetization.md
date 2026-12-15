# Ad Monetization

Date checked: 2026-10-23. Owner: research track (spec section 7).

**Status (2026-12-01):** Adsterra runs again (`NEXT_PUBLIC_ADS_ENABLED=true`, ad frame unpaused) after three AdSense rejections; AdSense stays off and is not being resubmitted while the duplicate account `pub-2113285548164234` remains open. See `docs/ads-growth-tasks.md`.

**Status (2026-12-15):** The certified consent message is published (CMP ID 300, "DevPenh consent", English, devpenh.com) and `npm run deploy` now defaults `NEXT_PUBLIC_ADSENSE_ENABLED=true` and `NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true`, with the three ad unit IDs set. Google's site review was requested 2026-12-10 and is still "Getting ready"; the AdSense code is now on the site, which is what Google's own checklist asks for before a review. Auto ads are **off** in AdSense, so Google's code only runs on the homepage, guide index and guides. On those pages each slot asks AdSense first. If AdSense marks the unit `unfilled`, its script fails to load, or it reports nothing within 15 s, the same slot loads the Adsterra frame instead (`src/components/AdSlot.tsx`, `AdsenseUnit.tsx`). Tool pages, the tool sidebar and the top banner stay Adsterra-only, because Google's code runs in the page and could read what you type into a tool.

AdSense review state seen by the owner on 2026-11-04 for `yornchanpenh.com`: **Getting ready**, ads.txt **Authorized**, added 2026-10-29. "Getting ready" is not the approved state (that shows as "Ready"), so the earlier 2026-11-03 note below that the site was "not approved" means not approved yet, not a confirmed rejection [owner report; the status meaning is not checked against a Google page here]. `devpenh.com` was added as its own AdSense site on 2026-11-04 at 2:25 PM GMT+7 (owner report): status **Getting ready**, ads.txt **Authorized**. Until it shows **Ready**, AdSense units on devpenh.com are expected to stay unfilled and fall back to Adsterra.

Earlier status (2026-11-03): the owner switched the deploy back to Adsterra only. Adsterra had been off since 2026-10-29 because creatives seen that day included a fake download button and an adult dating banner; watch creatives and block those categories in the Adsterra dashboard.

AdSense: the site was added to the account as the **root domain** `yornchanpenh.com` (AdSense rejects `tool.yornchanpenh.com` as a subdomain). Publisher ID is `ca-pub-8314443080279132`; the earlier `ca-pub-2113285548164234` was wrong and is replaced. Root verification files are in the portfolio repo: the `google-adsense-account` meta tag in `web/index.html` and `web/ads.txt`. Three Display units were created: `4725672392` (page), `7743552126` (guide end), `1236311536` (guide mid). As of 2026-11-03 the owner reports the site is **not approved**; AdSense is off by default in the deploy script and the code path stays in place for a later re-review.

Facts below are marked **[verified]** with the official URL. Items that could not be confirmed on an official page are marked **[unconfirmed]**.

## 1. Google AdSense

### Eligibility [verified] — https://support.google.com/adsense/answer/9724

- You need your own content that meets AdSense policies, and you must be **18 or over**.
- "Your content must be high-quality, original, and attract an audience."
- You must be able to access the HTML source of the submitted site.
- The site must comply with the Program policies before you sign up.

### Program policies relevant to a tool site [verified] — https://support.google.com/adsense/answer/48182

- **No invalid traffic.** Never click your own ads "for any reason". No bots or paid-to-click traffic.
- **No encouraging clicks.** No calls to action, arrows or misleading images near ads.
- **Accurate labels only.** Use "Advertisements" or "Sponsored Links". Labels such as "resources" or "helpful links" are not allowed.
- **No ads on non-content pages** or pages built mainly to show ads.
- **No pop-ups or floating ads.** Ads must not be mistaken for navigation, menus or download links, and must not blend into content.
- **Publisher responsibility.** The site may not redirect users, change preferences or show interfering pop-ups. The publisher is responsible for affiliates and ad networks not doing this either.

### Accidental clicks and placement [verified] — https://support.google.com/adsense/answer/1346295

- Be careful placing ads near links, play buttons, download buttons or navigation buttons. "Even if the layout unintentionally leads to accidental clicks, publishers may still receive a violation notification."
- No auto-refresh of ads or pages without a user request.
- **Implication for DevPenh:** the tool area is full of buttons (Format, Copy, Reset, Compare). Ads must sit **outside and clearly separated from** the tool card, never between an input and its output, and never next to a Copy button.

### Required privacy disclosures [verified] — https://support.google.com/adsense/answer/1348695

The privacy policy must disclose that:

- Google and third-party vendors use cookies to serve ads based on prior visits;
- users can opt out of personalised ads (Google Ads Settings or aboutads.info);
- any other ad networks used are named and linked, with their opt-out options.

### EEA / UK / Switzerland consent [verified]

- **Disclosures and consent are required** for users in the EEA, UK and Switzerland. Publishers may use "the Google CMP, a third-party CMP, or create your own consent dialog" (https://support.google.com/adsense/answer/7670013).
- **A certified CMP is needed for personalised ads.** A Google-certified CMP integrated with IAB TCF has been required since **16 January 2024** (EEA, UK) and **31 July 2024** (Switzerland). "Only traffic from a certified CMP is eligible for personalized ads". Non-certified traffic may get only non-personalised or limited ads (https://support.google.com/adsense/answer/13554116).
- **Lowest-cost option:** Google's own CMP (Privacy & messaging in AdSense). It is free to use [unconfirmed beyond the page stating it is an option].

### Supported language [verified] — https://support.google.com/adsense/answer/9727

- Pages must be primarily in a supported language. **English is supported.**
- Khmer did not appear in the language list returned by search. This is irrelevant for an English site, but do not add Khmer-language pages with ads.

### Payments for a Cambodia-based publisher [verified]

- **Thresholds** (https://support.google.com/adsense/answer/1709871):
  - payment threshold: **USD 100**
  - identity verification threshold: **USD 0**
  - address verification (PIN by post): **USD 10**
- **PIN by post.** The PIN can take 2–3 weeks to arrive and must be entered within 4 months (https://support.google.com/adsense/answer/1709858).
- **Methods for Cambodia** (https://support.google.com/adsense/answer/1714397, APAC table): **Check: Yes, EFT: No, Wire: Yes, Hyperwallet: No.**
- **Practical note:** plan on **wire transfer** to a Cambodian bank account that accepts international USD wires. Bank fees for incoming wires are **[unconfirmed]**; check with your bank.
- **Country eligibility to apply:** no official page explicitly listing Cambodia as an eligible applicant country was found **[unconfirmed]**. The presence of Cambodia in the official payment-methods table strongly suggests Cambodian publishers are supported.

### Root-domain requirement (2026-10-29)

AdSense rejects subdomains when adding a site: entering `https://tool.yornchanpenh.com/` returns "URL must be a valid top-level domain. Did you mean to enter: http://yornchanpenh.com". The site must be added as the **root domain** `yornchanpenh.com` ([verified] https://support.google.com/adsense/answer/2784438: a standard domain with no path, parameter, fragment or port).

Consequences:

- The root domain is the portfolio (`/Users/yornchanpenh/Documents/project/portfolio`, Flutter web on Cloudflare Pages), not DevPenh. Google reviews the whole root domain, portfolio included. A one-page portfolio is a "low value content" risk [assumption].
- Ownership is verified at the root: `<meta name="google-adsense-account" content="ca-pub-8314443080279132">` in the portfolio `web/index.html`, plus `web/ads.txt` with `google.com, pub-8314443080279132, DIRECT, f08c47fec0942fa0`.
- After the root domain is approved, the ad code can run on its subdomains, including `tool.yornchanpenh.com` [assumption based on AdSense community guidance; no official page states it plainly].
- Alternative if the mixed site fails review: give DevPenh its own root domain.

### Dedicated root domain (2026-11-04)

The review did fail (not approved as of 2026-11-03), so the alternative above was taken: the owner registered **devpenh.com** and the site moved there.

- AdSense must be given the site again as `https://devpenh.com/` (root domain, same publisher `ca-pub-8314443080279132`). Do not reuse the `yornchanpenh.com` entry: that property is still the portfolio.
- This isolates the review to the tools and guides, which is the structural fix for the mixed-site risk. It does not guarantee approval: the publisher account's earlier rejection and thin content still count.
- `/ads.txt` is now served by the site itself at `https://devpenh.com/ads.txt` (the Worker owns the apex), so the publisher line no longer depends on the portfolio repo.
- The ad frame moved to `https://ads.devpenh.com`. Its `frame-ancestors` and `PARENT_ORIGINS` were updated in the same change; an old cached build would be refused, which is intended.
- Reapply only after more guides are live, not on the day the domain goes up.

### Implementation in this repository (2026-10-29)

The code path is complete and **off by default**. Nothing here implies approval, and no AdSense script is served unless all flags below are set at build time.

**Build flags**

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_ADSENSE_ENABLED=true` | Loads Google's ad code and gives AdSense the page, guide and inline placements. |
| `NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true` | Owner confirmation that a certified consent message is live. AdSense stays off without it. The message is published, so the deploy script turns it on. |
| `NEXT_PUBLIC_ADSENSE_SLOT_HOME` | Ad unit ID for the homepage and guide-index unit (`page` placement). Created 2026-12-15: **7443465928** ("DevPenh Page"). |
| `NEXT_PUBLIC_ADSENSE_SLOT_GUIDE` | Ad unit ID for the unit after each guide article. Created 2026-12-15: **5967053523** ("DevPenh Guide"). |
| `NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_MID` | Ad unit ID for the mid-article rectangle (`inline` placement). Created 2026-12-15: **2191139244** ("DevPenh Guide Mid"). |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | Optional; defaults to `ca-pub-8314443080279132`. |

A placement with a missing or malformed slot ID renders nothing. AdSense takes a content placement only when its slot ID is set; otherwise Adsterra serves that placement if it is on.

**Placements**

- Homepage and guide index: one responsive unit each (`AdSlot placement="page"`).
- Guides: one mid-article rectangle (`inline`) and one unit after the article (`guide`).
- **Tool pages and sidebars never load AdSense.** Google's code runs in the page and could read the DOM, so it is confined to pages with no tool input. Tool pages keep the cross-origin Adsterra frame, or show nothing.
- Manual units only. Auto ads are not enabled.

**Behaviour**

- `src/lib/ads.ts` holds the flags and slot lookup; `adsensePlacementFor()` refuses tool and sidebar placements, and `adsenseSlotFor()` rejects malformed IDs.
- `src/components/AdsenseUnit.tsx` injects Google's script on first mount, so it is requested only on pages that actually render a unit (never on a tool page). It renders the labelled unit, reserves 250px, pushes once, and watches `data-ad-status` ([verified](https://support.google.com/adsense/answer/10762946)). An `unfilled` unit is replaced by the "From DevPenh" card; the mid-article unit disappears. A 15 s timeout covers a blocked script. Owner browsers (`/exclude/`) load no AdSense code.
- `src/app/layout.tsx` adds Google's origins to the CSP only when AdSense is enabled. The meta tag carries the publisher ID.
- `/privacy/` switches automatically and names Google, cookies, opt-outs and consent.

**CSP limitation [verified]** — https://support.google.com/adsense/answer/16283098

Google supports only a strict CSP with a per-response nonce for AdSense, and a domain allowlist "may break without notice". A static export cannot issue a per-response nonce. The site uses a Google-host allowlist only while AdSense is enabled and accepts that Google may change hosts. If ads stop filling, check the console for CSP violations first.

**Consent must be configured before the flag is set.** Google's own CMP (Privacy & messaging in AdSense) is the cheapest option and runs from the account, not this repository. Without a certified CMP, EEA, UK and Swiss traffic is limited to non-personalised or limited ads, which is a policy matter. `NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true` is the owner's confirmation that the message is live. It is live: **CMP ID 300**, published 2026-12-15, English (en), site devpenh.com, site name DevPenh, privacy policy `https://devpenh.com/privacy/`, 1200x240 logo. Choices: Consent **On**, Manage options **On**, **Do not consent On for all 32 countries**, Close (do not consent) **Off**, Optimize consent message **On**, Standard message (blocking). It says "Complies with IAB TCF".

**No separate consent script is loaded.** Google publishes the message through the AdSense tag: the tag's code builds `https://fundingchoicesmessages.google.com/i/<publisher-id>` and injects it, and it also defines `window.googlefc.showRevocationMessage`. A second copy of the CMP would be a second certified CMP on the page, which Google's troubleshooting page warns causes script conflicts and stops crawlers verifying the message. `src/components/ConsentSettingsLink.tsx` is the only consent code here: it calls `showRevocationMessage()` so a visitor can change their mind, as IAB TCF requires.

**Going live after approval**

1. Create the three ad units in AdSense → Ads → By ad unit and copy their numeric IDs.
2. Configure the consent message in AdSense → Privacy & messaging.
3. Deploy with the five flags. Keep `NEXT_PUBLIC_ADS_ENABLED=false` while AdSense reviews the site.
4. Confirm on the live site: the Google script loads only on `/`, `/guides/` and guide pages, no request from `/tools/*`, `/ads.txt` returns 200 at the root, privacy names Google.
5. Watch the Policy centre and the browser console for CSP blocks.

## 2. Alternatives

| Network | Accepting new publishers? | Requirements | Revenue terms | Payouts | Cambodia notes |
|---|---|---|---|---|---|
| **EthicalAds** — https://www.ethicalads.io/publishers/ | "Invite-only"; application form exists [verified]. Whether new publishers are currently accepted: **[unconfirmed]** | "developer-focused sites doing **50k+ pageviews per month**"; below that is "Not a fit yet" [verified] | **70% revenue share** (https://www.ethicalads.io/publisher-policy/) [verified]. Publisher page says "Generally publishers see around $2.50 per 1,000 pageviews (CPM), assuming most of your traffic is from the EU & North America" (vendor's own statement, not a guarantee) | Monthly, **$50 minimum**; Stripe Connect (bank), PayPal, OpenCollective, GitHub Sponsors [verified] | Stripe does **not** list Cambodia as a supported country (https://stripe.com/global) [verified], so Stripe payout is likely unavailable. PayPal Cambodia page states accounts can "send and receive money" (https://www.paypal.com/kh/webapps/mpp/home) [verified at page level; withdrawal to local bank unconfirmed]. |
| **EthicalAds placement rules** [verified] | — | One EthicalAds ad per page; no competing network on the same page view; above the fold; beside, above or below content, not within it; ≥0.1% CTR target | — | — | — |
| **Carbon Ads** — https://www.carbonads.net/join | Application form ("Submit your site…"); manual review [verified]. Acceptance status, traffic minimum and timeline: **[unconfirmed]** (not published) | Not published | Not published **[unconfirmed]** | Not published **[unconfirmed]** | Unknown |
| **BuySellAds** — https://www.buysellads.com/publishers | Publisher form exists; the page did not state requirements and appears to route to Carbon **[unconfirmed]** | Not published | Not published | Not published | Unknown |

**Interpretation:**

- **EthicalAds** is the best fit for a developer audience, but is out of reach until the site sustainably exceeds 50k pageviews per month.
- **Carbon** may accept smaller sites, but nothing is published to confirm that.
- **AdSense** is the realistic first network. Apply only once the site has original content beyond the tools (see the checklist).

## 3. Placement rules for DevPenh (house rules)

1. **Never** place ads inside, between or overlapping the input editor, output panel, error messages, or the Copy, Reset and Format controls.
2. **Tool pages:** at most three ad units per screen size: on 768px and wider a 728×90 banner between the intro and the tool, and under 768px a 300×250 unit after the tool and privacy note instead (owner decisions, 2026-11-03), one at the bottom of the page, below the tool card and its explanation, and on desktop one in the sidebar (owner decision, 2026-10-28). Keep at least one full section of content between the tool controls and any ad. **No ads on mobile above the tool.**
3. **Guide pages:** at most three units: a top banner under the guide header (owner decision, 2026-11-03), one between sections, and one after the article. Never inside code blocks.
4. **No ads** on `/privacy`, `/terms`, `/contact`, 404 or other non-content pages.
5. **Labels:** label every unit "Advertisements" (one of the two labels AdSense allows). No sticky, floating, pop-up or auto-refreshing units.
6. **Reserve space** for each unit (fixed min-height) to avoid layout shift and protect Core Web Vitals.
7. **Feature flag:** load the ad script only after consent where required, and only when an `ADS_ENABLED`-style build flag is on. The default is off.
8. **Never fill a slot with an affiliate banner styled to look like an ad,** or the reverse.

## 4. Privacy and consent requirements to prepare before enabling ads

- `/privacy` must describe:
  - local tool processing (no tool input is sent anywhere);
  - analytics, if any;
  - ad cookies (Google and third-party vendors);
  - opt-out links;
  - a contact method.
- Add a CMP (Google's certified CMP or another certified CMP) before serving ads to EEA, UK or Swiss users.
- Add an affiliate disclosure policy (see [affiliate-research.md](affiliate-research.md)).
- Keep tool inputs out of analytics events. Never send pasted content, tokens or URLs as event parameters.
- If the site uses `localStorage` for preferences, disclose it.

## 5. AdSense application checklist (do not submit without owner approval)

- [x] Custom domain live over HTTPS (no free subdomain), owner has HTML access. Checked 2026-10-29.
- [x] All tools work. No placeholder or "coming soon" pages are indexed. Six tools.
- [x] At least 6–10 original, tested guides published (see [content-calendar.md](content-calendar.md)). Nine on 2026-10-29. This is an internal target, not a Google rule.
- [x] `/about`, `/contact` (working method), `/privacy` (with ad-cookie disclosures), `/terms` published and linked from the footer. Contact added 2026-10-29; Email Routing delivery still [unconfirmed].
- [x] Clear navigation, sitemap submitted in Search Console, pages indexed, no crawl errors. Search Console showed 21 indexed pages on 2026-10-28.
- [ ] Some organic traffic visible in Search Console. Google publishes no minimum. Baseline on 2026-10-28: 18 clicks in the chart range, which is thin.
- [x] Ad slots designed per section 3 and reviewed on mobile. Code path and placements are implemented; real AdSense fill can only be reviewed after approval.
- [x] CMP configured for EEA, UK and Switzerland. Done **2026-12-15** in the account that is actually live (`pub-2113285548164234`): message "DevPenh consent", **CMP ID 300**, status **Published**, English (en), site devpenh.com, site name DevPenh, privacy policy `https://devpenh.com/privacy/`, 1200x240 (5:1) logo. Choices: Consent On, Manage options On, Do not consent On for all 32 countries, Close (do not consent) Off, Optimize consent message On, Standard message (blocking). The message states "Complies with IAB TCF". The message it replaces was published 2026-11-05 but only in the account that was later closed, so it never reached this site. It appears where Google's ad tag runs, so it shows on the homepage, guide index and guides.
- [x] `ads.txt` served from the site root. Correct publisher ID at `https://yornchanpenh.com/ads.txt` and `https://tool.yornchanpenh.com/ads.txt` on 2026-10-29; since 2026-11-04 the Worker serves it at `https://devpenh.com/ads.txt` directly.
- [ ] Owner is 18+, payment profile name matches the bank account, postal address can receive the PIN letter.
- [ ] Owner has read the Program policies and agreed never to click own ads or ask others to.
- [ ] Root site added, verification passed, review requested. Not approved as of 2026-11-03.
- [ ] **2026-11-05: rejected** with "Your account wasn't approved. Meet AdSense program policies" and no specific reason. Likely factor (unconfirmed): Adsterra banners were live during review, and earlier Adsterra creatives included a fake download button and an adult dating banner. Decision: reapply with only one network, so the deploy default is now `NEXT_PUBLIC_ADS_ENABLED=false` (Adsterra off) until AdSense decides. Thin organic traffic and the unconfigured CMP are still open above.
- [ ] **2026-11-05 readiness check.** devpenh.com: no ad code live, `ads.txt` correct, old hosts 301 to it, robots allows all, sitemap submitted, tool and guide pages have 600 to 2,300 words of main content, About/Contact/Privacy/Terms present. Open risk: the account was opened with `yornchanpenh.com`, and its root page is a Flutter web portfolio whose crawlable HTML is a short summary plus "Enable JavaScript to see the full portfolio". If Google reviews that site for the account, it can look like low-value content regardless of devpenh.com [inference, not confirmed by Google]. While rejected, AdSense hides the Sites page and Account settings return 403, so which site is under review could not be checked.
- [ ] **2026-11-05 review state checked (Claude, at the owner's request to reapply).** The AdSense account `pub-8314443080279132` is signed in as the owner's second Google account; the other Google account gets "Access denied" for it. Sites page: `yornchanpenh.com` **Getting ready** (updated 2026-10-29) and `devpenh.com` **Getting ready** (updated 2026-11-04), ads.txt Authorized for both. devpenh.com detail: "Verify site ownership" done, "Review requested" done, request time **04 Nov 2026 14:25**, with Google's note that review "usually takes a few days, but in some cases can take 2–4 weeks". There is no reapply button while a review is pending, so nothing was submitted. The "not approved" notice recorded above did not show on this account's Sites page; which account or site it came from is unconfirmed. Later on 2026-11-05 the portfolio English fix (below) went live, together with a fix for the app never loading since 2026-11-03 (a WAF `.env` rule blocked its own asset; see bot-traffic-audit.md §5). If AdSense rejects `yornchanpenh.com`, request a new review: the reviewer may have seen only the loading screen.
- [ ] **2026-11-05 likely cause found:** `yornchanpenh.com` defaulted first visits to Khmer, and Khmer is not an AdSense supported language (https://support.google.com/adsense/answer/9727: ads are not permitted on pages whose content is primarily in an unsupported language) [verified]. The portfolio repo (`~/Documents/flutter/project/portfolio`, commit `70df2b5`) now defaults to English, enables Flutter web semantics (581 words of text in the rendered page, checked locally) and has a 1,012-word noscript summary. Not deployed yet: run `make deploy` in that repo, then resubmit in AdSense.
- [ ] **2026-11-10 status check (Claude, owner request).** AdSense (signed in as the account that owns `pub-8314443080279132`): Sites page lists only `devpenh.com`, **Getting ready**, ads.txt Authorized, last updated 4 Nov 2026 14:25 GMT+7. Policy center: "No current issues". No reapply action exists while the review is pending. Search Console (`sc-domain:devpenh.com`): 37 indexed, sitemap read 10 Nov 2026 with 42 URLs. Homepage, `/privacy/`, `/contact/`, `/tools/json-to-dart/` and `/guides/unix-timestamps-explained/` are indexed when inspected live (the Pages report was stale). `/about/` and `/terms/` were not indexed because Google still picked `tool.yornchanpenh.com/...` as canonical; the old host already 301s to devpenh.com, so indexing was requested for both. All 42 devpenh URLs were sent to Bing the same day except 5 held back by Bing's daily quota (seo-geo-submitter pipeline 3047956426). The same Search Console property also has sitemaps for `wheelbloom.devpenh.com` and `reviewivy.devpenh.com`; both are English, serve the same ads.txt line, and `reviewivy` already loads the AdSense script. Whether AdSense weighs those subdomains in this review is unconfirmed.

## 6. Adsterra integration

Account: https://beta.publishers.adsterra.com/websites (owner's publisher account).

### Formats

- **Used:** Banner 728×90 and 300×250 (tool pages, between guide sections, homepage and guide index), 160×600 skyscraper (desktop tool sidebar, added 2026-11-04), Native Banner (guide pages, after the article).
- **Not used:** Popunder, Social Bar, interstitials and in-page push. They are pop-up or floating formats and break the house rules in section 3.

### How it works

- `src/components/AdSlot.tsx` renders a labelled, space-reserving slot. It renders nothing unless the build sets `NEXT_PUBLIC_ADS_ENABLED=true` and `NEXT_PUBLIC_AD_FRAME_ORIGIN` (`src/lib/ads.ts`).
- Placements (`adUnitFor` in `src/lib/ads.ts`, updated 2026-10-28):
  - **Tool pages:** from 768px up, a 728×90 banner between the intro and the tool (added 2026-11-03; none on phones, per rule 2, so the tool stays first on small screens; it disappears instead of showing the house card if no ad renders), under 768px a 300×250 unit after the tool and privacy note, before the docs (added 2026-11-03, also dropped if unfilled), a banner at the bottom of the page at every width, and on desktop (1024px and up) also a 160×600 skyscraper in the sidebar, below the related guides and tools lists. The owner asked for the bottom banner on every tool page on 2026-10-28; the sidebar switched from 300×250 to 160×600 on 2026-11-04 after Adsterra confirmed it allows one unit per size per website.
  - **Guides:** a banner before the middle `h2` of any guide with four or more sections (all guides as of 2026-10-28), plus the native unit after the article. With the top banner that is the three allowed by rule 3, and the inline unit always sits between sections, never inside a code block.
  - **Top banner (added 2026-11-03, owner request):** under the header of each guide, the homepage and `/guides/`, at every width. Tool pages use the separate `tool-top` slot above. If no ad renders it disappears instead of showing the house card.
  - **Homepage and `/guides/`:** one banner at the bottom. `/tools/` has none, because it is little more than a list of links and AdSense does not allow ads on pages without publisher content.
  - Legal, contact, support and 404 pages have none.
- Each unit loads `https://ads.devpenh.com/?unit=<name>` in an iframe. The frame is a separate Worker (`ad-frame/wrangler.jsonc`, static file `ad-frame/public/index.html`). Because it is a different origin, the same-origin policy keeps ad code away from tool input, the parent DOM and the tool pages' `localStorage`. The sandbox includes `allow-same-origin`, so the frame keeps its own cookies and storage and Adsterra can fill normally. The slot refuses to load if the frame origin equals the page origin (`isSeparateAdOrigin`).
- Before 2026-10-23 the frame was same-origin (`/ads/frame/`) and sandboxed without `allow-same-origin`. Its opaque origin made `document.cookie` throw, and the Adsterra scripts read cookies without catching errors, which plausibly explains empty slots. The cookie error is verified from the script source; that it stopped ads is **[unconfirmed]**.
- The parent CSP adds `frame-src <frame origin>` only when ads are on. The frame sends `Content-Security-Policy: frame-ancestors https://devpenh.com http://localhost:3000` (`ad-frame/public/_headers`), and posts messages only to those origins.
- The frame reports `loaded` once its page has at least 20px of visible content, or `failed` if the script errors or nothing renders within 10 s. The slot hides on `failed`, or if no report arrives within 15 s of the frame loading. The slot then shows a small "From DevPenh" card with internal links, so a blocked or unfilled unit never leaves an empty box or a blank gap that looks like a broken page.
- Content blockers are not circumvented. The site does not proxy, rename or cloak ad scripts: that breaks Adsterra's tracking and terms, and it conflicts with the support page, which tells readers they may block ads. A visitor with a blocker sees the house card instead of an ad. To ask for ad-block recovery, use Adsterra's or AdSense's own anti-adblock feature rather than code in this repository.
- Native units report their height to the parent with `postMessage`. The parent accepts messages only from the frame origin and its own iframe, and clamps the height to 600px.
- When ads are on, `layout.tsx` adds `<link rel="preconnect">` to the frame origin, so the first slot does not wait for DNS, TCP and TLS. `ads.devpenh.com` is same-site with `devpenh.com`, so the iframe reuses that connection. Measured once on 2026-11-04 from the owner's work machine: the page's own cold connection took 91 ms, and each ad frame document then loaded in about 21 ms in total, starting 867 ms into the page load. One sample on one network; Adsterra's own script and creative time is not included.
- Local test: build with `NEXT_PUBLIC_ADS_ENABLED=true NEXT_PUBLIC_AD_FRAME_ORIGIN=http://localhost:8788`, serve `out/` on port 3000 and `ad-frame/public/` on port 8788. Checked 2026-10-23 with a stub ad script: the stub rendered and could use cookies and `localStorage` but not the parent DOM; an empty stub hid the slot after 10 s.
- The frame has no `color-scheme` set, so in dark mode it has an opaque white background. Ad creatives are designed for light backgrounds, so this is left as is.

### Turning ads on

1. Done: site added and units created in Adsterra.
2. Done: keys and script URLs copied into `UNITS` in `ad-frame/public/index.html`.
3. Build with `NEXT_PUBLIC_ADS_ENABLED=true` (add it to the `deploy` script). `/privacy/` switches to its advertising text automatically.
4. Adsterra's script host returns HTTP 503 for requests from `localhost` (checked 2026-10-23), so fill can only be checked on the production domain after deploying.

### Open questions

- Fill of the 728×90 banner (desktop) and the Native Banner (guides) from `ads.devpenh.com` **[unconfirmed]**. The 300×250 banner was seen filling on mobile on 2026-10-23, using the original unit codes.
- Ad quality: creatives seen on 2026-10-23 included a fake "DOWNLOAD" button and a "WATCH NOW!" clickbait banner. Whether Adsterra lets publishers block such categories **[unconfirmed]**; ask Adsterra support. AdSense reviews the whole site, including other networks' ads.
- Adsterra payout methods, thresholds and Cambodia support **[unconfirmed]**. Check the dashboard's payment settings.
- Adsterra's ad-quality and content policy for publishers **[unconfirmed]**.
- No certified CMP is integrated. EEA, UK and Swiss visitors get the privacy-policy disclosure only. This is a known compliance gap. **Closed 2026-12-15**: Google's own certified CMP (CMP ID 300) is published and live; the AdSense tag publishes it.

## First AdSense guide test

The pilot limits manual AdSense to one in-article slot on
`/guides/print-dart-map-as-json/`. Start after devpenh.com shows **Ready**
and the certified consent message is confirmed. Use the existing inline slot
and keep Auto ads off in AdSense. Deploy with:

```sh
NEXT_PUBLIC_ADSENSE_GUIDE_PILOT=true \
NEXT_PUBLIC_ADSENSE_ENABLED=true \
NEXT_PUBLIC_ADSENSE_CMP_ENABLED=true \
NEXT_PUBLIC_ADS_ENABLED=false \
npm run deploy
```

Capture a mobile layout baseline with ads off. After enabling, check the
placement with a narrow viewport and slow network. Measure layout shift while
scrolling past the unit, including filled and unfilled cases. Use a mobile
75th-percentile CLS target of 0.1 or less when field data is available. Track
the guide's page RPM, inline unit Active View, and impression count over the
first two weeks. Extend the measurement if traffic is sparse. Turn off
AdSense and redeploy if the placement disrupts the guide or consent fails.

References: [Page RPM](https://support.google.com/adsense/answer/112030),
[Active View](https://support.google.com/adsense/answer/3481946),
[layout shift](https://web.dev/articles/cls).

## Account actions, 2026-12-15

- **Consent message published.** "DevPenh consent", CMP ID 300, site devpenh.com, English (en). Verified in AdSense → Privacy & messaging → European regulations → Messages: status Published, last modified Dec 15, 2026, and the message preview renders with the DevPenh logo and the three buttons (Do not consent / Consent / Manage options).
- **Three ad units created.** "DevPenh Page" 7443465928 (responsive), "DevPenh Guide" 5967053523 (responsive), "DevPenh Guide Mid" 2191139244 (responsive). The AdSense code Google gives for this account is the `adsbygoogle.js` tag, which is what `src/components/AdsenseUnit.tsx` already injects.
- **Auto ads turned off** (site settings → Auto ads → Apply now → Save). It was ON. Auto ads would inject Google's code on tool pages too, which this site deliberately avoids, and Google's code runs in the page where it could read what you type. Auto optimize stays on: that is Google's own test optimisation, not ad placement.
- **Review status.** "Getting ready", review requested 2026-12-10 18:56. Google's checklist asks you to "Confirm you've placed the AdSense code on your site" before requesting a review, and the site had none until this deploy. If nothing happens in 1-2 weeks, submit a fresh review request rather than waiting for the old one to be re-checked.
- **Policy center:** "Nice work, you've completed all the steps" — profile complete, ads settings confirmed, site connected, no issues.
- **Payments:** the payments account exists (AdSense (Cambodia)). Identity verification is only needed once earnings reach the verification threshold, so it is not a blocker. Google warns that missing payments information can delay a review.
- **CSP hosts found by running the live page.** Google's ad code loads from `adtrafficquality.google` as well as the hosts already allowed: a script (`ep2.adtrafficquality.google/sodar/sodar2.js`), a connect (`ep1.adtrafficquality.google/getconfig/sodar`), a frame (`ep2.adtrafficquality.google/sodar/sodar2/257/runner.html`) and a pixel (`ep1.adtrafficquality.google/pagead/sodar`). The browser console refused each one, so `https://*.adtrafficquality.google` is now in script-src, connect-src, img-src and frame-src. `https://fundingchoicesmessages.google.com` is in all four too, because the AdSense tag pulls the certified consent message from it. After that the live page loads with **no console errors**.

**Verified on the live site, 2026-12-15**

| Page | Ad code | Slot |
|---|---|---|
| `/` | yes | 7443465928 |
| `/guides/` | yes | 7443465928 |
| `/guides/common-json-errors/` | yes | 5967053523 and 2191139244 |
| `/tools/json-formatter/` | **none** | — |
| `/privacy/` | **none** | — |

The site is not approved yet, so Google marks the unit `unfilled` and the house card ("From DevPenh") takes its place. That is the intended fallback and it renders cleanly.

**The consent message did not appear while testing from Cambodia.** Google's AdSense tag only asks for the consent message when the visitor is in the EEA, the UK or Switzerland; the loader is not fetched otherwise. `?fc=alwaysshow&fctype=gdpr` reached Google's servers (it appears in the ad request URL) but the message still did not render, so the region check is on Google's side of the loader, not in the page. To see the message, open devpenh.com from a European network or set the location in the browser's developer tools.
