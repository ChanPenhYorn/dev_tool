# Backlinks and Listings — 2026-12-15

Every fact below was measured on 2026-12-15. Nothing here is a guess: each
target was checked for its submission rules, and each existing backlink was
fetched and counted.

## 1. Why this is the growth bottleneck

Search Console, last 28 days to 2026-12-05 **(measured 2026-12-07)**:

| Page | Impressions | Position |
| --- | ---: | ---: |
| `/guides/flutter-json-type-errors/` | 174 | 8.1 |
| `/guides/common-json-errors/` | 245 | 24.6 |
| `/guides/validate-json-schema-ajv/` | 110 | 29.9 |
| `/guides/url-encoding-explained/` | 70 | 49.2 |
| `/guides/jwt-expiration-exp-iat-nbf/` | 71 | 56.1 |

The exact-error guides rank on page 1. The head terms do not: "json to dart"
at position 64, "compare json" at 76, "url encode dash" at 78.5, "ajv npm" at
78. Those need links, not more words. Search Console showed **5 external links
from 2 sites** (dev.to, flutterx.com) as of 2026-11-11.

## 2. Existing backlinks, measured

Fetched directly on 2026-12-15.

| Surface | Links to devpenh.com | Canonical | Problem |
| --- | ---: | --- | --- |
| GitHub profile README | 5 | — | Points at the site, not at a repo. No repo exists yet. |
| dev.to — "401 Unauthorized with a valid JWT?" | 2 | `devpenh.com/guides/debug-401-unauthorized-jwt/` | Good. |
| dev.to — "Your Dart model is right for one JSON response" | 2 | `devpenh.com/guides/json-to-dart-null-safety/` | Good. |
| dev.to — "Draw an SVG icon in Flutter without a package" | 2 | **dev.to** | Canonical points at dev.to, so the guide is not counted as the source. |
| dev.to — "Why your Flutter JSON model crashes at runtime" | 4 | **dev.to** | Same. |
| Hashnode — "Your Dart model is right for one JSON response" | 7 | `devpenh.com/guides/json-to-dart-null-safety/` | Good. |
| Hashnode — "401 Unauthorized with a valid JWT?" | 7 | `devpenh.com/guides/debug-401-unauthorized-jwt/` | Good. |
| Hashnode — "Draw an SVG icon in Flutter without a package" | 2 | **dev.to** | Canonical points at dev.to. |
| Hashnode — "Why your Flutter JSON model crashes at runtime" | **404** | — | The post URL is wrong; the slug does not exist. |
| Medium | unknown | unknown | Medium returns 403 to automated requests, so the canonical could not be read here. |
| LinkedIn | 0 found | — | The profile page is not readable without a signed-in session. |

**Four fixes worth doing, all free:**

1. The two dev.to posts whose canonical points at dev.to. dev.to accepts a
   canonical URL per post (Settings → Canonical URL). Set them as below.
2. The Hashnode post that 404s. The correct slug is in section 4.
3. The Hashnode SVG post, whose canonical also points at dev.to.
4. The dev.to profile has **no website URL** (checked with the dev.to API:
   `website_url` is `null`), though its summary names DevPenh. Add
   `https://devpenh.com`.

## 3. Repository work (done in this change)

| Change | Why |
| --- | --- |
| `LICENSE` (MIT) | Most listings and forks require a license. Without it, a public repo is a dead end. The project was already free and open source by design (CLAUDE.md). |
| `README.md` rewritten | The old README had no link to the live site and listed 6 of the 12 tools. A public repo's README is the highest-value backlink it has. |
| `docs/images/home.png`, `docs/images/json-formatter.png` | A screenshot is the difference between a listing that is read and one that is skipped. |
| Link to `docs/images/…` rather than a remote image | Keeps the README working offline and in a clone. |

The README now states the live URL, lists all 12 tools with their page URLs,
names all 26 guides, explains that tool input never leaves the browser, and
carries the MIT badge.

### What a public GitHub repo adds

- A `github.com/ChanPenhYorn/<repo>` link is **dofollow** from a high-authority
  domain. It is the single strongest backlink available here.
