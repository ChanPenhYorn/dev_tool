# Guide Rewrites for the Position 25–50 Pages — 2026-12-15

Work done on 2026-12-15, prompted by the Search Console table in
`TRAFFIC_ANALYTICS_OPTIMIZATION.md` §7: four guides get impressions but sit
at position 25–50. Every number below was measured.

## 1. What was measured before the change

Search Console, devpenh.com property, last 28 days to 2026-12-05 **(measured
2026-12-07)**:

| Page | Clicks | Impressions | Position |
| --- | ---: | ---: | ---: |
| `/guides/common-json-errors/` | 2 | 245 | 24.6 |
| `/guides/validate-json-schema-ajv/` | 1 | 110 | 29.9 |
| `/guides/url-encoding-explained/` | 0 | 70 | 49.2 |
| `/guides/jwt-expiration-exp-iat-nbf/` | 0 | 71 | 56.1 |

The reference page is `/guides/flutter-json-type-errors/`, which sits at
position 8.1 with 174 impressions. Its pattern is the one copied here: the
exact error message or the exact question in the first heading, the answer in
the first paragraph, then the detail.

Live visible-word counts before the change **(measured 2026-12-15)**:
`common-json-errors` 1,486 · `validate-json-schema-ajv` 2,580 ·
`url-encoding-explained` 1,255 · `jwt-expiration-exp-iat-nbf` 1,377.

Title lengths before the change: 65, 72, 63 and 53 characters including the
` | DevPenh` suffix. Two were over the ~60 target.

## 2. What changed

| Page | Title before | Title after | Words after | FAQPage |
| --- | --- | --- | ---: | --- |
| `common-json-errors` | JSON.parse Errors: Unexpected Character and Other Fixes | JSON.parse Errors: Unexpected Character and Fixes | 1,927 | yes |
| `validate-json-schema-ajv` | Ajv: Validate JSON Schema in JavaScript (npm, Formats, Errors) | Ajv: Validate JSON Schema in JavaScript with npm | 2,880 | yes |
| `url-encoding-explained` | URL Encoding: Query Parameters and Special Characters | URL Encoding: How to Encode Query Parameters | 1,667 | yes |
| `jwt-expiration-exp-iat-nbf` | JWT Expiration Time: Check exp, iat and nbf | JWT Expiration Time: How to Check exp, iat and nbf | 1,727 | yes |

Each page now opens with a **Short answer** section before any detail:

- `common-json-errors`: a table of the eight V8 messages, their cause and the
  fix, and the rule for reading the reported position.
- `validate-json-schema-ajv`: the five lines that work, plus the
  problem-to-fix table that was at the bottom of the page.
- `url-encoding-explained`: which function to use for each job, plus the three
  questions people ask most: `%20` vs `+`, whether a dash needs encoding, and
  why a plus sign became a space.
- `jwt-expiration-exp-iat-nbf`: the two lines that answer the question
  (`exp` is seconds, compare with `Date.now() / 1000`), plus a
  question-and-answer table.

New shared component `src/components/GuideFaq.tsx`, with a colocated test. It
publishes the guide's questions as `FAQPage` structured data, the same way
`src/components/ToolFaq.tsx` already did for every tool. Four guides are in
the registry: the four above. The test asserts that the set of guides with a
FAQ and the set in `GUIDES` stay in step, so a guide cannot silently lose its
questions.

## 3. Claims checked on a real runtime

Everything new was run before publishing, in `/tmp/devpenh-verify` on Node.js
22.23.4 with `ajv` 8.20.0, `ajv-formats` 3.0.1 and `jsonwebtoken` 9.0.3, and
on Python 3.14.3.

