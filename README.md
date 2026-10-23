# DevPenh

Free developer utilities that run entirely in the browser: JSON formatter and validator, JSON diff, JWT decoder, URL encoder/decoder, and Unix timestamp converter. Built as a fully static Next.js export, with no backend.

## Development

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # unit + component tests (Vitest)
npm run check        # format, lint, typecheck, tests, production build
```

Production build: `NEXT_PUBLIC_SITE_URL=https://your-domain npm run build` outputs static files to `out/`. See [docs/deployment-guide.md](docs/deployment-guide.md).

## Docs

- Spec: [docs/implement.md](docs/implement.md)
- Plan and status: [docs/implementation-plan.md](docs/implementation-plan.md)
- Research: [market](docs/market-research.md), [competitors](docs/competitor-analysis.md), [keywords](docs/keyword-opportunities.md)
- Monetization: [plan](docs/monetization-plan.md), [ads](docs/ad-monetization.md), [affiliates](docs/affiliate-research.md)
- SEO: [strategy](docs/seo-strategy.md), [content calendar](docs/content-calendar.md)
- Engineering: [technology decisions](docs/technology-decisions.md), [testing report](docs/testing-report.md), [known limitations](docs/known-limitations.md)
