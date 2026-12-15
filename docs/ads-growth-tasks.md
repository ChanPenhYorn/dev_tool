# Ads Growth Tasks

Date: 2026-11-04. Ordered by expected impact. Code work and owner/account work are separated. Do not deploy without owner approval.

## P0 — this week

### 1. Confirm CMP, then decide AdSense state

- [x] **Owner: create the European regulations message in `pub-2113285548164234`.** **Draft created 2026-12-15. NOT PUBLISHED — the owner still has to publish it.**
  - **Live draft:** "DevPenh consent", English (en), site devpenh.com, status **Draft**, last modified Dec 15, 2026. It appears in Privacy & messaging → European regulations → Messages. Reopening it shows every value persisted.
  - **What is set:** site devpenh.com with site name "DevPenh" and privacy policy `https://devpenh.com/privacy/`; a 1200x240 (5:1) logo rendered from `public/icon-512.png` with the site's own colours and tagline; Consent **On**; Manage options **On**; **Do not consent On** for all 32 countries; Close (do not consent) **Off**; Optimize consent message **On**; Standard message (blocking).
  - **The "Do not consent" control is a per-country list, not a simple On/Off dropdown.** Clicking it opens a panel of 33 switches (one "for all regions" plus 32 countries) and a **Confirm** button. The dropdown-looking trigger was actually that country panel, which is why clicking "On" in it appeared to do nothing. The header switch turns all of them on at once.
  - **Why "Do not consent" is On:** Google requires the three-button message (Do not consent / Consent / Manage options) for IAB TCF compliance. The panel's own note says the button "may lead to lower consent rates", but without it the message is not TCF-compliant, and the control is marked **Required** — the form refuses to publish with it empty.
  - **Close (do not consent) is Off** deliberately: it adds a close icon that dismisses the message. The "Do not consent" button already gives users a one-click decline, so the close icon is redundant and invites an accidental dismissal.
  - **Still to do (owner):** click **Publish**. Google shows the tag to paste into the page; the repo already has `NEXT_PUBLIC_ADSENSE_CMP_ENABLED` for it. The message only appears where Google's ad tag runs, so nothing shows on devpenh.com until `NEXT_PUBLIC_ADSENSE_ENABLED=true`.
  - The message is Google's own certified CMP, so it needs no third-party vendor and no card.
- [x] Owner: open AdSense → Privacy & messaging → GDPR message. Confirm a certified message is live for EEA, UK and Switzerland. Done 2026-11-05: the existing Google CMP message in AdSense → Privacy & messaging → European regulations (published for `yornchanpenh.com` on 2026-10-29) now also covers `devpenh.com` (site name DevPenh, privacy policy `https://devpenh.com/privacy/`, existing DevPenh logo). Choices: Consent, Do not consent, Manage options; English; "Optimize consent message" left on. Status Published, Last modified 2026-11-05. Google says it can take up to an hour to show. It only appears where Google's ad tag runs, so nothing shows on devpenh.com until AdSense is enabled. — **Superseded 2026-12-15: that message was in the closed account, not this one. See the item above.**
- [x] Deploy defaults changed to `NEXT_PUBLIC_ADSENSE_ENABLED=false` and `NEXT_PUBLIC_ADSENSE_CMP_ENABLED=false` until the CMP is verified. Done 2026-11-04.
- [ ] If the message is live and AdSense is approved, set both flags back to `true` and record the date checked here.
- [x] **Check the account and site state in `pub-2113285548164234`.** Checked 2026-12-15:
  - **Sites page:** `devpenh.com` — Approval status **Getting ready**, Status details **—** (no new rejection reason), Ads.txt **Authorized**, last updated Dec 10, 2026. So the site is not currently rejected, but it has not been approved either. There is no "Resubmit" button on this page, which is what a rejected site shows.
  - **Privacy & messaging:** "Getting your site ready to show ads" — *Your profile is complete* ✓, *Ads settings confirmed* ✓, *Thanks for connecting the site* ✓. All account-side steps are done except the consent message above.
  - **The account itself is Open with no warnings.** It is the same account the site was moved to on 2026-12-01.
  - **Implication:** the blockers are the consent message and the review decision, not the account. Nothing else in the account needs fixing.