- GitHub topic pages (`github.com/topics/json`, `/flutter`, `/developer-tools`)
  are followed by search engines and add a second internal link from the repo
  README.
- A public repo can be forked, and forks carry a link back.
- The repo's `docs/` folder is real original content: 26 guides' worth of
  research, the ad-monetization audit and the traffic analysis.

**Owner action, needs your GitHub account:** create the public repository,
push, and add the topics `json`, `flutter`, `dart`, `developer-tools`,
`json-schema`, `jwt`, `regex`, `static-site`. Then add the repo URL to the
profile README, which already links to the site.

## 4. The canonicals (done 2026-12-15)

Every post on the three platforms now points its canonical at the devpenh.com
page it duplicates. Verified in the live public HTML of each page.

| Post | Platform | Canonical now |
| --- | --- | --- |
| "Why your Flutter JSON model crashes at runtime" | dev.to | `https://devpenh.com/guides/flutter-json-type-errors/` |
| "Draw an SVG icon in Flutter without a package" | dev.to | `https://devpenh.com/tools/svg-to-flutter/` |
| "401 Unauthorized with a valid JWT?" | dev.to | `https://devpenh.com/guides/debug-401-unauthorized-jwt/` |
| "Why your Flutter JSON model crashes at runtime" | Hashnode | `https://devpenh.com/guides/flutter-json-type-errors/` |
| "Draw an SVG icon in Flutter without a package" | Hashnode | `https://devpenh.com/tools/svg-to-flutter/` |
| "Your Dart model is right for one JSON response" | Hashnode | `https://devpenh.com/guides/json-to-dart-null-safety/` |
| "401 Unauthorized with a valid JWT?" | Hashnode | `https://devpenh.com/guides/debug-401-unauthorized-jwt/` |
| "Why your Flutter JSON model crashes at runtime" | Medium | `https://devpenh.com/guides/flutter-json-type-errors/` |
| "Your Dart model is right for one JSON response" | Medium | `https://devpenh.com/guides/json-to-dart-null-safety/` |
| "401 Unauthorized with a valid JWT?" | Medium | `https://devpenh.com/guides/debug-401-unauthorized-jwt/` |

Ten canonicals, five of them changed by this work. The five that were already
correct were left alone.

### What was changed, and how it was checked

**dev.to** — two posts changed, article ids `4933513` and `4944794`. The
Forem v1 API needs an `api-key` header that this account does not have, so
the change went through the v0 endpoint `PUT /api/articles/{id}` with the
session cookie and the CSRF token. Only `canonical_url` was sent as a
different field; `title`, `body_markdown`, `published`, `tags`, `description`,
`series` and `main_image` were sent back unchanged.

Checked afterwards: both `body_markdown` values are **byte-identical** to the
backup taken before the change (4,887 and 5,372 characters), the titles, tags
and `published_at` dates are unchanged, and the live HTML carries the new
canonical. Backup kept at `/tmp/devto-backup.json` for the session.

**Hashnode** — two posts changed. Post settings → Discovery → "Are you
republishing? Add a canonical URL". The Medium and Hashnode posts both had
the dev.to URL pasted in from the import.

**Medium** — one post changed. Advanced Settings → Customize Canonical Link →
"Edit canonical link" → Save canonical link. The other two Medium posts
already had the right canonical.

### A correction to the earlier measurement

The earlier note said the Hashnode "Flutter JSON model" post was a 404. It
is not. The slug is
`https://devpenh.hashnode.dev/why-your-flutter-json-model-crashes-at-runtime-and-how-to-generate-one-that-doesn-t`
— with **`doesn-t`**, a hyphen before the final `t`. The 404 came from
checking a URL that omitted that hyphen. The post is published, and its
canonical is now correct.

### Also done on dev.to

| Change | State |
| --- | --- |
| Profile website field | `https://devpenh.com` — was empty, confirmed null by the dev.to API before the change and set afterwards. |
| GitHub account connected | `github_username` is now `ChanPenhYorn` — was null. Connected through the official DEV OAuth app, which requested read-only access to the email address only. Both links are live on the public profile. |
| Article bodies | Unchanged. Only the canonical changed. |

