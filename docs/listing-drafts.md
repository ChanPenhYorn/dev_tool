# Ready-to-Paste Listing Drafts

Written 2026-12-15. Each target's rules were read on that date; the source is
quoted in `docs/listings.md` §5. Every URL below was checked to return 200 on
2026-12-15.

## 1. `burningtree/awesome-json` — **opened 2026-12-15**

**Issue:** https://github.com/burningtree/awesome-json/issues/436
**Pull request:** https://github.com/burningtree/awesome-json/pull/437
(open, mergeable, +1 −0 on one file)

The repo's flow is issue first, then a PR that says "Fixes #<issue>". The
last two merged PRs both did that, and the last one placed its entry at the
**end** of the `Online tools` section rather than alphabetically.

**Target:** https://github.com/burningtree/awesome-json — 1,582 stars, CC0-1.0
**Section:** `## Online tools` — add at the **bottom** of the section
**Rules (from `CONTRIBUTING.md`):** format is
`* [project-name](http://example.com/) - A short description ends with a dot.`
Do not mention "JSON" in the description, because it is implied. Add a section
description if you add a section. No trailing whitespace.

**Line to add:**

```
* [DevPenh](https://devpenh.com/) - Browser-based formatter, validator, diff and converter where the pasted data never leaves the page.
```

**PR title:**

```
Add DevPenh to Online tools
```

**PR body:**

```
Adds DevPenh to the Online tools section.

DevPenh is a set of browser-based developer tools: a formatter and validator,
a diff tool, a JSON-to-Dart model generator, a JSON Schema generator and
validator, a JWT decoder, a regex tester, and URL, Base64 and timestamp
converters. Everything runs client-side, so pasted data is never uploaded.

- https://devpenh.com/
- https://devpenh.com/tools/json-formatter/

The tools are open source (MIT): https://github.com/ChanPenhYorn/dev_tool
```

Note: the description avoids the word "JSON" as the contribution rules
require. The PR body may use it.

## 2. `sourcemeta/awesome-jsonschema` — **opened 2026-12-15**

**Pull request:** https://github.com/sourcemeta/awesome-jsonschema/pull/84
(open, mergeable, 2 files, +9 −1)

**Target:** https://github.com/sourcemeta/awesome-jsonschema — 172 stars,
CC0-1.0, last pushed 2026-12-08
**Type:** `Development Tools` (8 entries already; the closest fit)
**Level:** `beginner`
**Rules (from `CONTRIBUTING.md`):** the README is generated from `data.yaml`.
A pull request must include **both** `data.yaml` and the regenerated
`README.md`. Run `npm start`, then `npm test` and `npm run lint`. Do not
describe a community resource as officially produced or endorsed by the JSON
Schema organization.

**`data.yaml` entry added:**

```yaml
- title: DevPenh
  url: https://devpenh.com/tools/json-to-json-schema/
  type: Development Tools
  level: beginner
  summary: >-
    Infers a JSON Schema from sample documents, as draft 2020-12 or draft-07, and validates
    documents against it in the browser
```

### Two things the earlier draft had wrong

**The entry is not placed by hand.** `index.js` generates `README.md` from
`data.yaml` with Handlebars, and the `Development Tools` section is sorted by
title. The generator put the entry between `Context.dev Extract API` and
`JSON Schema CLI`, and appended `?utm_source=awesome-jsonschema` to the URL.
The `data.yaml` entry itself goes at the **end of the file** — that is where
the last three merged PRs put theirs.

**The commit needs a DCO sign-off.** The repository runs a DCO check, and a
commit without `Signed-off-by:` is rejected. Use `git commit -s`. The first
push of this PR failed the check for exactly that reason and was amended with
`git commit --amend --signoff` and force-pushed.

### The CI that has to pass

`.github/workflows/pr.yml` runs, on Node 20:

```
npm ci
npm run lint        # shellcheck .github/*.sh
npm test            # eslint *.js
npm start           # regenerates README.md
./.github/no-staged-uncommitted-files.sh
```

The last step fails if `npm start` changes any file, which is why `data.yaml`
and the regenerated `README.md` must be committed together.

`npm run lint` needs `shellcheck`, which was not installed on this machine.
It was installed with Homebrew (0.12.0) to run the check locally.

All four steps were run from a clean clone of the pushed branch and passed.
The `Test` workflow on the PR shows `action_required` rather than `success`,
because the repository requires a maintainer to approve a workflow run from a
fork. That approval is the maintainer's to give, not something the PR can do
for itself.

## 3. `Solido/awesome-flutter`

**Target:** https://github.com/Solido/awesome-flutter — 62,219 stars
**Section:** `## Utilities`
**Rules (from `contributing.md`):** "35 stars minimum are required to apply".
"Do not commit on README, use SOURCE.md!" — the list is generated from
`source.md`. Format:
`[resource](link) - Description by [Author](link to author)`. Title-case.
Additions go at the bottom of the category. Do not mention "Flutter" in the
description, because it is implied. One pull request per suggestion.

**`source.md` entry to add:**

```
- [DevPenh](https://devpenh.com/tools/svg-to-flutter/) - Converts SVG paths to CustomPainter code, plus colours and box-shadows to Flutter code, in the browser by [Yorn Chanpenh](https://github.com/ChanPenhYorn).
```

**PR title:**

```
Add DevPenh to Utilities
```

**PR body:**

