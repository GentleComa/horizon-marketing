# StartupAnthology.com — Marketing Site

The public marketing website for [Startup Anthology](https://startupanthology.com) and its flagship product, **Horizon** — a financial modeling platform for startups and small businesses.

**Live site:** [startupanthology.com](https://startupanthology.com)
**Horizon app:** [horizon.startupanthology.com](https://horizon.startupanthology.com)

---

## Stack

| Layer    | Technology                                                 |
| -------- | ---------------------------------------------------------- |
| Frontend | React 19 + TypeScript + Vite 7                             |
| Styling  | Tailwind CSS 4 + shadcn/ui                                 |
| Backend  | Express 4 + tRPC 11 + SuperJSON                            |
| Database | Neon PostgreSQL (Drizzle ORM)                              |
| Auth     | Email/password + bcrypt + JWT sessions, TOTP MFA for admin |
| Hosting  | Render (Node.js web service)                               |
| Assets   | Cloudflare R2 (`assets.startupanthology.com`)              |
| DNS      | Cloudflare                                                 |

---

## Getting Started

```bash
pnpm install
pnpm dev          # Dev server with HMR on port 3000
pnpm build        # Production build (Vite frontend + esbuild server)
pnpm start        # Run production server
pnpm check        # TypeScript type checking
pnpm format       # Prettier formatting
pnpm test         # Run all Vitest tests
pnpm db:push      # Generate and run Drizzle migrations
```

---

## URL Scheme

All signup/login URLs are defined in `client/src/lib/constants.ts`:

| Constant                | Value                                            | Usage                        |
| ----------------------- | ------------------------------------------------ | ---------------------------- |
| `LOGIN_URL`             | `horizon.startupanthology.com/auth`              | Log In buttons               |
| `SIGNUP_URL("beta")`    | `horizon.startupanthology.com/auth?plan=beta`    | Join Beta CTAs               |
| `SIGNUP_URL("free")`    | `horizon.startupanthology.com/auth?plan=free`    | Free plan CTAs               |
| `SIGNUP_URL("pro")`     | `horizon.startupanthology.com/auth?plan=pro`     | Pro plan CTAs                |
| `SIGNUP_URL("premium")` | `horizon.startupanthology.com/auth?plan=premium` | Premium plan CTAs            |
| `DEMO_URL`              | `horizon.startupanthology.com/demo`              | iframe src for embedded demo |

With `?plan=X`, the user lands directly on registration with that plan pre-selected. Without a plan param, they go through the normal login → "Create account" → plan-select flow.

---

## Site Structure

### Public Pages

| Route                          | Page             | Description                                                                   |
| ------------------------------ | ---------------- | ----------------------------------------------------------------------------- |
| `/`                            | Home             | Hero, beta banners, business types, features, model explorer, pricing summary |
| `/features`                    | Features         | Full feature breakdown, beta access section                                   |
| `/pricing`                     | Pricing          | Free / Pro / Premium tiers with beta framing, Forecaster Pro add-on           |
| `/demo`                        | Live Demo        | Embedded iframe of `horizon.startupanthology.com/demo`                        |
| `/methodology`                 | Methodology      | Health Score transparency report, downloadable PDF                            |
| `/about`                       | About            | Mission, team, Startup Anthology story                                        |
| `/resources`                   | Resources        | Educational guides, blog articles, glossary, demo                             |
| `/blog`                        | Blog             | Articles on financial modeling and startup finance (from DB)                  |
| `/blog/:slug`                  | Blog Post        | Individual article with related articles, SEO meta                            |
| `/contact`                     | Contact          | Contact form with demo, scheduling, and support cards                         |
| `/guides`                      | Guides Index     | All educational guides                                                        |
| `/guides/getting-started`      | Getting Started  | 7-step intro to financial modeling                                            |
| `/guides/saas-financial-model` | SaaS Guide       | SaaS-specific modeling walkthrough                                            |
| `/guides/financial-statements` | Statements Guide | Income Statement, Balance Sheet, Cash Flow                                    |
| `/whats-new`                   | Changelog        | Product updates (from DB)                                                     |
| `/brand`                       | Brand Guide      | Visual identity, voice, and design principles (footer-only link, noindex)     |
| `/legal/privacy-policy`        | Privacy Policy   | —                                                                             |
| `/legal/terms-of-service`      | Terms of Service | —                                                                             |

### Admin Pages (MFA-gated)

| Route                | Description                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------- |
| `/admin`             | Analytics dashboard — KPI cards, page views chart, traffic sources, top pages, campaign UTMs |
| `/admin/mfa`         | MFA setup                                                                                    |
| `/admin/blog`        | Blog CMS                                                                                     |
| `/admin/changelog`   | Changelog manager                                                                            |
| `/admin/contacts`    | Contact form submissions                                                                     |
| `/admin/content`     | Page content editor — edit hero text on public pages without code                            |
| `/admin/experiments` | A/B testing management — create experiments, view variant stats, toggle status               |
| `/admin/links`       | UTM short link manager — create `startupanthology.com/go/<slug>` links, track click counts   |

---

## Business Types

Horizon supports **11 business types** in 4 categories:

| Category               | Types                                                |
| ---------------------- | ---------------------------------------------------- |
| Digital & Tech         | SaaS, E-Commerce, Marketplace                        |
| Services               | Professional Services, Hybrid & Custom, Pre-Revenue  |
| Property & Development | Land Development, Real Estate, Homestead Development |
| Specialty              | Contractor, Equipment Leasing, Insurance Broker      |

---

## Beta Program

Horizon is currently in beta with 100 total seats. Beta: $25/mo for Premium + Forecaster Pro (full value: $100/mo), 12-month price lock.

The marketing site reflects this across all pages:

- All primary CTAs say "Join Beta" and link to `SIGNUP_URL("beta")`
- Homepage has a top notification bar and CTA strip between hero and business types
- Pricing page has a beta banner pill below the hero
- Pricing cards link to plan-specific signup URLs (`?plan=free`, `?plan=pro`, `?plan=premium`)
- Trust badge reads "Beta open now · Free plan available"

---

## Key Files

```
client/src/pages/                    All public page components
client/src/pages/admin/              Admin-only page components
client/src/components/               Nav, Footer, shared UI
client/src/lib/constants.ts          BUSINESS_TYPES, BRAND colors, URLs, SIGNUP_URL
client/src/lib/site-content-defaults.ts  Default text for editable page copy
client/src/hooks/useSiteContent.ts   Hook for consuming editable content on public pages
client/src/App.tsx                   Route definitions (Wouter)
server/routers.ts                    tRPC root router (mounts all sub-routers)
server/routers/analytics.router.ts   Analytics + A/B testing tRPC procedures
server/routers/sitecontent.router.ts Public getByPage procedure for page content
server/db/                           Database operations (split by domain)
server/db/analytics.ts               Page view recording + aggregate query functions
server/db/links.ts                   Short link CRUD functions
server/links.ts                      GET /go/:slug redirect route (public, pre-tRPC)
server/routers/links.router.ts       tRPC admin procedures for short link management
drizzle/schema.ts                    Database schema (all tables)
render.yaml                          Render hosting config
docs/brand-guide.md                  Comprehensive brand system (editable on GitHub)
docs/utm-guide.md                    UTM campaign guide — naming convention, playbook, dashboard reference
```

---

## Brand

- **Primary color:** Gold `#bb935b`
- **Secondary:** Black `#1a1a1a`
- **Logo:** Startup Anthology wordmark + icon (stored in Cloudflare R2)
- **Tagline:** Educate. Equip. Elevate.
- **Tone:** Direct, informative, no jargon. Written for small business owners and operators.
- **Brand guide (web):** `/brand` — live reference for logos, colors, typography, voice, and messaging
- **Brand guide (doc):** `docs/brand-guide.md` — comprehensive system editable directly on GitHub

---

## RSS Feed

Live at `/feed.xml` — all blog posts in RSS 2.0 format. Autodiscovery link tag in `index.html`.

---

## Environment Variables

| Variable                    | Purpose                                                                         |
| --------------------------- | ------------------------------------------------------------------------------- |
| `DATABASE_URL`              | Neon PostgreSQL connection string                                               |
| `JWT_SECRET`                | Secret for signing JWT session tokens                                           |
| `MFA_SECRET_ENCRYPTION_KEY` | 32-byte hex key for AES-256-GCM encryption of TOTP seeds at rest                |
| `NODE_ENV`                  | `production` or `development`                                                   |
| `HCAPTCHA_SECRET_KEY`       | hCaptcha server-side secret                                                     |
| `VITE_HCAPTCHA_SITE_KEY`    | hCaptcha client-side site key (build time)                                      |
| `ADMIN_EMAIL`               | Email that gets auto-promoted to admin on registration                          |
| `VITE_ANALYTICS_ENDPOINT`   | Umami analytics script host URL (build time)                                    |
| `VITE_ANALYTICS_WEBSITE_ID` | Umami website ID (build time)                                                   |
| `LOG_LEVEL`                 | Pino log level: `trace` `debug` `info` `warn` `error` `fatal` (default: `info`) |

---

## Notes

### Service Worker Cleanup (temporary)

`client/index.html` contains an inline script that unregisters any existing service worker and clears all browser caches on page load. This was added when the PWA was removed (2026-04-02) to clean up caches for users who had previously installed the site. **Remove this script around 2026-05-01** once existing PWA users have cycled through.