Why: `package.json` now defaults both flags to `false`. AdSense is not approved, and the privacy page says a consent message appears. Do not serve Google ads without a live CMP in the required regions.

Files: `package.json`, `src/lib/ads.ts`, `src/app/privacy/page.tsx`, `docs/ad-monetization.md`.

Done when: the production build matches the real CMP/approval state, and this document records which one is true.

### 2. Confirm Adsterra fill on the new domain

- [ ] Owner: open a tool page, a guide and the homepage on a phone using mobile data, not the work machine.
- [ ] Check Adsterra → Websites → `devpenh.com` → each unit for impressions.
- [ ] If units stay at zero, create new units under `devpenh.com` and replace the keys in `ad-frame/public/index.html`.

Why: the owner’s work machine intercepts ad requests, so empty slots there prove nothing. The new `devpenh.com` units had unconfirmed fill on 2026-11-04.

Files: `ad-frame/public/index.html`.

Done when: each used unit has at least one real impression from a phone on mobile data.

### 3. Run one network during review

- [x] Owner: choose the review network. **2026-11-05: AdSense rejected the site ("Meet AdSense program policies", no specific reason given). Owner chose to reapply with Adsterra off; `package.json` deploy default is now `NEXT_PUBLIC_ADS_ENABLED=false`.**
  - **2026-11-17: second rejection.** Email "Action needed: Your AdSense application"; the AdSense home page (checked 2026-11-18) shows "Your account wasn't approved" with only "Meet AdSense program policies" and a Resubmit button, no specific reason. Checked the same day: `devpenh.com/ads.txt` and the `google-adsense-account` meta tag are correct, about/privacy/contact/terms/guides return 200, Googlebot and Mediapartners-Google get 200, no ad network is enabled, tool pages have roughly 450–2,200 visible words and guides 800–2,400. `reviewivy.devpenh.com` (separate project) already loads the AdSense script, and `wheelbloom.devpenh.com` shares the root domain; whether they affect this review is unconfirmed: Google's help pages say "We review your entire site" (https://support.google.com/adsense/answer/7584263) but do not say whether subdomains count as part of the site. Resubmitted 2026-11-18 at the owner's request, with no site changes; AdSense home now shows "Getting your site ready to show ads" for devpenh.com. Subdomains left as they are, because no effect on the review was confirmed.
  - **2026-11-26: third rejection** after the 2026-11-18 resubmission. AdSense home again shows only "Your account wasn't approved / Meet AdSense program policies" with a Resubmit button and no specific reason; not resubmitted. Findings the same day:
    - **Second AdSense account.** The owner's other Google account holds a second AdSense account, `pub-2113285548164234` (the ID once committed here by mistake), status **Open**, no active products, and its Account information page says "You can't currently close this AdSense account". Google's help says "AdSense policies only allow one AdSense account per publisher" and that the duplicate must be closed (https://support.google.com/adsense/answer/9729). Whether this caused the rejections is unconfirmed, since Google gave no reason, but it is a documented policy breach. Owner action: close `pub-2113285548164234` (Account → Settings → Account information → Close account; https://support.google.com/adsense/answer/9914 lists the blockers: unverified personal information, payment holds, tax notices, linked Ad Manager), then resubmit from `pub-8314443080279132`. No AdMob account exists on that Google account (AdMob opened its sign-up page).
    - **Closure requested 2026-11-26.** The close option on `pub-2113285548164234` is only a link to the help article: closing is blocked. That account's Verification check page says identity can be verified only "once your earnings reach the verification threshold", and it has $0. AdSense "Contact us" offered only the Help Community, so the owner posted https://support.google.com/adsense/thread/479129171 asking Google to close the duplicate. **Thread removed 2026-11-26:** a Google Support Community email said the post was removed under the "Irrelevant Content" policy after user reports or automated detection, as a "permanent action taken globally". The duplicate is still open, and no other route to Google has been confirmed yet. Do not repost the same request in the Community. Checked the same day from `pub-8314443080279132` (Help → Contact us → "Account closure"): the only contact option is the Community, so no direct route to Google exists from either account. The devpenh.com review started on 2026-11-18 is still pending (home shows "Getting your site ready to show ads"), so there is nothing to resubmit now; the duplicate stays open and its effect on this review is unknown. Resubmit from `pub-8314443080279132` only after the closure is confirmed.
    - **Adsterra still reachable on the domain.** With ads off on `devpenh.com`, `https://ads.devpenh.com/?unit=<name>` still loaded Adsterra (`bauval.org`) scripts. The frame now has `PAUSED = true` in `ad-frame/public/index.html` and renders nothing; deployed and checked in Chrome (no Adsterra script, empty page). Set it to `false` to serve Adsterra again.
    - **reviewivy AdSense removed (owner request).** `reviewivy.devpenh.com` loaded the AdSense script, three ad units (slots `5577308384`, `4718863146`, `4519552592`) and the `google-adsense-account` meta tag with `ca-pub-8314443080279132`. Its source is not on this machine, and the `reviewivy-site` Worker serves HTML straight from static assets, so its code cannot change the pages without re-uploading the assets. Instead a new Worker, `reviewivy-proxy`, now owns the `reviewivy.devpenh.com` custom domain. It forwards every request to `reviewivy-site` through a service binding and uses HTMLRewriter to remove the loader, the `<ins class="adsbygoogle">` units and the meta tag. `reviewivy-site` runs its original version (`8f8db36b`), and its D1 analytics, `/api/*` routes, cron and assets work as before. Checked with curl: no AdSense markup on `/`, 404 page 404, `/api/stats` 401, `/api/collect` 204 (that check wrote one test pageview, path `/__claude-check`, to the D1 table), CSS assets 200. **Undo:** attach the `reviewivy.devpenh.com` custom domain back to `reviewivy-site` (Workers → reviewivy-site → Domains, or a PUT to `/workers/domains` with `override_existing_origin`), then delete `reviewivy-proxy`.
    - Still open: `wheelbloom.devpenh.com` shares the root domain (separate project, no AdSense code found). Crawlers (`Mediapartners-Google`, Googlebot, AdsBot) get 200 on the main site; `ads.txt` and the verification meta tag are correct.
    - **2026-12-01: Adsterra back on (owner decision).** The owner paused AdSense efforts rather than resubmit while the duplicate account stays open. `PAUSED = false` in `ad-frame/public/index.html` and the deploy default is `NEXT_PUBLIC_ADS_ENABLED=true` again. AdSense stays off. Before any future AdSense resubmission, set both back (Adsterra off, frame paused).
    - **2026-12-01: moved the site to the first account (owner request).** `pub-2113285548164234` (REDACTED_PERSONAL_ACCOUNT) turned out to be an AdMob-linked AdSense account (signup page: "Publisher products: AdMob"), not a blocked one: status Open, no warnings. It was upgraded through adsense.google.com/start with devpenh.com; payment info carried over. devpenh.com now serves `ca-pub-2113285548164234` in the meta tag and `ads.txt`, and the site is verified in that account (meta tag). The old AdSense slot IDs belonged to `pub-8314443080279132`, so the deploy no longer defaults them. Adsterra is off again (`NEXT_PUBLIC_ADS_ENABLED=false`, frame `PAUSED = true`) for the review. Still to do: close `pub-8314443080279132` (REDACTED_PERSONAL_ACCOUNT) so only one account remains, set up the consent message in the new account before turning AdSense on, then request review.
    - **2026-12-01, later: second account closure and review.** The owner clicked "Close my account(s)" for `pub-8314443080279132` (Claude's click was blocked by the permission classifier). Checked right after: its Account information page still says "Account status Open" and "You can't currently close this AdSense account", so whether the closure went through is unconfirmed; check that page again in a few days. Review requested for devpenh.com in `pub-2113285548164234` the same day; status **Getting ready**. Before turning AdSense on after approval: create the GDPR consent message in this account (the old one lived in the closed account), create new ad units, and set the slot env vars.
  - **2026-12-10: fourth rejection, first specific reason: "Low value content".** Email "You need to fix some issues before your site is ready for AdSense" at 9:21 AM for the review requested 2026-12-01 in `pub-2113285548164234`. The AdSense Sites page (checked the same day) shows devpenh.com: Approval status "Needs attention", Status details "Low value content", ads.txt "Authorized". Google's guidance: https://support.google.com/adsense/answer/105829. Content audit the same day (built `out/`, visible words after stripping script/style/svg): `/tools/` 283, contact 141, terms 265, about 274, homepage 730 (mostly link lists); weakest tool pages base64-encoder 678, svg-to-flutter 719, flutter-box-shadow 756, url-encoder 768, flutter-color 795; guides 727–2,273. Tool pages and guides are dense and version-checked already, so the changes targeted the thin pages: `/tools/` index gained category explanations and a how-they-work section, the homepage gained "What you can do here" and "How these tools are built" prose sections, about gained a how-tools-and-guides-are-checked section, terms gained input/output ownership, site content, and advertising/affiliate sections (updated 2026-12-10), contact gained what-to-write-about and what-happens-next sections, and the base64 and URL encoder pages gained a where-Base64-shows-up/not-compression section and a must-escape-characters table. Ads stay off (`NEXT_PUBLIC_ADS_ENABLED=false`, frame `PAUSED = true`); deploy the new content, then request review again in `pub-2113285548164234`.
  - Reapplying to AdSense: turn Adsterra off for the review build.
  - Staying on Adsterra: keep AdSense off.
- [x] Record the decision in `docs/ad-monetization.md`.

Why: Google holds the publisher responsible for every network on the site. Adsterra creatives seen earlier included a fake download button and an adult dating banner. Running both also makes it unclear which network earns.

Done when: only one network is enabled in the production build during any AdSense review.

### 4. Block bad Adsterra categories

- [ ] Owner: in Adsterra, block adult, dating, fake download, malware and deceptive-button categories where the dashboard allows it.
- [ ] Check the live creatives after the change.

Why: bad creatives hurt trust and AdSense review. This does not require code.

Done when: the blocked categories are listed in `docs/ad-monetization.md` with the date checked.

### 5. Fix the four pages that already have search demand

- [x] `timestamp-converter`: add “POSIX” to the title and H1, and add a short “POSIX timestamp vs Unix timestamp” section. Done 2026-11-04.
- [x] `flutter-json-type-errors`: put the exact error text in the title or H1. Done 2026-11-04.
- [x] `common-json-errors`: add exact `JSON.parse` error strings and before/after fixes. Done 2026-11-04; messages checked with Node.js 20.20.0.
- [x] `json-to-dart` and `json-to-dart-null-safety`: strengthen internal links between the tool, the guide and the Flutter error guide. Done 2026-11-04.

Files: `src/lib/site.ts`, `src/app/tools/timestamp-converter/page.tsx`, `src/app/guides/common-json-errors/page.tsx`, `src/app/guides/flutter-json-type-errors/page.tsx`, `src/app/guides/json-to-dart-null-safety/page.tsx`.

Done when: the changed pages pass `npm run check`, and each target query appears once in the visible title/H1 or opening paragraph without keyword stuffing.

### 6. Get the new domain indexed

- [ ] Owner: in Search Console, request indexing for the remaining pages in batches (about 10 per day).
- [ ] Owner: submit `https://devpenh.com/sitemap.xml` to Google and Bing.
- [ ] Code: keep the 33-URL sitemap and the 301 from the old host working.

Done when: Search Console shows the sitemap accepted and the page count is no longer “Discovered — currently not indexed” for the main tool and guide pages.

### 7. Split ad units by placement — blocked by Adsterra

- [x] Code: pass the placement to the frame and support a per-placement key with fallback to the shared unit. Done 2026-11-04.
- [x] Owner: checked the Adsterra dashboard. **One unit per size per website.** `728x90`, `300x250` and `Native Banner` already exist under `devpenh.com` and cannot be duplicated, so the planned per-placement split is not possible on Adsterra.
- [x] Owner: created `160x600_1` (key `14d4b03f724306e688a333d29045371f`) for the desktop tool sidebar. The sidebar now uses this unique size, so its statistics are separate.
- [ ] Later: use separate AdSense slot IDs for `page`, `guide` and `inline` after approval. Those slots do support separate reporting.

Why: the shared banner units still hide which placement earns. Adsterra cannot fix that; AdSense can later.

Done when: reporting separates at least the sidebar (done) and, after AdSense approval, the content placements.

## P1 — next 2–4 weeks

### 8. Publish one guide per week in the existing clusters

Choose from real Search Console impressions, not a generic list:

- JSON: exact `JSON.parse` errors, JSON null vs missing, large API responses.
- Flutter: JSON to Dart from an API response, `freezed` vs `json_serializable`, nested JSON parsing.
  - [x] `Flutter JSON Serialization: json_serializable vs freezed` published 2026-11-04.
- API/auth: JWT `exp` and `iat`, 401 debugging, staging vs production response diffs.
- Utilities: Base64 vs Base64URL, POSIX vs Unix timestamps.

Each guide must link to at least one tool, link back to the pillar guide, and record the runtime used for tested code.

### 9. Deepen tool documentation

- [ ] Add “How to use”, one realistic example, limitations and a short FAQ to the thinnest pages first.
- [ ] Start with `timestamp-converter`, `url-encoder`, `base64-encoder`, `jwt-decoder` and `json-formatter`.
- [ ] Keep the tool above the docs. No ads inside the tool.

Why: tools barely rank; guides bring the impressions. Tool pages need more indexable, unique explanation.

### 10. Add internal links

- [ ] Pillar guide links to every tool and every guide.
- [ ] Each tool links to its two most relevant guides.
- [ ] Each guide links to the tool it demonstrates, using descriptive anchor text.
- [ ] Homepage links to the newest guide and the two strongest tools.

### 11. Distribution and links

- [ ] Cross-post one guide to dev.to with a canonical link back.
- [ ] Answer one relevant Stack Overflow question with a disclosed link to the tool.
- [ ] Add the live site and repository link to the GitHub README.
- [ ] Record referrers in `docs/traffic-analysis.md`.

### 12. Measure weekly

- [ ] Search Console: clicks, impressions, CTR and position by page and query.
- [ ] Adsterra: impressions, RPM and revenue by placement.
- [ ] Cloudflare Web Analytics: page views and referrers, with owner exclusion on.
- [ ] Update the table in `docs/traffic-analysis.md`; leave missing values blank.

## P2 — only after about 10k pageviews/month

- [ ] Reapply to AdSense with Adsterra off, CMP live, and more original content.
- [x] Add a 160×600 desktop sidebar unit. Done 2026-11-04.
- [ ] Compare sidebar RPM and Core Web Vitals after a week; remove it if it does not improve.
- [ ] Remove placements that earn nothing.
- [ ] Add disclosed affiliate links only where a guide already recommends the product.
- [ ] Revisit EthicalAds at 50k+ pageviews/month (published requirement).

## Do not do

- No popunder, Social Bar, interstitial or auto-refresh units.
- No more ad slots until traffic grows.
- No ad inside tool input, tool output or code blocks.
- No AdSense + Adsterra during an AdSense review.
- No deploying or creating accounts without owner approval.
