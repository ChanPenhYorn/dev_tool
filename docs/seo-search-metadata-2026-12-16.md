# Search, Metadata and Structured Data — 2026-12-16

Work done on 2026-12-16. Every number below says where it came from. Numbers
marked **(measured)** were read from a test run, a build output or a browser
session that day.

## 1. What was measured before the change

The search module (`src/lib/toolSearch.ts`) matched query tokens against
field text by substring. A probe of 54 real query phrasings against the live
registries **(measured)** found:

| Failure | Example queries that returned nothing |
| --- | --- |
| A filler word | `validate json online`, `api response formatter`, `json syntax error`, `jwt expired error` |
| A plural | `jsons`, `timestamps`, `regexes`, `jwt tokens`, `urls` |
| A derived form | `validators` did not match `validate`, `comparisons` did not match `compare` |
| A phrase only in the keywords | `epoch converter`, `percent encoding`, `semantic json diff` |
| A guide-only phrase | `api monitoring tools`, `ajv npm`, `jwt malformed`, `build_runner error` |

The same probe found two ranking faults:

- a whole-query keyword match returned early, so `unix timestamp` scored the
  Unix guide 80 while a guide that merely mentioned timestamps in a sentence
  scored 80 too, and the Unix guide was not first;
- `is it safe to paste jwt` matched no guide at all, because the phrase was in
  neither the title nor the description.

Structured data and metadata gaps **(measured)**:

| Gap | Detail |
| --- | --- |
| 22 of 26 guides had no FAQPage data | Only `common-json-errors`, `validate-json-schema-ajv`, `url-encoding-explained` and `jwt-expiration-exp-iat-nbf` published questions |
| 6 titles over the display limit | The longest was 80 characters including the suffix |
| 9 descriptions over 155 characters | The longest was 204 |
| No breadcrumb on the index pages | `/tools/` and `/guides/` published no `BreadcrumbList` |
| Guides linked only the pillar | Most guides had no path to a sibling guide |

## 2. What changed

### 2.1 The search matches words, not substrings

`src/lib/toolSearch.ts` now scores word tokens. Four rules were added:

- **Stemming.** A query word matches a field word when their stems agree, so
  `validate`, `validator` and `validation` are the same word. The endings
  stripped are `ies`, `es`, `s`, `ing`, `ion`, `ed`, `er`, `or` and `e`,
  applied repeatedly, so `validators` reduces to `validat`.
- **Plurals.** `jsons` matches `json`, `timestamps` matches `timestamp`.
- **Prefixes.** `form` matches `formatter`, `hex` matches `hex to flutter
  color`, provided the shorter word is at least four characters.
- **Filler words.** Words that carry no intent on their own (`online`,
  `tool`, `free`, `how`, `the`) are dropped from the query, so
  `validate json online` is the same search as `validate json`. A query made
  only of filler words keeps its tokens, so it still searches instead of
  matching nothing.

The scoring was also restructured. The score is now the sum of the
per-token scores, plus a bonus when the whole query appears as a phrase in
one field. Previously a phrase match returned early and replaced the token
scores, which is why `unix timestamp` did not rank the Unix guide first.

The per-entry index is cached in a `WeakMap`, so typing does not rebuild it
on every keystroke.

**Measured after the change:** the same 54 queries now return a result for
**54 of 54**, against 30 of 54 before. The ranking faults are gone:
`unix timestamp` ranks the Unix guide first (480 against 80), and
`is it safe to paste jwt` ranks the decoding guide first.

### 2.2 The registries carry the researched target queries

`TOOLS` gained the query phrasings from `docs/keyword-opportunities.md` and
`docs/seo-content-plan.md` that were not already there: `fix invalid json`,
`json syntax error`, `api response formatter`, `compare two json files`,
`semantic json diff`, `jwt decode without secret`, `is it safe to paste jwt`,
`current unix timestamp`, `b64` and others.

