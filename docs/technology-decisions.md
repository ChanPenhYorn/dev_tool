# Technology Decisions

Date: 2026-10-23. Versions and licenses were checked with `npm view` on that date.

## Architecture

**Next.js App Router with `output: "export"`.** Every route is prerendered to static HTML at build time, and the `out/` folder is deployed to any static host. There is no server runtime, API route, database or background job. Tools are React client components that run pure functions from `src/lib/tools/`.

Why not a plain static site generator? Astro or Eleventy would also work. Next.js was the spec's preferred option, and it gives typed metadata, sitemap and robots generation, and React in one toolchain. The cost is a larger JavaScript bundle (about 950 KB of static assets uncompressed, shared across pages). If bundle size becomes an SEO problem, the pure logic in `src/lib/tools/` moves to another framework unchanged.

Next.js 16 features deliberately not used: `cacheComponents`/Partial Prerendering (the generator enables it by default, but it needs a Node runtime), Server Actions, `next/image` optimisation (needs a server or paid loader), and `headers()`/redirects (not supported by static export).

## Dependencies

| Package | Version | License | Role |
|---|---|---|---|
| next | 16.4.2 | MIT | Framework, static export |
| react, react-dom | 19.3.0 | MIT | UI |
| tailwindcss, @tailwindcss/turbopack | 4.3.3 | MIT | Styling |
| lucide-react | 1.61.0 | ISC | Icons |
| jsonrepair | 3.15.0 | ISC | JSON Formatter "Try to repair" for JavaScript/Python-style input (about 8 KB minified, no dependencies, last published 2026-07; runs locally) |
| Geist / Geist Mono (via `next/font/google`) | — | SIL OFL 1.1 | Fonts, downloaded at build time and self-hosted |
| typescript | 5.9.3 | Apache-2.0 | Strict type checking |
| vitest | 5.0.5 | MIT | Unit and component tests |
| jsdom | 30.1.3 | MIT | Test DOM |
| @testing-library/react, /dom, /user-event | 16.3.3 / 10.4.2 / 14.6.8 | MIT | Component tests |
| @vitejs/plugin-react | 6.1.2 | MIT | JSX in Vitest |
| eslint + eslint-config-next | 9.39.5 / 16.4.2 | MIT | Linting |
| prettier | 3.9.10 | MIT | Formatting |

There are no runtime dependencies beyond React, Next.js, Lucide and jsonrepair. JSON parsing, diffing, JWT decoding, URL encoding and date maths all use platform APIs (`JSON`, `atob`, `TextDecoder`, `URL`, `encodeURIComponent`, `Intl`), so there is no third-party code on the input path.

TypeScript 7.0 is published, but the generated project pins `typescript@^5` and Next.js 16.4's type plugin targets 5.x. Upgrade after Next.js documents support.

Playwright was not added. Downloading browser binaries is heavy, and manual browser checks covered the MVP (see testing-report.md). Add it when the tool count grows.

## Notable implementation choices

- **Own JSON error locator** (`src/lib/tools/jsonLocate.ts`). V8's message for many errors (`Unexpected token '}', "..." is not valid JSON`) has no position, and each engine words errors differently. A small strict RFC 8259 scanner runs only after `JSON.parse` fails, so line and column are reported consistently in every browser.
- **JSON repair without AI** (`src/lib/tools/jsonRepair.ts`, added 2026-10-23). An AI API was considered and rejected: it would send pasted data (often session IDs, signatures or cookies) to a third party, needs an API key that a static site would expose, and can silently alter values. The repair is deterministic. Our own parser handles Dart/Flutter `Map.toString()` output, which jsonrepair cannot parse when values contain `/`, `;` or `=`; jsonrepair handles JavaScript/Python-style syntax. Results replace the input with an Undo option and a list of what changed.
- **Unsafe-integer detection.** `JSON.parse` silently rounds integers beyond 2^53. The formatter scans the raw text and warns instead of quietly changing IDs.
- **BigInt for µs/ns timestamps**, so 19-digit values keep exact precision until they are divided down to milliseconds.
- **ISO 8601 only for date input.** `Date.parse` for other formats depends on the implementation.
- **Theme** uses a class on `<html>`, set by a tiny inline script before first paint. Only the `theme` key is stored in `localStorage`.
- **Regex tester in a Web Worker** (added 2026-10-23). Native `RegExp` cannot be interrupted, so each run goes to a same-origin worker (`new Worker(new URL(...), { type: "module" })`, bundled by Turbopack) that is terminated after 2 seconds. No dependency was added, and the existing CSP allows the worker. See regex-tester.md.
- **CSP in a `<meta>` tag** rather than a header. See deployment-guide.md.

## Hosting

The recommended host is any free static host. Cloudflare Pages reads `public/_headers` and serves `404.html` automatically. Netlify reads the same `_headers` format. GitHub Pages works too but ignores `_headers`. Free-tier limits and terms change; check the provider's current pricing page before deploying. This project has not verified them.
