# Ad Monetization

Date checked: 2026-10-23. Owner: research track (spec section 7).

**Status (2026-10-23):** the owner chose **Adsterra**. Site `tool.yornchanpenh.com` was added (category "Other", adult ads off) and approved, with three active units: Native Banner, Banner 300×250 and Banner 728×90. Their codes are in `ad-frame/public/index.html`, served from `ads.yornchanpenh.com`, which was also added to Adsterra as a website and approved (adult ads off). The owner saw the 300×250 banner fill on a tool page on an iPhone on 2026-10-23. Ads stay **off** until a build sets `NEXT_PUBLIC_ADS_ENABLED=true` and `NEXT_PUBLIC_AD_FRAME_ORIGIN` (section 6). AdSense: the owner started setup for publisher `ca-pub-2113285548164234`. The site carries the `google-adsense-account` meta tag (`src/app/layout.tsx`) and `public/ads.txt` for the ownership check. No AdSense ad code runs yet, and approval is not confirmed.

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
2. **Tool pages:** at most two ad units: one at the bottom of the page, below the tool card and its explanation, and on desktop one in the sidebar (owner decision, 2026-10-28). Keep at least one full section of content between the tool controls and any ad. **No ads on mobile above the tool.**
3. **Guide pages:** at most two in-content units, placed between sections. Never inside code blocks.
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

- [ ] Custom domain live over HTTPS (no free subdomain), owner has HTML access.
- [ ] All five tools work. No placeholder or "coming soon" pages are indexed.
- [ ] At least 6–10 original, tested guides published (see [content-calendar.md](content-calendar.md)). This is an internal target, not a Google rule.
- [ ] `/about`, `/contact` (working method), `/privacy` (with ad-cookie disclosures), `/terms` published and linked from the footer.
- [ ] Clear navigation, sitemap submitted in Search Console, pages indexed, no crawl errors.
- [ ] Some organic traffic visible in Search Console. Google publishes no minimum. Real usage reduces "low value content" risk [assumption].
- [ ] Ad slots designed per section 3 and reviewed on mobile.
- [ ] CMP configured for EEA, UK and Switzerland.
- [ ] `ads.txt` prepared (served from the site root) for after approval.
- [ ] Owner is 18+, payment profile name matches the bank account, postal address can receive the PIN letter.
- [ ] Owner has read the Program policies and agreed never to click own ads or ask others to.

## 6. Adsterra integration

Account: https://beta.publishers.adsterra.com/websites (owner's publisher account).

### Formats

- **Used:** Banner 728×90 and 300×250 (tool pages, between guide sections, homepage and guide index), Native Banner (guide pages, after the article).
- **Not used:** Popunder, Social Bar, interstitials and in-page push. They are pop-up or floating formats and break the house rules in section 3.

### How it works

- `src/components/AdSlot.tsx` renders a labelled, space-reserving slot. It renders nothing unless the build sets `NEXT_PUBLIC_ADS_ENABLED=true` and `NEXT_PUBLIC_AD_FRAME_ORIGIN` (`src/lib/ads.ts`).
- Placements (`adUnitFor` in `src/lib/ads.ts`, updated 2026-10-28):
  - **Tool pages:** a banner at the bottom of the page at every width, and on desktop (1024px and up) also a 300×250 banner in the sidebar, below the related guides and tools lists. The owner asked for the bottom banner on every tool page on 2026-10-28.
  - **Guides:** a banner before the middle `h2` of any guide with four or more sections (all guides as of 2026-10-28), plus the native unit after the article. That is the two allowed by rule 3, and the inline unit always sits between sections, never inside a code block.
  - **Homepage and `/guides/`:** one banner at the bottom. `/tools/` has none, because it is little more than a list of links and AdSense does not allow ads on pages without publisher content.
  - Legal, contact, support and 404 pages have none.
- Each unit loads `https://ads.yornchanpenh.com/?unit=<name>` in an iframe. The frame is a separate Worker (`ad-frame/wrangler.jsonc`, static file `ad-frame/public/index.html`). Because it is a different origin, the same-origin policy keeps ad code away from tool input, the parent DOM and the tool pages' `localStorage`. The sandbox includes `allow-same-origin`, so the frame keeps its own cookies and storage and Adsterra can fill normally. The slot refuses to load if the frame origin equals the page origin (`isSeparateAdOrigin`).
- Before 2026-10-23 the frame was same-origin (`/ads/frame/`) and sandboxed without `allow-same-origin`. Its opaque origin made `document.cookie` throw, and the Adsterra scripts read cookies without catching errors, which plausibly explains empty slots. The cookie error is verified from the script source; that it stopped ads is **[unconfirmed]**.
- The parent CSP adds `frame-src <frame origin>` only when ads are on. The frame sends `Content-Security-Policy: frame-ancestors https://tool.yornchanpenh.com http://localhost:3000` (`ad-frame/public/_headers`), and posts messages only to those origins.
- The frame reports `loaded` once its page has at least 20px of visible content, or `failed` if the script errors or nothing renders within 10 s. The slot hides on `failed`, or if no report arrives within 15 s of the frame loading. The slot then shows a small "From DevPenh" card with internal links, so a blocked or unfilled unit never leaves an empty box or a blank gap that looks like a broken page.
- Content blockers are not circumvented. The site does not proxy, rename or cloak ad scripts: that breaks Adsterra's tracking and terms, and it conflicts with the support page, which tells readers they may block ads. A visitor with a blocker sees the house card instead of an ad. To ask for ad-block recovery, use Adsterra's or AdSense's own anti-adblock feature rather than code in this repository.
- Native units report their height to the parent with `postMessage`. The parent accepts messages only from the frame origin and its own iframe, and clamps the height to 600px.
- Local test: build with `NEXT_PUBLIC_ADS_ENABLED=true NEXT_PUBLIC_AD_FRAME_ORIGIN=http://localhost:8788`, serve `out/` on port 3000 and `ad-frame/public/` on port 8788. Checked 2026-10-23 with a stub ad script: the stub rendered and could use cookies and `localStorage` but not the parent DOM; an empty stub hid the slot after 10 s.
- The frame has no `color-scheme` set, so in dark mode it has an opaque white background. Ad creatives are designed for light backgrounds, so this is left as is.

### Turning ads on

1. Done: site added and units created in Adsterra.
2. Done: keys and script URLs copied into `UNITS` in `ad-frame/public/index.html`.
3. Build with `NEXT_PUBLIC_ADS_ENABLED=true` (add it to the `deploy` script). `/privacy/` switches to its advertising text automatically.
4. Adsterra's script host returns HTTP 503 for requests from `localhost` (checked 2026-10-23), so fill can only be checked on the production domain after deploying.

### Open questions

- Fill of the 728×90 banner (desktop) and the Native Banner (guides) from `ads.yornchanpenh.com` **[unconfirmed]**. The 300×250 banner was seen filling on mobile on 2026-10-23, using the original unit codes.
- Ad quality: creatives seen on 2026-10-23 included a fake "DOWNLOAD" button and a "WATCH NOW!" clickbait banner. Whether Adsterra lets publishers block such categories **[unconfirmed]**; ask Adsterra support. AdSense reviews the whole site, including other networks' ads.
- Adsterra payout methods, thresholds and Cambodia support **[unconfirmed]**. Check the dashboard's payment settings.
- Adsterra's ad-quality and content policy for publishers **[unconfirmed]**.
- No certified CMP is integrated. EEA, UK and Swiss visitors get the privacy-policy disclosure only. This is a known compliance gap.