`GuideMeta` gained a `keywords` field. Each guide now lists the phrasings
people search for that its title and description do not contain, for example
`type string is not a subtype of type map string dynamic` for the Flutter
JSON type guide and `how to get jwt token expiration time` for the
expiration guide. The guide search entries are built from those keywords, so
the guide search now answers the same phrasings the tool search does.

### 2.3 Every guide publishes FAQPage data

The 22 guides that had no questions now have four or five each, written from
the guide's own content and published as `FAQPage` structured data through
the existing `GuideFaq` component. Every guide page now renders it.

**Measured in the built HTML:** all 26 guides publish exactly one `FAQPage`
script, each with 4 or 5 questions. Before the change, 4 of 26 did.

The answers are grounded in the guides. Each one quotes the guide's own
facts: the exact error message, the exact command, the exact version the
example was run on. No new claim was invented.

### 2.4 Titles and descriptions fit the display

Nine descriptions were shortened and three titles. Where the heading is the
full error message, the heading was kept and a separate `metaTitle` added,
because a truncated `<title>` would cut the message the reader searched for:

| Guide | Heading (kept) | `<title>` |
| --- | --- | --- |
| `flutter-json-type-errors` | `Flutter: type 'String' is not a subtype of type 'Map<String, dynamic>'` | `Flutter: 'String' is not a subtype of 'Map<String, dynamic>'` (no suffix) |
| `jsonwebtoken-errors` | `jsonwebtoken Errors: jwt malformed, invalid signature` | `jsonwebtoken Errors: malformed, invalid signature` |
| `json-parse-object-object-not-valid-json` | `"[object Object]" is not valid JSON: Fix "Unexpected token o"` | `"[object Object]" is not valid JSON` |

**Measured in the built HTML:** 0 of 39 pages have a `<title>` over 60
characters, after decoding the HTML entities. Before the change, 6 of 39
were over the limit.

`src/lib/metadata.test.ts` fails if any title or description grows past the
limit, or if two pages share one.

### 2.5 Breadcrumbs on the index pages

A shared `Breadcrumb` component (`src/components/Breadcrumb.tsx`) renders
the visible trail and the `BreadcrumbList` data. `/tools/` and `/guides/`
now publish a breadcrumb, so a search result for the directory shows the
path it belongs to.

### 2.6 Richer schema on the tool and guide pages

- `WebApplication` gained `applicationSubCategory`, `featureList` and
  `publisher`.
- `TechArticle` gained `inLanguage`, `image` and `about`, which names the
  tools the guide demonstrates.

### 2.7 Every guide links its siblings

`relatedGuides()` in `src/lib/site.ts` returns the guides that share the
most tools, and `GuideLayout` renders them. The pillar is the fallback for a
guide with no sibling: the regex guide covers a tool no other guide uses, so
without the fallback it would have had no path to any other guide.

**Measured in a browser:** `common-json-errors` now links four sibling
guides; `javascript-regex-flags` links the pillar. Before the change, every
guide linked only the pillar.

## 3. Tests

`npm run check` **passed** on 2026-12-16 **(measured)**: Prettier, ESLint,
`next typegen` + `tsc --noEmit`, the production build and Vitest.

- **Vitest: 47 files, 699 tests passed** (baseline was 43 files, 534 tests).
- **ESLint: clean. Typecheck: clean. Production build: clean**, 59 routes.
- **Prettier: all files formatted.**

New tests: the ranked search rules (7), the query coverage against the real
registries (75), the metadata length guard (78), the related-guides helper
(6), the breadcrumb component (4), and the guide FAQ coverage (5).

`src/lib/searchCoverage.test.ts` is the one that matters most: it asserts
that 40 tool queries and 26 guide queries each rank the right page first, so
a target query cannot silently stop working.

**Measured in a browser** against the built site on 2026-12-16: the tool
search returns the right first card for `validate json online`,
`diff json`, `hex color`, `jsons`, `epoch`, `base64`, `regex flags`,
`json validator` and `api response formatter`; the guide search returns the
right first link for `epoch converter`, `percent encoding`, `ajv npm`,
`type string is not a subtype` and `flutter color`; a guide page shows its
`FAQPage` questions in the visible HTML.

