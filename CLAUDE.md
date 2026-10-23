# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

A free, open-source, English-language developer-utilities site (brand: "DevPenh", set by `SITE_NAME` in `src/lib/site.ts`; the spec's "DevKit Tools" was dropped because that name is already used elsewhere). The original spec is `docs/implement.md`, and status and next steps are in `docs/implementation-plan.md`. Research, SEO and monetization docs in `docs/` separate verified facts from assumptions; keep it that way.

## Commands

```bash
npm run dev            # dev server
npm test               # vitest run (all tests)
npx vitest run src/lib/tools/jwt.test.ts      # single file
npx vitest run -t "detects added"              # single test by name
npm run lint           # eslint (flat config)
npm run typecheck      # next typegen && tsc --noEmit (typegen creates LayoutProps/PageProps globals)
npm run format         # prettier --write .
npm run build          # static export to out/
npm run check          # format:check + lint + typecheck + test + build
npm run deploy         # build for https://tool.yornchanpenh.com with ads on + wrangler deploy (live site!)
```

Production is live at https://tool.yornchanpenh.com on Cloudflare Workers static assets (`wrangler.jsonc`); deploying publishes publicly, so only run it when the user asks. Set `NEXT_PUBLIC_SITE_URL` for production builds; canonical URLs, the sitemap and robots.txt fall back to `https://example.com`.

## Architecture

- **Static export only** (`output: "export"`, `trailingSlash: true` in `next.config.ts`). No API routes, Server Actions, `headers()`, redirects, middleware/proxy, `next/image` optimisation or `cacheComponents`; they don't work with static export. Every route must prerender.
- **Pure logic in `src/lib/tools/*.ts`**, with a colocated `*.test.ts` for each module. No React and no I/O there. `jsonLocate.ts` is a strict JSON scanner that runs only after `JSON.parse` fails, to give browser-independent line and column numbers.
- **Tool UIs in `src/components/tools/*.tsx`** are `"use client"` components that call the lib functions in `useMemo`. Shared primitives (`Button`, `CopyButton`, `TextArea`, `Alert`, `Segmented`) are in `src/components/ui.tsx`. Anything time-dependent uses `useNow()` (returns null until mounted) to avoid hydration mismatches.
- **Pages** (`src/app/tools/<slug>/page.tsx`) are server components. Each wraps its tool in `ToolPage`, which provides breadcrumbs, BreadcrumbList JSON-LD, the privacy note, related links and docs, and passes `intro`, `privacy` and `docs` content.
- **Registries in `src/lib/site.ts`** (`TOOLS`, `GUIDES`) drive the homepage, footer, related links and `sitemap.ts`. Adding a tool or guide means adding a registry entry plus a page. Metadata comes from `toolMetadata(slug)` / `pageMetadata()` in `src/lib/metadata.ts`, which set the canonical URL and repeat the Open Graph fields, because Next.js does not deep-merge `openGraph`.
- **Theming:** CSS variables in `src/app/globals.css` are mapped to Tailwind v4 colors (`bg-bg`, `text-fg-muted`, `border-border`, `text-accent` and so on). Dark mode is a `.dark` class on `<html>`, set by an inline script in `layout.tsx`.
- **CSP** is a `<meta>` tag in `layout.tsx`, not an HTTP header (see `docs/testing-report.md`). Other headers are in `public/_headers`. Any new third-party script (ads, analytics) must be added to the CSP and disclosed in `/privacy/`.

## Rules from the spec

- Free and open source only. Prefer MIT, Apache-2.0 or BSD. Check license and maintenance before adding a dependency, and record it in `docs/technology-decisions.md`.
- Tool input never leaves the browser: no network calls with user data, no logging or storing input, no `eval`. Don't add "load from URL" features.
- Never fabricate data: no invented keyword volumes, RPM or CPC, commissions, stats, testimonials or ratings. Label anything unverified.
- Don't deploy, buy domains, create accounts or apply to ad or affiliate programs without the user's approval. Ads stay disabled until approved, and are never placed inside tool input or output.
- Guide and tool-doc code examples must be checked against a real runtime before publishing.
- Report checks honestly, and never weaken tests to make a build pass.