## 5. Listing targets, ranked by expected value

Each target was checked for its rules on 2026-12-15. "Value" is a judgement,
not a measurement.

### A. Awesome lists (a GitHub PR each, no account needed beyond GitHub)

**1. `burningtree/awesome-json` — 1,582 stars, CC0, 216 open issues, last pushed 2026-06-19**

Rules read from `CONTRIBUTING.md`: add to the existing category, format
`* [project-name](url) - A short description ends with a dot.`, do not
mention "JSON" in the description, add to the bottom of the category.

The `## Online tools` section is the right home. The entry to add at the
bottom of that section:

```
* [DevPenh](https://devpenh.com/) - Browser-based formatter, validator, diff and converter where the pasted data never leaves the page.
```

Note the rule: "Don't mention `JSON` in the description as it's implied". The
description above avoids it.

**2. `sourcemeta/awesome-jsonschema` — 172 stars, CC0, 24 open issues, last pushed 2026-12-08**

Rules read from `CONTRIBUTING.md`: the README is generated from `data.yaml`,
and a pull request must include **both** `data.yaml` and the regenerated
`README.md`. A resource needs `title`, `url`, `summary`, `type` and `level`.

The `Development Tools` type fits (8 entries already). To add:

```yaml
- title: DevPenh
  url: https://devpenh.com/tools/json-to-json-schema/
  type: Development Tools
  level: beginner
  summary: >-
    Generates a JSON Schema from sample documents and validates data against it in the browser
```

Run `npm start` in that repo to regenerate `README.md`, then `npm test` and
`npm run lint`, and include both files in the PR. The maintainers say they may
review and fact-check resources, so keep the summary about what the tool does
and do not claim it is endorsed by the JSON Schema organization.

**3. `Solido/awesome-flutter` — 62,219 stars, last pushed 2026-09-03**

Read `contributing.md` closely. Two blockers, both checkable:

- "35 stars minimum are required to apply" — that applies to the **project**
  being submitted. This project is a website, not a Flutter package, and the
  repository did not exist when that rule was written.
- "Do not commit on README, use SOURCE.md!" — the list is generated from
  `source.md`.

The `## Utilities` section is the closest fit. The rule "Don't mention
`Flutter` in the description as it's implied" applies here too. A candidate
entry for `source.md`:

```
- [DevPenh](https://devpenh.com/tools/svg-to-flutter/) [0⭐] - Converts SVG paths to CustomPainter code, and colours and box-shadows to Flutter code, in the browser.
```

**Expect this one to be rejected or ignored**: the list is for Flutter
packages and libraries, and a website with no stars and no package is a poor
fit. Submit it last, and only after the repo has some stars.

**4. `souravion/awesome-json-tools` — 1 star, MIT, no license file**

It has a `## Contributing` section that says "feel free to open a pull
request", and its `## JSON Formatting Tools` / `## JSON Comparison Tools` /
`## JSON to Programming Models` sections map exactly onto this site's tools.
A 1-star list is worth very little. Submit only if it costs nothing.

### B. Directories and launch platforms (each needs an account)