```
Adds DevPenh, a set of browser-based tools for Flutter work.

- SVG markup or path data to a CustomPainter, with no third-party package
- CSS colours to Color(0xAARRGGBB), and CSS box-shadow to BoxShadow
- A JSON response to a null-safe Dart model, as plain Dart, json_serializable
  or freezed

Everything runs in the browser, so the input is never uploaded.

- https://devpenh.com/
- https://github.com/ChanPenhYorn/dev_tool
```

**Expect this one to be rejected or ignored.** The list is for Flutter
packages and libraries, and this is a website with no stars and no package.
The "35 stars minimum" rule and the "use screenshots and animated media for
your widget" line both point at packages. Submit it **last**, and only after
the repository has some stars.

## 4. Directory submissions (no PR, one form each)

**Done 2026-12-15:** DevHunt (free permanent listing, live) and Uneed (free
waiting line, launch date 2027-09-09). **BetaList is drafted but not
published** — it is paid-only and the payment decision is still open. See
`listings.md` sections 5.B.1 to 5.B.3 for what each one took, including the
auto-generated fields that had to be corrected.

**AlternativeTo is still outstanding.** Use this text for it. Keep it under
the character limit the form shows.

**Name:** DevPenh

**Tagline (short):** Free developer tools that keep your data in your browser

**Description (long):**

```
DevPenh is a set of free developer tools that run entirely in your browser.
Format, validate and diff JSON; decode JWTs; test regular expressions; encode
URLs and Base64; convert Unix and POSIX timestamps; and generate Flutter code
from JSON, colours and SVG.

Everything runs client-side, so the JSON payloads, tokens and files you paste
are never uploaded, logged or stored. No accounts, no ads inside the tools.

12 tools and 26 written guides, each guide tested against a real runtime.

https://devpenh.com/
```

**Categories:** Developer Tools · JSON · Utilities · Programming
**Platforms:** Web
**License:** MIT
**Pricing:** Free
**Source code:** https://github.com/ChanPenhYorn/dev_tool

**Logo:** `public/icon-512.png` in the repository (512×512 PNG).
**Screenshots:** `docs/images/home.png`, `docs/images/json-formatter.png` and
`docs/images/guides.png` in the repository (dark theme PNG).

**One-line description for a list that wants 60 characters:**

```
Free browser-based developer tools for JSON, JWT, Flutter and more.
```

**One-line description for a list that wants 100 characters:**

```
Free developer tools that run in your browser: JSON formatter, diff, JWT decoder, regex tester and Flutter code generators.
```

## 5. Hacker News

**Title:**

```
Show HN: DevPenh – free developer tools that keep your data in your browser
```

**Text:**

```
DevPenh is a set of developer tools that run entirely client-side: a JSON
formatter and validator, a JSON diff, a JSON-to-Dart model generator, a JSON
Schema generator and validator, a JWT decoder, a regex tester, and URL,
Base64 and timestamp converters.

The point of it is the privacy property: whatever you paste is parsed in
JavaScript on your own device and never uploaded, logged or stored. That
makes it safe for production config files and tokens.

There are 12 tools and 26 written guides. Every code sample in the guides was
run on a real runtime before publishing — the JSON error messages are the
actual Chrome, Safari, Firefox, Node.js and Python wording, and the Flutter
examples pass `dart analyze`.

Source (MIT): https://github.com/ChanPenhYorn/dev_tool
Site: https://devpenh.com/

I am the author. Feedback welcome.
```

Rules that matter: say plainly that you built it, do not hide the domain, and
answer comments. A `Show HN` post that reads as an advertisement gets flagged.

## 6. Reddit r/FlutterDev

The draft in `docs/outreach-drafts.md` §1 is the post. It already discloses
that you built the tool. Post it on its own, with no other link to the site in
the same day, and stay in the comments.

The subreddit bans advertising apps; a post needs real Flutter insight. The
Flutter JSON model crash is exactly that, and the draft leads with the two
runtime errors and their causes before mentioning the tool.

## 7. The canonical fixes — **done 2026-12-15**

All ten canonicals are set and verified in the live HTML. The table below is
kept as the reference for what each platform's setting is called and where it
lives, for the next time a post is published there.

| Platform | Where the setting is | Post | Canonical URL |
| --- | --- | --- | --- |
| dev.to | Edit → Settings → Canonical URL | "Why your Flutter JSON model crashes at runtime" | `https://devpenh.com/guides/flutter-json-type-errors/` |
| dev.to | Edit → Settings → Canonical URL | "Draw an SVG icon in Flutter without a package" | `https://devpenh.com/tools/svg-to-flutter/` |
| Hashnode | Post settings → Discovery → "Are you republishing? Add a canonical URL" | "Why your Flutter JSON model crashes at runtime" | `https://devpenh.com/guides/flutter-json-type-errors/` |
| Hashnode | Post settings → Discovery → "Are you republishing? Add a canonical URL" | "Draw an SVG icon in Flutter without a package" | `https://devpenh.com/tools/svg-to-flutter/` |
| Medium | Advanced Settings → Customize Canonical Link → "Edit canonical link" | "Why your Flutter JSON model crashes at runtime" | `https://devpenh.com/guides/flutter-json-type-errors/` |

The dev.to profile website field is `https://devpenh.com` and the GitHub
account is connected, so the profile carries both a site link and a GitHub
link.

Two things to remember for next time:

- **Hashnode needs the "Edit canonical link" button pressed** only on Medium.
  On Hashnode the field is editable straight away once the checkbox is on.
- **On Medium the field is disabled until "Edit canonical link" is pressed**,
  and then the URL has to be confirmed with "Save canonical link" before the
  story is published. Pressing "Save and publish" first publishes the old
  value.