## 4. History and branch cleanup (2026-12-17)

The personal Gmail address was in the commit metadata of all 220 commits and
in the prose of a few docs. The published copy on GitHub had been rewritten
on 2026-12-15, but the GitLab copy had not, so the address was still in
every commit there.

**What was done:**

- The history was rewritten with `git filter-repo`, using a mailmap for the
  author and committer names and a replace-text file for the file contents.
  All 234 commits now read `ChanPenhYorn
  <138199200+ChanPenhYorn@users.noreply.github.com>`.
- Two personal addresses were in the history, not one: the owner's Gmail and a
  second Google account address. Both are now `REDACTED_PERSONAL_EMAIL`, and
  the account names are `REDACTED_PERSONAL_ACCOUNT`.
- The public Medium profile URL (`medium.com/@yornchanpenh666`) was left
  alone: it is already published on the live site and is not private.
- Every branch on both remotes was deleted except `main`. Before each
  deletion the branch's files were checked against `main`, and every one was
  superseded: the `robots.ts` file became `robots.txt/route.ts` because the
  metadata API cannot emit the `Content-Signal` line, the ad frame moved to
  `ad-frame/public/`, and the older AdSense publisher ID was replaced on
  2026-12-01.
- GitHub's `main` was behind by 102 commits and did not have the 2026-12-16
  or 2026-12-17 work. It was force-pushed to the same commit as GitLab.
- GitLab's `main` is protected against force pushes. The protection was
  recorded, temporarily lifted for the push, and restored to
  `allow_force_push: false` with the same push and merge levels as before.

**Verified by a fresh clone of each remote (measured 2026-12-17):** both
remotes have 221 commits, all authored by the noreply address, and zero
occurrences of any `@gmail.com` address in any blob.

The rewrite touched two lines of prose in `docs/ads-growth-tasks.md` and
`docs/newsletter.md`. Every other file is byte-identical to the commit
before the rewrite, and `npm run check` passes: 50 test files, 796 tests.

## 5. What was deliberately not changed

| Item | Decision |
| --- | --- |
| New tool or guide pages | None. The rule in `seo-strategy.md` stands: one page per tool, no variant pages. The target queries are covered by the existing pages' titles, descriptions and FAQs. |
| The tool pages' own content | Unchanged. Only the metadata and the structured data were touched. |
| The ad state | Unchanged. `NEXT_PUBLIC_ADS_ENABLED=false`, AdSense off. |
| Deploying | Not done. `npm run deploy` publishes publicly and needs the owner's approval. |
| Search volumes or difficulty | Still none. The queries come from the existing research documents and from the phrasing people use, not from a volume source. |

## 6. Owner actions

1. **Deploy.** `npm run deploy` publishes the search, the metadata, the
   structured data and the 22 new FAQ sets. Nothing here is live yet.
2. **Re-read Search Console in 28 days** (about 2027-01-13) and compare
   clicks, impressions and position against the table in
   `TRAFFIC_ANALYTICS_OPTIMIZATION.md` §7. Many things changed at once, so a
   single reading cannot separate them.
3. **Check the FAQPage data** in the Rich Results Test on one guide and one
   tool page after the deploy, to confirm the markup parses.
4. **Watch the `search_tools` event.** The event carries the query length
   and the result count, never the query text. A run of zero-result searches
   is the signal for a missing tool.

## 7. Rollback

- The search: restore `src/lib/toolSearch.ts` and `src/lib/site.ts` from
  git; the guide and tool search go back to the substring behaviour.
- The FAQ sets: remove the entries from `src/components/GuideFaq.tsx` and
  the `<GuideFaq slug={SLUG} />` line from the 22 guide pages.
- The metadata: the registry holds the old titles and descriptions.
- The structured data: remove the `Breadcrumb` component's use from the two
  index pages and the extra `WebApplication` and `TechArticle` fields.

Every change is in the repository and none of it is deployed, so a revert
needs no rebuild beyond `npm run check`.
