# Competitor Analysis

Date checked: **2026-10-23**. Owner: research track (spec section 2).

## Method and limitations

- **HTML source inspection.** Each homepage or tool page was fetched with `curl` using a desktop browser user agent. The raw HTML was searched for ad-network scripts (AdSense `adsbygoogle`/`pagead2`, Freestar, Publift, Quantcast CMP, consentmanager), `<form method="post">` (a sign of server round-trips) and the `viewport` meta tag (a basic mobile-readiness signal).
- **Page-text review.** Visible text was read with WebFetch, and privacy wording was quoted from the raw HTML where possible.
- **Not done.** Pages were not rendered visually. Screen position of ads relative to tool output was not observed, and no device testing was done. "Ad script present" means an ad library loads on the page. It does **not** mean an ad was seen inside the tool area.
- **No traffic data.** No traffic, ranking or revenue figures are given for any competitor. None were available from a verifiable free source.
- **Search results are not Google.** The WebSearch tool used for SERP sampling is not Google and is US-only. Its results show which kinds of sites compete, not actual Google rankings.

## Summary table

| Site | Tools relevant to MVP | Ad / CMP scripts found in HTML | Privacy / processing statement observed | Notable shortcomings observed |
|---|---|---|---|---|
| [jsonformatter.org](https://jsonformatter.org/) | JSON format/validate, tree, compare, many converters | Freestar, Google Publisher Tag (googletag), Quantcast CMP | "Your JSON Data gets validated in the browser itself." Also: "If JSON data is saved without login, it will become public." | Privacy claim covers only validation. Saved data is public by default. Page asks ad-blocking users to share. Marketing claims are unsubstantiated ("the only JSON tool…"). Copy has grammar errors. |
| [codebeautify.org/jsonviewer](https://codebeautify.org/jsonviewer) | JSON viewer and hundreds of tools | Freestar, googletag, Quantcast CMP (same stack as jsonformatter.org) | Not reviewed in detail | Same heavy ad stack as jsonformatter.org. |
| [jsonlint.com](https://jsonlint.com/) | Validator, formatter, JSONPath, compare, JWT decoder, tree, converters | None found | No privacy statement on the tool page, only a footer "Privacy" link | Does not say where parsing happens. Its "enter a URL" feature says it "will scrape it for JSON", which implies a fetch. Upsells a Mac app and Chrome extension, and the footer has a referral link to its host. Strong breadth (has JSONPath and compare), so feature gaps are not its weakness. |
| [jsondiff.com](https://www.jsondiff.com/) | Semantic JSON diff | AdSense (`adsbygoogle.js`) plus legacy Universal Analytics (`analytics.js`, UA-… property) | None | **No `viewport` meta tag**, so it renders as a desktop page on phones. Uses Universal Analytics, which Google retired in 2023, so the analytics code is likely stale. Plain 2010s-style UI. Source repo [zgrossbart/jdd](https://github.com/zgrossbart/jdd) (Apache-2.0) last pushed 2024-04-22. No options documented (array order, ignore keys). Accepts "an URL to JSON". |
| [semanticdiff.com/online-diff/json](https://semanticdiff.com/online-diff/json/) | JSON diff | Not inspected | Not inspected | Appeared in the SERP sample. Shows the JSON diff query has newer entrants. |
| [jwt.io](https://www.jwt.io/) (Auth0 / Okta) | Decode, verify, encode | No ad network scripts found. Uses Heap-style analytics attributes. | Private-key placeholder says "The key never leaves your browser." The page does **not** say whether the pasted *token* stays local. Its privacy notice mentions sharing personal information with third-party ad partners. | The tool page is also a sales funnel (ebook, "Create a free account", AI-skills promotion). Token-handling disclosure is incomplete. The /introduction page says tokens are credentials but gives no explicit "don't paste production tokens" warning. |
| [token.dev](https://token.dev/) (Okta developer) | JWT decode/encode, PASETO | Google Tag Manager (container ID looks like a placeholder, `GTM-TESTING`) | "Verification of the JWT is done in the browser only!" | No dedicated privacy statement. The operator is identified only by a footer link. |
| [jwt.ms](https://jwt.ms/) (Microsoft) | JWT decode with claim notes for Entra/AAD | None found | "Enter token below (it never leaves your browser)" | Good model for a clear inline privacy note. Claim notes are specific to Microsoft identity. |
| [urlencoder.org](https://www.urlencoder.org/) | URL encode (decoder is a sister site) | AdSense, Publift, googletag, CMP | Default mode is a **form POST to the server**. "Live mode" encodes in the browser "without sending any information to our servers". Says it does not keep or inspect data. | Server round-trip by default. Live mode is UTF-8 only. The decoder is on a separate domain ([urldecoder.org](https://www.urldecoder.org/) returned HTTP 403 to our fetch). Cookie notice for ad personalisation. |
| [base64encode.org](https://www.base64encode.org/) | Base64 (same operator pattern as urlencoder.org) | AdSense, Publift, googletag, CMP | Same form-POST pattern | Same as above. |
| [epochconverter.com](https://www.epochconverter.com/) | Timestamp conversion | AdSense, googletag | Says conversions run in the browser with JavaScript using the computer's settings | Very feature-complete: auto-detects s/ms/µs/ns, many date formats, about 20 language snippets, batch tool, localized versions. Hard to beat on features. Notes the browser DST caveat for historical dates. |
| [unixtimestamp.com](https://www.unixtimestamp.com/) | Timestamp conversion | Not inspected | Not inspected | Returned **HTTP 503** to two fetches on 2026-10-23, and the error body had no `viewport` tag. Possibly a reliability issue. Not confirmed beyond this date. |
| [it-tools.tech](https://it-tools.tech/) | 80+ tools in one SPA | None found in initial HTML | Not reviewed (client-rendered) | Open source under **GPL-3.0** ([CorentinTh/it-tools](https://github.com/CorentinTh/it-tools), last push 2026-10-22). Self-hostable and ad-free, so it is a strong "privacy-first toolbox" competitor. Content is thin per tool (little or no explanatory text), so it is weaker for long-tail SEO. |
| [transform.tools](https://transform.tools/) | JSON → TS/Go/Zod/etc. converters | None found | Not reviewed | MIT ([ritz078/transform](https://github.com/ritz078/transform)). Converters only, no formatter, diff or JWT. A possible later expansion area, not MVP. |
| [jsoncrack.com](https://jsoncrack.com/) | JSON graph/tree visualizer, formatter | None found | "it's processed only on your browser … without going into our servers" | Apache-2.0. Premium features moved to ToDiagram.com. Strong at visualization, so JSON visualization is not a gap to chase. |
| [jsonpathfinder.com](https://jsonpathfinder.com/) | JSONPath by clicking a node | None found | None observed | Single-purpose and minimal. JSONPath exists elsewhere, so it is a feature to include, not a niche. |
| [curlconverter.com](https://curlconverter.com/) | cURL → 30+ languages | None found | "We do **not** transmit or record the curl commands you enter…" | MIT ([curlconverter/curlconverter](https://github.com/curlconverter/curlconverter)). Excellent and free, so the cURL converter niche is effectively owned. |
| [regex101.com](https://regex101.com/) | Regex tester, 10 flavors, debugger, unit tests | None found (self-hosted analytics) | Not observed | Dominant feature set. The regex niche is not a realistic first target. |
| [crontab.guru](https://crontab.guru/) (Cronitor) | Cron expression explainer | No ad networks. Cronitor RUM script and A/B-tested Cronitor promotions. | None on page | Content is a funnel for Cronitor monitoring. Dialects such as Quartz (with a seconds field) were not documented on the captured page. Possible gap, unverified. |
| [freeformatter.com](https://www.freeformatter.com/json-formatter.html) | Many formatters | consentmanager.net CMP | Not determined | Not analysed further. |

## Name collision

Several products already use the "DevKit" name for developer utilities: [devkit.it.com](https://devkit.it.com/tool/url-decode/), [devkithub.nuxt.dev](https://devkithub.nuxt.dev/tools/json-format), an iPad app "[DevKit: JSON, JWT & Dev Tools](https://apps.apple.com/sa/app/devkit-json-jwt-dev-tools/id6754946567)", and DEV Community / Product Hunt projects. One of them, devkit.it.com, says its tools process input through a server-side API. **Recommendation:** treat "DevKit Tools" strictly as a working name and pick a distinct brand before buying a domain.

## Gaps a new site can realistically exploit

1. **Explicit, accurate data-handling statements on every tool.** Most competitors either lack one (jsonlint.com, jsondiff.com, crontab.guru) or cover only part of the processing (jsonformatter.org covers validation only, jwt.io covers the key but not the token). jwt.ms and curlconverter.com show this can be done in one line.
2. **No server round-trips.** urlencoder.org and base64encode.org POST input to the server by default. jsonlint.com and jsondiff.com fetch remote URLs. A static site with no fetch-by-URL feature can truthfully say "input is processed in this page only".
3. **A modern, mobile-ready JSON diff.** jsondiff.com has no viewport meta and an ageing codebase. Useful diff options (ignore array order, ignore keys, type-change highlighting, path list of changes) are not documented there.
4. **Ad hygiene.** Several JSON and encoder competitors load full header-bidding stacks (Freestar, Publift). Keeping ads out of the tool and output area, and limiting them to one or two units per page, is a usability differentiator. Whether competitors' ads sit inside tool areas was **not observed**.
5. **Tool plus explanation on one page.** it-tools.tech is ad-free and open source but has thin per-tool text. jwt.io mixes education with vendor marketing. Clear, vendor-neutral explanations next to each tool (for example, "decoding is not verification") fill that gap.

## Niches where incumbents are too strong for a first launch

- **Regex:** regex101.com (10 flavors, debugger, unit tests).
- **cURL conversion:** curlconverter.com (MIT, 30+ targets, client-side).
- **Cron:** crontab.guru, backed by a funded company (Cronitor).
- **Timestamp conversion, on features alone:** epochconverter.com is very complete. A timestamp tool still belongs in the MVP as a cheap companion for API debugging, not as the lead.
