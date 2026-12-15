# DevPenh

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Free developer tools that keep your data in your browser** — [devpenh.com](https://devpenh.com/)

Format and compare JSON, decode JWTs, test regexes, encode URLs and Base64,
convert timestamps, and generate Flutter code from JSON, colours and SVG. Free,
fast, no accounts, and nothing you paste is ever uploaded.

![The DevPenh homepage](docs/images/home.png)

## Why

Every tool here runs entirely in the browser. JSON payloads, JWTs and tokens
are parsed in JavaScript on your own device — they are never sent to a
server, logged or stored. That makes the tools safe for production
configuration files and tokens that would not belong in an online form.

## Tools

12 tools, one page each:

| Tool                                                                               | What it does                                                                                              |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [JSON Formatter & Validator](https://devpenh.com/tools/json-formatter/)            | Pretty-print, minify, validate and repair JSON, with the exact line and column of the first error         |
| [JSON Diff](https://devpenh.com/tools/json-diff/)                                  | Compare two JSON documents and list every difference by path; ignore array order, match by key, skip keys |
| [JSON to Dart](https://devpenh.com/tools/json-to-dart/)                            | Generate null-safe Dart models from a JSON response, as plain Dart, `json_serializable` or `freezed`      |
| [JSON to JSON Schema](https://devpenh.com/tools/json-to-json-schema/)              | Infer a draft 2020-12 or draft-07 schema from sample JSON, then validate against it                       |
| [JWT Decoder](https://devpenh.com/tools/jwt-decoder/)                              | Read the header and claims, the expiry and the not-before time, without the secret                        |
| [Regex Tester](https://devpenh.com/tools/regex-tester/)                            | Test JavaScript regular expressions with live matches, groups and a replace preview                       |
| [URL Encoder & Decoder](https://devpenh.com/tools/url-encoder/)                    | Component, URI and form encoding, plus a URL parser that shows each query parameter                       |
| [Base64 Encoder & Decoder](https://devpenh.com/tools/base64-encoder/)              | Base64 and Base64URL for tokens, data URIs and files                                                      |
| [Unix / POSIX Timestamp Converter](https://devpenh.com/tools/timestamp-converter/) | Epoch seconds and milliseconds to UTC and local dates, and back                                           |
| [Flutter Color Converter](https://devpenh.com/tools/flutter-color/)                | Hex, `rgb()`, `hsl()` and CSS names to Flutter `Color` and back                                           |
| [SVG to Flutter CustomPainter](https://devpenh.com/tools/svg-to-flutter/)          | SVG markup or path data to a `CustomPainter`, with no third-party package                                 |
| [Flutter BoxShadow Generator](https://devpenh.com/tools/flutter-box-shadow/)       | CSS `box-shadow` to Flutter `BoxShadow`, with the blur conversion spelled out                             |

![The JSON Formatter tool](docs/images/json-formatter.png)

## Guides

26 written guides, each one tested against a real runtime before publishing:
exact `JSON.parse` error messages from Chrome, Safari, Firefox, Node.js and
Python; Flutter `TypeError`s and their fixes; JWT decoding versus signature
verification; `exp`, `iat` and `nbf`; URL encoding; Unix timestamps; Ajv and
JSON Schema.

Browse them at [devpenh.com/guides](https://devpenh.com/guides/).

![The DevPenh guides hub](docs/images/guides.png)

## How it is built

- **Next.js 16** static export (`output: "export"`). No server, no API routes,
  no database — the whole site is prerendered files on a CDN.
- **React 19** and **Tailwind CSS v4**.
- **TypeScript**, **Vitest** and **Testing Library**.
- Deployed on **Cloudflare Workers** static assets with a custom domain.

The pure logic lives in `src/lib/tools/*.ts` with a colocated test for each
module; the tool interfaces are client components in `src/components/tools/`.

## Development

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # unit + component tests (Vitest)
npm run check        # format, lint, typecheck, tests, production build
```

Production build: `NEXT_PUBLIC_SITE_URL=https://devpenh.com npm run build`
writes static files to `out/`. See
[docs/deployment-guide.md](docs/deployment-guide.md).

## Privacy

- Tool input never leaves the page: no network calls with your data, no
  logging, no storage, no `eval`.
- No accounts, no cookies for the tools, no telemetry of what you type.
- The site loads privacy-friendly analytics and, when enabled, ads. Both are
  documented on the [privacy page](https://devpenh.com/privacy/).

## Docs

- Spec: [docs/implement.md](docs/implement.md)
- Plan and status: [docs/implementation-plan.md](docs/implementation-plan.md)
- Research: [market](docs/market-research.md), [competitors](docs/competitor-analysis.md), [keywords](docs/keyword-opportunities.md)
- Monetization: [plan](docs/monetization-plan.md), [ads](docs/ad-monetization.md), [affiliates](docs/affiliate-research.md)
- SEO: [strategy](docs/seo-strategy.md), [content calendar](docs/content-calendar.md)
- Engineering: [technology decisions](docs/technology-decisions.md), [testing report](docs/testing-report.md), [known limitations](docs/known-limitations.md)

## Links

- Website: [devpenh.com](https://devpenh.com/)
- Guides: [devpenh.com/guides](https://devpenh.com/guides/)
- Source: [github.com/ChanPenhYorn/dev_tool](https://github.com/ChanPenhYorn/dev_tool)
- DevHunt: [devhunt.org/tool/devpenh](https://devhunt.org/tool/devpenh)
- dev.to: [dev.to/chanpenh](https://dev.to/chanpenh)
- Hashnode: [devpenh.hashnode.dev](https://devpenh.hashnode.dev/)
- Medium: [medium.com/@yornchanpenh666](https://medium.com/@yornchanpenh666)
- GitHub: [github.com/ChanPenhYorn](https://github.com/ChanPenhYorn)

## License

MIT — see [LICENSE](LICENSE). The code is free to use, modify and redistribute.
