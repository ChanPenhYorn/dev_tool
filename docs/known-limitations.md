# Known Limitations

## Product

- **Personal subdomain.** The site (brand: DevPenh) runs on tool.yornchanpenh.com. Moving to a dedicated domain later needs 301 redirects to keep search rankings.
- **Contact is a domain address.** `/contact/` shows `contact@yornchanpenh.com` (set through `NEXT_PUBLIC_CONTACT_EMAIL` in the deploy script). Delivery depends on the Cloudflare Email Routing rule, which is not verified from this repository.
- **Nine guides.** The content calendar lists more topics.
- **AdSense is in review, not approved.** The site was added as the root domain `yornchanpenh.com` on 2026-10-29 (AdSense rejects subdomains) with publisher `ca-pub-8314443080279132`. The code path is implemented but off until an approved account provides three ad unit IDs and a certified CMP is live. Google supports only a strict nonce CSP for AdSense; a static export cannot issue one, so a Google-host allowlist is used while the flag is on.
- **Adsterra is off.** The live site shows no ads since 2026-10-29: creatives included a fake download button and an adult dating banner. Deploy defaults to ads off.

## Tools

- **JSON repair:** best effort. Dart map output loses type information, so number-like values become numbers. A value that itself contains `, something: ` is split as if a new key started there. Values containing `{`, `}` or `]` can confuse the Dart parser. jsonrepair may fill missing values with `null` or close brackets where the original intent was different. Repair is offered only after validation fails.
- **JSON formatter:** integers beyond 2^53 are rounded (warned, not fixed). Duplicate keys keep the last value. Comments, trailing commas and other JSON5 syntax are rejected rather than repaired. Processing runs on the main thread, so inputs of tens of megabytes can freeze the page briefly.
- **JSON diff:** arrays are compared by index, with no "ignore order" or move detection. The table renders the first 1,000 differences (the copied report includes all of them). Values are shown as single-line previews of up to 120 characters.
- **JWT decoder:** no signature verification by design, and no JWE decryption. The expiry check uses the device clock.
- **URL encoder:** UTF-8 only; legacy charsets such as Latin-1 cannot be decoded. The URL parser requires absolute URLs.
- **Timestamp converter:** millisecond precision (µs/ns truncated). Auto-detection is reliable roughly for 1973–5138. Date input accepts ISO 8601-style formats only. Relative times are approximate. Leap seconds are not represented.

## Technical

- **CSP needs `'unsafe-inline'` for scripts** because of Next.js's inline hydration payload. The `<meta>` CSP appears after a few `<link>`/`<script>` tags that Next.js hoists into `<head>`; those are same-origin and allowed by the policy anyway.
- **`frame-ancestors` is not in the CSP** (not allowed in `<meta>`). `X-Frame-Options: DENY` in `_headers` covers framing only on hosts that read `_headers`.
- **ESLint 9.39.5** is flagged as no longer supported by npm. `eslint-config-next` 16.4.2 still uses it. Five high-severity advisories exist in the dev-only lint toolchain (not shipped).
- **TypeScript 5.9**, while 7.0 is available; waiting for Next.js support.
- **No Playwright tests**, no Lighthouse measurement, and no Safari/Firefox or real-device testing yet.
- **Ad blockers hide the ad units.** This is by design: the site does not proxy or disguise ad scripts to defeat blockers. The slot shows a "From DevPenh" card instead. A visitor who wants the ads can allow them for this site in the blocker.
- **Unverified CSP header finding:** see testing-report.md.
