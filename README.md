# StartupAnthology.com — Marketing Site

The public marketing website for [Startup Anthology](https://startupanthology.com) and its flagship product, **Horizon** — a financial forecasting platform for startup employees and founders.

**Live site:** [startupanthology.com](https://startupanthology.com)
**Horizon app:** [horizon.startupanthology.com](https://horizon.startupanthology.com)

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS 4 + shadcn/ui |
| Backend | Express 4 + tRPC 11 |
| Database | MySQL (Drizzle ORM) |
| Auth | Manus OAuth |
| Hosting | Manus (custom domain: startupanthology.com) |

---

## Site Structure

### Public Pages

| Route | Page | Description |
|---|---|---|
| `/` | Home | Hero, business type strip, core features, model explorer, objection handling, pricing CTA |
| `/features` | Features | Full feature breakdown, business model support, AI tools |
| `/pricing` | Pricing | Free / Pro / Premium tiers, Forecaster Pro add-on |
| `/methodology` | Methodology | Calculus-based forecasting approach, downloadable PDF report |
| `/about` | About | Mission, team, Startup Anthology story |
| `/resources` | Resources | Educational guides, blog articles, Methodology PDF download |
| `/blog` | Blog | 12 original articles on financial modeling and startup finance |
| `/blog/:slug` | Blog Post | Individual article pages with related articles, SEO meta |
| `/contact` | Contact | Contact form with topic routing |
| `/guides` | Guides Index | All three Educational Guides listed |
| `/guides/getting-started` | Getting Started Guide | 7-step intro to financial modeling with Horizon |
| `/guides/saas-financial-model` | SaaS Model Guide | SaaS-specific modeling: MRR, churn, LTV:CAC, NRR |
| `/guides/financial-statements` | Financial Statements Guide | Income Statement, Balance Sheet, Cash Flow Statement |
| `/legal/privacy-policy` | Privacy Policy | — |
| `/legal/terms-of-service` | Terms of Service | — |

### Admin Pages (authenticated)

| Route | Description |
|---|---|
| `/admin` | Overview dashboard |
| `/admin/users` | User management |
| `/admin/pdf-downloads` | PDF download analytics |
| `/admin/contact-forms` | Contact form submissions |
| `/admin/ab-testing` | A/B test management |

---

## Business Types Supported

Horizon supports **9 business types**. All are reflected across the marketing site (Home, Features, Pricing, Methodology, Contact form):

1. SaaS
2. E-Commerce
3. Professional Services
4. Marketplace
5. Land Development
6. Real Estate
7. Homestead Development
8. Contractor/Construction *(added Feb 22, 2026)*
9. Custom

---

## Blog Articles

12 original articles at `/blog`, each with a dedicated detail page, category tag, read time, and related articles:

| Slug | Title | Category |
|---|---|---|
| `saas-runway-bank-balance-trap` | SaaS Runway: The Bank Balance Trap | SaaS |
| `marketplace-gmv-vs-revenue` | Marketplace Dynamics: GMV vs. Revenue | Business Models |
| `service-business-cash-flow-gaps` | Managing Cash Flow Gaps in a Service Business | Business Models |
| `scenario-planning-guide` | Best Case, Worst Case: How to Build Scenarios | Strategy |
| `hiring-budget-guide` | Budgeting for Teams: Salary vs. Fully Loaded Cost | Strategy |
| `ltv-cac-explained` | LTV:CAC Ratio — The Metric Investors Obsess Over | SaaS |
| `understanding-forecast-logic-flow` | Understanding Your Forecast's Flow: From Inputs to Net Income | Getting Started |
| `guided-setup-wizard-tutorial` | Build Your First Financial Model in Minutes | Getting Started |
| `comparing-financial-scenarios` | Reading Your Scenario Results: What the Numbers Are Telling You | Strategy |
| `job-costing-for-contractors` | Understanding Job Costing for Contractors | Business Models |
| `real-estate-noi-cap-rate` | Real Estate NOI and Cap Rate Analysis | Business Models |
| `land-development-absorption-rate` | Managing Absorption Rate in Land Development | Business Models |

---

## Educational Guides

Three full-length guides at `/guides`:

| Route | Title |
|---|---|
| `/guides/getting-started` | Getting Started with Financial Modeling |
| `/guides/saas-financial-model` | How to Build a SaaS Financial Model |
| `/guides/financial-statements` | Understanding Your Financial Statements |

---

## RSS Feed

Live at `/feed.xml` — all 12 blog posts in RSS 2.0 format. Autodiscovery link tag in `index.html`.

---

## Key Files

```
client/src/pages/          ← All public page components
client/src/components/     ← Nav, Footer, shared UI
client/src/lib/constants.ts ← BUSINESS_TYPES, BRAND colors, URLs
client/public/             ← Static assets (Methodology PDF, images)
server/rss.ts              ← RSS feed Express route
server/routers.ts          ← tRPC procedures (contact form, admin, analytics)
drizzle/schema.ts          ← Database schema
```

---

## Brand

- **Primary color:** Gold `#bb935b`
- **Font:** Inter (body), system serif (headings)
- **Logo:** Startup Anthology wordmark + icon
- **Tone:** Direct, informative, no jargon. Startup employees first, founders second.

---

## Development

```bash
pnpm install
pnpm dev          # Start dev server on :3000
pnpm build        # Production build
pnpm db:push      # Push schema changes to database
pnpm test         # Run Vitest tests
```

---

## Changelog

### Feb 27, 2026
- Added `/guides` index page
- Fixed footer copy to prioritize startup employees over founders
- Added cross-links between blog articles and Educational Guides
- Fixed broken blog link in Financial Statements guide

### Feb 26, 2026
- Created "Understanding Your Financial Statements" guide (`/guides/financial-statements`)
- Created "How to Build a SaaS Financial Model" guide (`/guides/saas-financial-model`)
- Created "Getting Started with Financial Modeling" guide (`/guides/getting-started`)
- Added Latest Articles section to Resources page
- Added RSS feed at `/feed.xml` with autodiscovery
- Added same-category related articles to all blog post pages
- Added category filter pill bar to blog index
- Added specific publish dates to all 12 blog posts

### Feb 25, 2026
- Added 12 original blog articles replacing placeholder content
- Renamed blog from "The Horizon Blog" to "The Startup Anthology Blog"
- Created BlogPost detail page with SEO meta, related articles, CTA
- Added Contractor/Construction to Contact form topic options (UI + tRPC validation)
- Regenerated Methodology PDF to include Contractor/Construction as 9th business type

### Feb 24, 2026
- Full site copy and SEO audit
- Added Open Graph and Twitter Card meta to all pages
- Added react-helmet-async for per-page SEO
- Removed placeholder social proof section from Home page
- Removed banned phrases from hero and brand statement copy
- Added brief Startup Anthology Suite mention across Home, About, Features, Pricing

### Feb 22, 2026
- Added Contractor/Construction as 9th business type across all pages (Home, Features, Pricing, Methodology)
- Updated `constants.ts` BUSINESS_TYPES array
- Updated Methodology PDF reference count from 8 to 9