| Claim | Check |
| --- | --- |
| The error position points at the mistake for a single quote, unquoted key, comment or second document, and one character after it for a trailing comma or a bad escape | Node.js `JSON.parse` on eight inputs; the message and the reported index compared with the input |
| `encodeURIComponent("my-file_name.v2")` returns the input unchanged | Node.js and Python `quote(..., safe="")` |
| `encodeURIComponent("+1 555")` gives `%2B1%20555` | Node.js and Python |
| `new URL(...).searchParams.set(...)` produces `?q=red+shoes+%26+socks&tag=c%2B%2B` | Node.js |
| `new URLSearchParams("q=a+b").get("q")` is `"a b"` and `q=a%2Bb` is `"a+b"` | Node.js |
| `decodeURIComponent("100%")` and `decodeURIComponent("%C3")` both throw `URIError: URI malformed` | Node.js |
| `encodeURIComponent(encodeURIComponent("café"))` is `caf%25C3%25A9` | Node.js |
| Ajv reports `must have required property 'nickname'` for the sample, and the five errors with `allErrors: true` | Ajv 8.20.0 |
| `ajv.errorsText(...)` produces the one-line summary shown | Ajv 8.20.0 |
| `exp - Math.floor(Date.now() / 1000)` is 300 for a five-minute token | jsonwebtoken 9.0.3 |
| `expiresIn: "15"` gives `exp === iat` (15 ms, rounded down) | jsonwebtoken 9.0.3 |
| `jwt.sign(..., { expiresIn: -1 })` throws `TokenExpiredError` with an `expiredAt` date | jsonwebtoken 9.0.3 |
| `notBefore: "1h"` throws `NotBeforeError` with a `date` | jsonwebtoken 9.0.3 |
| A token signed without `expiresIn` has no `exp` claim | jsonwebtoken 9.0.3 |

One wording correction came out of this: the first draft of the
`common-json-errors` opening said the error is "one character earlier than it
says". The measurements do not support that. It points **at** the offending
character for a single quote, an unquoted key, a comment or a second
document, and one character **after** it for a trailing comma or a bad escape.
The published text says that.

## 4. Changes in the repository

| Change | Files |
| --- | --- |
| Shared guide FAQ component with FAQPage data | `src/components/GuideFaq.tsx`, `src/components/GuideFaq.test.tsx` |
| Answer-first opening on four guides | `src/app/guides/common-json-errors/page.tsx`, `src/app/guides/validate-json-schema-ajv/page.tsx`, `src/app/guides/url-encoding-explained/page.tsx`, `src/app/guides/jwt-expiration-exp-iat-nbf/page.tsx` |
| Titles, descriptions and `updated` dates | `src/lib/site.ts` |
| The guide-directory test reads titles from the registry instead of hard-coding them, so a title change does not need a test edit | `src/components/GuideDirectory.test.tsx` |

Not changed: the ad state. `NEXT_PUBLIC_ADS_ENABLED=false`, AdSense off and
the ad frame paused. Verified on the live site after the deploy: no
`adsbygoogle`, no `ads.devpenh.com`, no Adsterra script on any page.

## 5. Tests

`npm run check` passed on 2026-12-15 **(measured)**: Prettier, ESLint, `next
typegen` + `tsc --noEmit`, Vitest and the production build.

- **Vitest: 41 files, 521 tests passed** (baseline was 40 files, 516 tests).
- **ESLint: clean. Typecheck: clean. Production build: clean**, 59 routes.

New tests: the guide FAQ renders and publishes FAQPage data (4), the four
rewritten guides have questions (1), the FAQ registry and `GUIDES` agree (1).

Live checks after the deploy **(measured 2026-12-15)**: all four pages return
200; the visible-word counts and title lengths are the ones in section 2; each
page has exactly one real `FAQPage` JSON-LD script (the second match is the
Next.js flight payload, which is noindexed); the homepage, `/tools/`,
`/guides/`, `/about/`, `/contact/`, `/terms/`, a tool page and a guide page
still return 200; a missing URL still returns 404.

## 6. What to check next

Read Search Console in 28 days (about 2027-01-12) and compare clicks,
impressions and position for these four pages against the table in section 1.
Three things changed at once — the title, the opening and the structured data
— so a single reading cannot separate them. If position moves but clicks do
not, the title is the next thing to change.