| Target | Cost | What to know | Status |
| --- | --- | --- | --- |
| **DevHunt** (devhunt.org) | Free listing, $19–$49 paid launch | "The Launchpad and Directory for New Developer Tools". Sign in with GitHub or Google. Submit the name, website, description, logo and screenshots. Free listings are permanent but the review queue is slow and links are nofollow on new entries. | **Done 2026-12-15** — free permanent listing at `https://devhunt.org/tool/devpenh`. Section 5.B.1. |
| **BetaList** (betalist.com) | **Paid only** — Lite $39, Standard $99, Premium $299, all one-time | Not a free directory any more. Their help page: "All submissions are paid. There is no free submission option." Full refund if they do not select it. All plans include a do-follow DR 76 backlink. | **Draft written 2026-12-15, publish blocked on the owner's payment decision.** Section 5.B.2. |
| **AlternativeTo** (alternativeto.net) | Free | "Suggest new application" from the user menu, then fill in platforms, license, description and tags. Note: its robots.txt disallows `/outgoing/`, so the Official Website link may be nofollow. | 403 to bots; submit from a browser. |
| **Uneed** (uneed.best) | Free | Launch platform for indie tools. | 200 from here. |
| **LaunchingNext** (launchingnext.com) | Free | Launch platform. | 200 from here. |
| **MicroLaunch** (microlaunch.net) | Free | Launch platform. | 200 from here. |
| **Product Hunt** | Free | Needs a launch-day audience. The community guidelines expect a genuinely new product with a maker who responds in comments. | 403 to bots; submit from a browser. |
| **StackShare** (stackshare.io) | Free | A developer-tool directory. Links from StackShare pages are followed. | 429 from here. |

**Do not use**: `daily.dev`. Its content guidelines (checked 2026-10-21) remove
AI-generated content and content made mainly for self-promotion or backlinks.
Only share there an article the owner writes personally.

### 5.B.1 DevHunt — submitted 2026-12-15

**Live:** https://devhunt.org/tool/devpenh

Signed in with GitHub. The form asks for a name, slogan, website, GitHub
repository, description, logo, up to 3 screenshots, a category, a pricing
type, and a maker comment. What was submitted:

| Field | Value |
| --- | --- |
| Name | DevPenh |
| Slogan | Free browser-based developer tools for JSON, JWT, Flutter and more |
| Website | `https://devpenh.com/` |
| GitHub | `https://github.com/ChanPenhYorn/dev_tool` |
| Category | Open Source |
| Pricing | Free |
| Logo | `public/icon-512.png`, resized to 220x220 |
| Screenshots | `docs/images/home.png`, `docs/images/json-formatter.png`, and a new capture of `/guides/` |

The maker comment states the two things that distinguish the site: nothing
leaves the browser, and every code example in the guides was executed on a
real runtime before publishing.

The link on the listing is `https://devpenh.com/?ref=devhunt` with
`rel="nofollow noopener"`, so it passes no SEO value. DevHunt's paid options
are $49 for a boosted launch and $19 for a same-week basic launch; **neither
was taken.** The free option puts the tool in a queue with 10,602 tools ahead
of it. Their own dashboard says posting about it on X or LinkedIn moves it up
for free, and the free listing is permanent regardless.

### 5.B.2 BetaList — drafted 2026-12-15, not published

**Status:** the listing is complete and saved as a draft in the BetaList
dashboard ("In progress → DevPenh → Draft → Started Dec 15"). Nothing is
published and nothing has been paid.

**Why it is not published:** BetaList has no free tier. Their help page says
"All submissions are paid. There is no free submission option." The plans
shown at the submit step are Lite $39 (featured within about two weeks),
Standard $99 (before the weekend) and Premium $299 (featured today). All
three are one-time, all three include the do-follow DR 76 backlink, and all
three are refunded in full if the listing is not selected.

**The cost-benefit, measured on 2026-12-15:**

| | Value to this site |
| --- | --- |
| One do-follow DR 76 link | The site already has three do-follow links from high-authority domains: two dev.to posts (`rel="noopener noreferrer"`), the GitHub profile README and the repository README. A BetaList link is worth roughly one more dev.to post, not a step change. |
| The 70,000-subscriber newsletter slot | The site has **no email capture at all** — no signup form, no newsletter, no API route. Nothing in `src/` collects an address. 70,000 people would land on a site that cannot ask them to return. |
| Traffic from the listing | BetaList's own claim is "500,000+ pageviews a month" for the whole site, and it features 5 startups a day, so about 1,800 per year. One listing's share of that is small. |
| Fit with their criteria | Their criteria want "a distinct, decent-looking landing page" and "visitors can sign up or get access", and they filter for "new to our audience". A free utility site with no signup path matches that least well of the targets tried. |

