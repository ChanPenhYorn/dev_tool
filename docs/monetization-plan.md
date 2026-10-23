# Monetization Plan

Date: 2026-10-23. Owner: research track (spec section 7). Details: [ad-monetization.md](ad-monetization.md), [affiliate-research.md](affiliate-research.md).

**The $300–$500/month target is a long-term goal, not a forecast.** Every figure in the revenue model below is an **assumption** chosen to show how the inputs interact. None comes from measured data, and none is a published industry benchmark.

## 1. Strategy

| Phase | Trigger | Actions | Revenue sources |
|---|---|---|---|
| 0. Build | Now | Ship five tools, legal pages, first guides. Ads and affiliates **off**. | None |
| 1. Index and measure | Site live and verified in Search Console | Publish guides per [content-calendar.md](content-calendar.md); track impressions, clicks and engaged sessions per page. | None |
| 2. First monetization | Original content in place, steady organic visits, owner approval | Apply to AdSense (checklist in ad-monetization.md). Apply to 1–3 affiliate programs whose terms are verified (UptimeRobot, Better Stack, DigitalOcean). | Display ads (guides first, then one unit per tool page); affiliate links in 1–2 relevant guides |
| 3. Optimise | 3+ months of real data | Replace assumptions in the model with measured RPM, CTR and conversions. Double down on pages that earn impressions. | Same, plus EthicalAds if traffic exceeds its published 50k pageviews/month bar |

**Principles:**

- **Tools stay clean.** No ads inside tool areas, and no affiliate links on tool pages.
- **Monetization is concentrated in guides.** Guides carry the most explanatory text, so they suit ads, and their context suits relevant affiliate links.
- **No artificial traffic or click encouragement.** Every affiliate link carries a disclosure and `rel="sponsored"`.

## 2. Verified facts that shape the model

- AdSense pays out at **USD 100**. Methods for Cambodia are **check or wire** only, not EFT or Hyperwallet (https://support.google.com/adsense/answer/1709871, https://support.google.com/adsense/answer/1714397).
- EthicalAds requires **50k+ pageviews/month** and pays **70% revenue share** with a **$50** minimum. It states publishers "generally" see "around $2.50 per 1,000 pageviews (CPM)" when traffic is mostly EU and North America. That is the vendor's own statement, not a guarantee (https://www.ethicalads.io/publishers/, https://www.ethicalads.io/publisher-policy/).
- UptimeRobot and Better Stack both use a **$100** affiliate payout minimum via PayPal (see affiliate-research.md). Low earnings may therefore accumulate for months before any cash is received.

## 3. Revenue model (spreadsheet-ready)

Copy the CSV below into a spreadsheet. **All input rows are assumptions.** Formulas are given in the `formula` column so the computed rows update when inputs change.

- **Page RPM** is a placeholder. The site has no measured RPM. Replace it with the AdSense-reported page RPM once available.
- **Affiliate inputs** (click rate, conversion rate, average commission) are placeholders. Replace them with network-reported data.
- **Hosting cost** assumes a free static-hosting tier. Confirm against the hosting choice in technology-decisions.md (owned by the other engineer).
- **Domain cost** is a rough annual price, unverified. Check the registrar's price for the chosen TLD.

```csv
row,label,type,pessimistic,baseline,optimistic,formula
A,Monthly page views,assumption,5000,30000,80000,input
B,Share of page views with ads enabled,assumption,0.8,0.8,0.8,input (legal/no-ad pages excluded)
C,Page RPM (USD per 1000 ad-enabled page views),assumption,1.00,3.00,6.00,input - placeholder until AdSense data exists
D,Display ad revenue (USD),computed,4.00,72.00,384.00,=A*B*C/1000
E,Share of page views on guides with affiliate links,assumption,0.10,0.15,0.20,input
F,Affiliate link click-through rate on those views,assumption,0.01,0.02,0.03,input
G,Affiliate clicks,computed,5,90,480,=A*E*F
H,Conversion rate (click to paid customer),assumption,0.01,0.02,0.03,input
I,Conversions,computed,0.05,1.8,14.4,=G*H
J,Average commission per conversion in month (USD),assumption,10,20,30,input - placeholder; recurring programs pay monthly fractions
K,Affiliate revenue (USD),computed,0.50,36.00,432.00,=I*J
L,Gross revenue (USD),computed,4.50,108.00,816.00,=D+K
M,Hosting cost per month (USD),assumption,0,0,0,input - free static tier assumed; unverified
N,Domain cost per month (USD),assumption,1.25,1.25,1.25,input - assumes ~15 USD/year; unverified
O,Other costs per month (USD),assumption,0,0,0,input (email/CMP if paid)
P,Net revenue (USD),computed,3.25,106.75,814.75,=L-M-N-O
Q,Page views needed for 300 USD from ads alone,computed,375000,125000,62500,=300*1000/(B*C)
R,Page views needed for 500 USD from ads alone,computed,625000,208333,104167,=500*1000/(B*C)
```

### Reading the model

- **The target depends on assumptions that do not exist yet.** Under the placeholder baseline inputs, $300/month from ads alone would need roughly 125k monthly page views (row Q). Under pessimistic inputs it would need roughly 375k. These are **illustrations of sensitivity, not forecasts.**
- **Affiliate income is lumpy and recurring.** One recurring monitoring customer can matter more than thousands of page views. Track conversions individually.
- **Payout thresholds delay cash.** AdSense pays at $100, and the affiliates above pay at $100 via PayPal. At pessimistic levels, no payout may occur for a long period.
- **No timeline is assumed** for reaching any traffic level. Organic growth for a new domain is uncertain.

## 4. Measurement plan (replace assumptions with data)

| Metric | Source | Cadence | Replaces row |
|---|---|---|---|
| Page views, by tool vs guide | Privacy-conscious analytics (if adopted) or Search Console clicks as a lower bound | Weekly | A, E |
| Impressions, clicks, queries | Google Search Console | Weekly | (SEO validation) |
| Page RPM | AdSense reports | Monthly after approval | C |
| Affiliate clicks | Program dashboards (Impact, UptimeRobot, Better Stack) | Monthly | F, G |
| Conversions, commission | Program dashboards | Monthly | H, I, J |
| Actual hosting and domain invoices | Provider bills | Monthly | M, N, O |

**Decision rule:** after 3 months of approved monetization, compare actual rows C, F, H and J with the baseline assumptions. Rewrite the plan around whichever source actually earns. If the gap to $300/month exceeds 10×, prioritise content and tools that earn impressions over monetization tweaks.
