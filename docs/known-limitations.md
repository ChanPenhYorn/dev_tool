# Known Limitations

## Product

- **Dedicated domain (2026-11-04).** The site (brand: DevPenh) runs on **https://devpenh.com**. It moved from `tool.yornchanpenh.com`, which 301-redirects to the same path on devpenh.com through a Cloudflare Redirect Rule (deployment-guide.md, "Migration").
- **Contact is a domain address.** `/contact/` shows `contact@devpenh.com` (set through `NEXT_PUBLIC_CONTACT_EMAIL` in the deploy script). Cloudflare Email Routing was enabled on 2026-11-04 and forwards it to the owner's verified inbox; the owner confirmed delivery with a test message on 2026-11-04.
- **Nine guides.** The content calendar lists more topics.
- **AdSense is not approved.** Applied for the root domain `yornchanpenh.com` with publisher `ca-pub-8314443080279132`; not approved as of 2026-11-03. A dedicated root domain (`devpenh.com`) was registered on 2026-11-04 so a re-review judges the tools and guides alone instead of the portfolio. The code path stays but is off by default.
- **Adsterra is on again (2026-11-03).** It was off from 2026-10-29 because creatives included a fake download button and an adult dating banner. Creative quality depends on the Adsterra dashboard filters.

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