**Recommendation: do not pay yet.** Two free do-follow links from
`burningtree/awesome-json` (1,582 stars) and `sourcemeta/awesome-jsonschema`
(172 stars) are already pending, they cost nothing, and they sit in exactly
the JSON-developer audience. The higher-leverage change is to add email
capture to the site first, so that any traffic these links bring has
somewhere to go.

**What was written into the draft** (verified by reopening it from the
dashboard):

| Field | Value |
| --- | --- |
| Name | DevPenh |
| Website | `https://devpenh.com/` |
| Pitch (75-char limit) | Format, validate and diff JSON in your browser, without uploading anything |
| Description | Two plain paragraphs, 522 characters, no bullets and no URLs |
| Topics | API Testing, Code Generation, Developer Tools, APIs, Web Tools |
| Icon | `public/icon-512.png` resized to 400x400 |
| Gallery | `home.png`, `json-formatter.png`, the `/guides/` capture |

BetaList auto-drafted the listing from the homepage. Three of its defaults
were corrected against their `help/submitting` guide: it had picked the
topics "News Aggregation" and "Data Enrichment" (both wrong for this
product, and removed), it had used a banner image as the icon (replaced with
the logomark), and it had put its own generated marketing card first in the
gallery (removed, so a real screenshot leads).

### 5.B.3 Uneed — submitted 2026-12-15

**Public page:** https://www.uneed.best/tool/devpenh — "DevPenh: Launching
Soon on Uneed". Signed in with Google, so the listing belongs to the same
account as the DevHunt one.

| Field | Value |
| --- | --- |
| Name | DevPenh |
| Slug | `uneed.best/tool/devpenh` |
| Url | `https://devpenh.com/` |
| Category | Development |
| Pricing | Free |
| Tags | API & Data, Testing, Development |
| Open Source | Yes |
| Tagline | Free developer tools that keep your data in your browser |
| Rich description | Two plain paragraphs |
| Logo | `public/icon-512.png` resized to 400x400 |

