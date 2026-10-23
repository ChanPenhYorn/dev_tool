# Regex Tester

Route: `/tools/regex-tester/`. Added 2026-10-23. Not yet deployed.

## Why it was built despite the research

`market-research.md` (#5) and `growth-audit.md` §5 advise against a regex tool because regex101.com dominates the results page. The site owner asked for it on 2026-10-23, so it was built. No ranking or traffic is expected from it on that basis. Its differentiators are modest and honest: JavaScript-only semantics that match the user's own runtime, local processing, a hard time limit for runaway patterns, and tested examples. Measure its impressions in Search Console after 60–90 days like any other page.

## Features

- Pattern input with live validation and the browser's own error message.
- Flags `g`, `i`, `m`, `s`, `u` and `y` as checkboxes. `d` and `v` are deliberately not offered (see the page's Flags section).
- Test text up to 200,000 characters, with a character counter.
- Summary: match count and capture group count, a no-match state, and a note when `g` is off.
- Highlighted matches, alternating two colours; zero-length matches are shown as a thin caret.
- A match table: number, line:column (code points), UTF-16 index range, matched text, and numbered and named groups. Groups that did not take part are shown as "not matched".
- Replacement input and preview using `String.prototype.replace` semantics (`$1`, `$<name>`, `$&`, `` $` ``, `$'`, `$$`). An empty replacement deletes matches.
- Copy buttons: pattern, `/pattern/flags` literal (from `RegExp.prototype.toString`, so `/` is escaped), all matched text (newline-separated), and the replacement result.
- Clear resets the pattern, text, replacement and flags (back to `g`).
- Ten examples in a "Load an example" select. The same list is rendered in the page docs.
- A heuristic warning for nested quantifiers such as `(a+)+`.

## Limitations

- **JavaScript flavor only.** PCRE, Python, Java and .NET features that JavaScript lacks (possessive quantifiers, atomic groups, recursion, conditionals, `\A`/`\Z`, the `x` flag) are errors, and the page says so.
- **Error wording depends on the browser.** The troubleshooting section quotes Chrome's (V8) messages, which were checked in Node 24.
- **Match collection stops at 1,000 matches**; the table shows the first 200. The replacement preview always covers every match.
- **The time limit is 2 seconds per run.** A slow pattern is stopped, not fixed. Finishing within 2 seconds on a sample does not prove a pattern is safe on larger input.
- **The nested-quantifier warning is a heuristic.** It misses other slow shapes, such as overlapping alternatives `(a|a)*`, and can flag harmless patterns.
- Line numbers count `\n` only. A lone `\r`, U+2028 or U+2029 does not start a new line in the table, although the `m` flag treats them as line terminators.
- The build also emits the worker's TypeScript source as an unused static asset (`_next/static/media/regex.worker.*.ts`). Turbopack does this for the `new URL(...)` reference; the running worker is the bundled `turbopack-worker-*.js` chunk. It is harmless (the code is open source) but adds a small file to the output.

## Privacy behavior

- Matching runs in the browser, in a dedicated Web Worker loaded from the site's own origin. No network request carries the pattern or text.
- Nothing is logged, stored (no `localStorage`/`sessionStorage`), or put in the URL. State is lost on reload.
- No new dependencies and no third-party scripts. The existing CSP (`script-src 'self'`) already allows a same-origin worker, so the CSP and `/privacy/` did not need changes.

## Architecture

| File | Role |
|---|---|
| `src/lib/tools/regex.ts` | Pure logic: `compileRegex`, `runRegex`, `groupNames`, `hasNestedQuantifier`, `highlightSegments`, `REGEX_EXAMPLES`, limits |
| `src/lib/tools/regex.test.ts` | Unit tests, including every example's documented result |
| `src/components/tools/regex.worker.ts` | Worker entry: calls `runRegex` and posts the result back |
| `src/components/tools/RegexTester.tsx` | UI and the `useRegexRun` hook |
| `src/components/tools/RegexTester.test.tsx` | Component tests, including fake workers |
| `src/app/tools/regex-tester/page.tsx` | Page and educational content |
| `src/lib/site.ts` | `TOOLS` entry (drives homepage, `/tools/`, related links, sitemap); new `"Text"` category |

Important choices:

- **Native `RegExp`, no library.** The tool exists to answer "what will my JavaScript do", so the browser's own engine is the right one. No `eval` or `new Function`.
- **Worker plus watchdog for expensive patterns.** A running `RegExp` cannot be interrupted, and V8's linear-time engine is not enabled by default. Each run is posted to a worker. If no reply arrives within `TIMEOUT_MS` (2,000 ms), the worker is terminated and a new one is created for the next run. If the input changes while a run is in flight, that worker is also terminated, so a stale catastrophic run never delays the next one. When `Worker` is undefined (jsdom), the run happens on the main thread.
- **Debounce only for large text** (over 20,000 characters, 150 ms). Small inputs run immediately. "Matching…" appears only if a run takes longer than 300 ms, to avoid flicker.
- **Zero-length matches.** The global loop advances `lastIndex` by one code unit, or by a whole surrogate pair when `u` is set. This is the same rule `matchAll` uses, and a test compares the two.
- **No shared state between runs.** A fresh `RegExp` is compiled for every run and again for the replacement, so `lastIndex` never leaks.
- **Capture group count** comes from the engine (`new RegExp(pattern + "|").exec("")`), and names come from a small pattern scanner that maps named groups to their numbers.
- **The examples are data.** `REGEX_EXAMPLES` feeds both the page and the example loader, and each example's expected matches and replacement are asserted in tests. Published examples cannot drift from real behavior.

## How to run and test

```bash
npm run dev                                         # http://localhost:3000/tools/regex-tester/
npx vitest run src/lib/tools/regex.test.ts          # logic
npx vitest run src/components/tools/RegexTester.test.tsx   # UI
npm run check                                       # everything, including the build
```

To check the worker in a real browser, build and serve the static output (`npm run build && npm start`). Then enter pattern `(a+)+$` with text of 32 `a` characters followed by `b`. "Stopped after 2 seconds" should appear while the page stays responsive.

## Test coverage

- Logic: valid and invalid patterns; unsupported syntax and flags; no match, multiple matches, `g` on and off; the `i`, `m`, `s` and `y` flags; numbered, named and non-participating groups; line and column with emoji; CRLF and Khmer/emoji text preserved; zero-length matches (`""`, `\b`, `x*`) with and without `u`; parity with `matchAll`; no state between runs; replacement tokens; the size limit; 200,000-character input with match capping; the nested-quantifier heuristic; highlight segmentation; all examples.
- UI: empty state; count, highlights and positions; no-match; invalid pattern with `aria-invalid`; flag toggling by keyboard (Space); multiline; group display; replacement preview; all four copy buttons (clipboard read back); example loading; Clear; zero-length markers; Unicode in the preview; nested-quantifier warning; over-limit text; the worker message protocol (fake worker); and timeout, termination and recovery (stuck fake worker with fake timers).
- Manual (Chrome, static build served locally): the real worker loads under the CSP, a catastrophic pattern is stopped after 2 s while the main thread kept running timers, the next edit recovers, there are no console errors, and the page has no horizontal overflow at 375 px.
- Manual pass 2 (Chrome, 2026-10-23): all ten examples gave their documented matches; each flag toggled correctly; the catastrophic pattern stopped at about 2.1 s with the page responsive; keyboard Tab/Shift+Tab/Space work with visible focus; light and dark themes checked; at 375 px the match table had collapsed to one character per line, fixed by giving the table a minimum width inside its scroll box. Safari and Firefox were not tested.
- Not automated: real-browser keyboard order and mobile layout (the project has no Playwright; see technology-decisions.md).

## SEO changes

- New `TOOLS` entry. The title "Regex Tester – Test JavaScript Regular Expressions Online" and a 153-character description are produced by `toolMetadata`, with a self-referencing canonical `/tools/regex-tester/` and matching Open Graph fields.
- One H1 (from `ToolPage`). The H2/H3 sections cover usage, a syntax reference, flags, ten examples, when a regex is not enough, JavaScript usage, common mistakes, troubleshooting, slow patterns and limits, unsupported features, an FAQ and related tools.
- BreadcrumbList JSON-LD comes from `ToolPage`. FAQPage markup was not added, because Google has shown FAQ rich results only for well-known government and health sites since 2023. The FAQ is there for readers.
- The tool is included in the sitemap automatically through the registry. Indexing settings are unchanged (indexable, like the other tools).
- The site description and the `/tools/` description now mention the regex tester. It also appears in every tool's "Other tools" list.

## Monetization

No ad or affiliate changes. The shared `AdSlot placement="tool"` at the bottom of `ToolPage` applies here as on every tool, below all content and away from the controls, and stays off unless `NEXT_PUBLIC_ADS_ENABLED` is set. No affiliate product was found that genuinely helps here, so none was added.

## Remaining risks

- Low ranking odds against regex101 and other established testers (see above).
- Browsers without Worker module support would show "The background matcher could not start." All current major browsers support module workers.
- `v`-flag syntax typed into the pattern without the flag is reported as an error, which is correct, but users may not know why.