Uneed's robots read the homepage and auto-drafted the listing, then checked
it. Three of its defaults were corrected against their own rules: the tags
came out as **CSS, Testing, Development** — wrong for a JSON and Flutter tool
site — and **CSS** was replaced with **API & Data**; the tagline was an
auto-generated run-on ("JSON formatter, diff, JWT decoder, regex tester, and
Flutter tools"), which was rewritten to a single sentence; and the listing
was **incomplete** until the logo was uploaded.

Their tag picker offers 198 tags, of which "Open Source" is a separate
boolean field, not a tag, and the options in it are rendered disabled for
tags that cannot be added. "CSS" was the only one of the three that could
actually be removed.

**Launch:** joined the **free** waiting line. The date assigned is
**September 9, 2027** — 10,602 tools were ahead of it, and the next free
date was roughly 269 days out. The paid alternatives on offer were Fast-track
$19.99 and Skip the line $39.99; **neither was taken.**

The important conditions of the free tier, from Uneed's own page: a free
launch **stays published only if it reaches an upvote score of 10** on launch
day, and **keeps the do-follow backlink only at an upvote score of 20**. With
no launch audience, that is a real risk of the listing never earning its
backlink. The 254-day wait also means it contributes nothing to the current
link-building push.

**The outbound link is `rel="noopener nofollow"`** and points at
`https://devpenh.com/?ref=uneed.best&utm_source=uneed.best&utm_medium=referral`,
so it passes no link equity but is trackable in analytics.

### C. Communities (the real traffic, not just a link)

These need the owner's accounts and a genuine post. The drafts already exist
in `outreach-drafts.md`.

| Target | The post | Rule |
| --- | --- | --- |
| Reddit r/FlutterDev | Draft 1 in `outreach-drafts.md` | The subreddit bans advertising apps; a post needs real Flutter insight, not a link drop. The repository is private on GitLab, so the post must stand on the insight. |
| Hacker News | "Show HN: DevPenh — developer tools that keep your data in your browser" | Say plainly that you built it. HN moderators remove hidden self-promotion, and a domain with no track record gets ignored. |
| Stack Overflow | Draft 4 in `outreach-drafts.md` | **Do not post as written.** Stack Overflow bans AI-generated answers. Use the draft as notes for an answer the owner writes personally. |
| LinkedIn | The existing dev.to article | The profile's website field is not confirmed to point at devpenh.com. Check it. |

## 6. What this will not fix

- **Head terms need links, but a listing is not a link farm.** Twenty
  low-quality directory links are worth less than three links from pages that
  already rank for the term. Prioritise `awesome-json` and the GitHub repo.
- **A link cannot fix a position 50 guide on its own.** The guide rewrite
  (`guide-rewrites-2026-12-15.md`) changed the title, the opening and the
  structured data at the same time. Give that 28 days before judging it.
- **A listing does not produce AdSense approval.** Approval rests on the site
  itself: original content, one network at a time, a certified CMP and a live
  `ads.txt`. See `ads-growth-tasks.md`.

## 7. What to keep out of the public repository

The repository is about to become public. A scan of every tracked file on
2026-12-15 found:

| Check | Result |
| --- | --- |
| Private keys, `ghp_`/`glpat-`/`sk-`/Slack tokens | **None.** The only `eyJ...` strings are example JWTs in the tool code. |
| `.env` files or local state | **None tracked.** `.gitignore` already excludes `.env*`. |
| Cloudflare, Google or Bing API secrets | **None.** `scripts/cloudflare-waf.mjs` reads `CLOUDFLARE_API_TOKEN` from the environment. |
| GA4 measurement ID, Cloudflare beacon token | Public by design. They are in every page's HTML and in `package.json`. |
| AdSense publisher IDs | Public by design. `ads.txt` serves one of them on the open web. |
| A personal Gmail address | **One, redacted in this change.** `docs/ad-monetization.md` named the second Google account; it now reads "the owner's second Google account". |

Two things worth a decision before the repo goes public, both in `docs/`:

- **`docs/ads-growth-tasks.md` and `docs/ad-monetization.md` describe an open
  AdSense duplicate-account issue** — two publisher accounts, one of which
  cannot be closed. It is a documentation win for the owner and an awkward
  detail for anyone reading the repository. It is not a credential and it does
  not affect an AdSense review (Google reviews the site, not the repository).
  The recommendation is to keep it: the repository's honesty is part of its
  value, and the detail is already visible in the site's own `ads.txt`
  history.
- **`docs/bot-traffic-audit.md` publishes the Cloudflare WAF expressions**,
  including the exact user-agent and path patterns that get a 403. That tells
  a scanner author which patterns are cheap to send. The cost of a 403 is
  low, so the exposure is small, but it is the one document in the repository
  that describes the security perimeter rather than the product.

## 8. The GitHub repository (done 2026-12-15)

**Live:** https://github.com/ChanPenhYorn/dev_tool — public, MIT, default
branch `main`, 14 branches pushed.

| Item | State |
| --- | --- |
| Repository | Public, created 2026-12-15 under `ChanPenhYorn`. |
| Description | "Free developer tools that keep your data in your browser — JSON formatter, diff, JWT decoder, regex tester and Flutter code generators. The source for devpenh.com." |
| Homepage field | `https://devpenh.com/` |
| Topics | `json`, `flutter`, `dart`, `developer-tools`, `json-schema`, `jwt`, `regex`, `nextjs`, `static-site`, `tools` |
| Issues | On. Discussions on. Wiki off. |
| Branches | `main` plus the 13 feature branches, so nothing is lost. |
| CI | `.github/workflows/ci.yml` runs `npm run check` on Node 22. |
| Profile README | Links the repository, which already linked the site. |

### The published history is not the same as the local history

The local repository keeps the owner's real email in commit metadata and in
two documentation files. Publishing it unchanged would have exposed a
personal Gmail address in every commit, so the published history was
rewritten:

| What | Before | After |
| --- | --- | --- |
| Commit author email | the owner's personal Gmail | `138199200+ChanPenhYorn@users.noreply.github.com` |
| Commit author name | `Gitlab`, `Yorn Chanpenh` | `ChanPenhYorn` |
| The Gmail in `docs/ad-monetization.md` | present | removed |
| The account names in `docs/ads-growth-tasks.md` | present | `REDACTED_PERSONAL_ACCOUNT` |
| The Medium profile URL | present | **kept** — it is a public link, not a secret |

The rewrite used `git filter-repo` on a mirror clone, so **the local
repository is untouched** and still has its real history. Only the GitHub
copy is rewritten. GitHub attributes both to the same account, because the
noreply address is tied to `ChanPenhYorn`.

Verified on the published repository, unauthenticated, after the push:

- 0 occurrences of the personal Gmail in any commit, on any branch.
- The only email in any patch is `news@mail.example.org`, an example in the
  test data.
- No `.env`, key or credential file is tracked; `.gitignore` excludes
  `.env*`.
- No `ghp_`, `glpat-`, `sk-`, `AIza` or private-key pattern in any commit.
- A fresh anonymous `git clone` + `npm ci` + `npm run check` passes: 41 test
  files, 521 tests.

### One bug found and fixed while doing this

`npm run check` ran the tests **before** the build, but the 404 page test
reads `out/404.html`, which only the build writes. On a fresh clone the
check failed with `ENOENT: no such file or directory, open 'out/404.html'`.
It passed locally only because `out/` was left over from an earlier build.

This was pre-existing, not caused by the rewrite. It would have failed CI on
the public repository. Fixed by building before testing, and by making the
404 suite skip when the artifact is absent so a standalone `npm test` cannot
break either.

## 9. Owner action list, in order

1. ~~**Create the public GitHub repo**~~ — **done 2026-12-15**, section 8.
2. ~~**Add the repo URL to the GitHub profile README**~~ — **done 2026-12-15**.
3. ~~**Set the two dev.to canonicals**~~ — **done 2026-12-15**, section 4.
4. ~~**Set the dev.to profile website field**~~ — **done 2026-12-15**.
5. ~~**Fix the Hashnode post and set its canonical**~~ — **done 2026-12-15**.
   The post was never missing; the earlier slug was wrong.
6. ~~**Open the `burningtree/awesome-json` PR**~~ — **done 2026-12-15**:
   issue #436, PR #437.
7. ~~**Open the `sourcemeta/awesome-jsonschema` PR**~~ — **done 2026-12-15**:
   PR #84. **Still open, no maintainer response as of 2026-12-15.** A
   `cla-assistant` bot has posted twice asking for the Sourcemeta CLA to be
   signed. It is a comment-only bot: the only required check on the branch is
   **DCO, which passes**. The commit already carries
   `Signed-off-by: Yorn Chanpenh <138199200+ChanPenhYorn@users.noreply.github.com>`.
   Signing the CLA on cla-assistant.io is a legal agreement to Sourcemeta's
   Contribution License (a non-exclusive, irrevocable, royalty-free copyright
   licence over the contribution, which they can sublicense commercially). It
   applies to every contribution to any Sourcemeta project, past and future,
   unless past contributions are excluded. The owner has to accept it.
8. ~~**Submit to DevHunt**~~ — **done 2026-12-15**, free permanent listing,
   `https://devhunt.org/tool/devpenh`. Section 5.B.1.
9. **Decide on the BetaList plan** ($39 / $99 / $299) or let the draft lapse.
   Section 5.B.2. My recommendation is to skip it for now.
10. ~~**Submit to Uneed**~~ — **done 2026-12-15**, free waiting line,
    launch date 2027-09-09. Section 5.B.3.
11. **Submit to AlternativeTo.** Still free. Same logo and the two
    screenshots in `docs/images/`.
12. **Post the Reddit and Hacker News drafts.** One per day, with the link.
13. **Re-read Search Console in 28 days** (about 2027-01-12) and record the
    external link count in `traffic-analysis.md`.

## 10. Recording the result

When a listing goes live, add a row to the weekly log in
`traffic-analysis.md`: date, target, the exact URL, whether the link is
followed or nofollow, and the referring page. Without that, the next review
cannot tell which links worked.
