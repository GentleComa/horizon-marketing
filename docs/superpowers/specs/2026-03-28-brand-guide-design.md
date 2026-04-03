# Brand Guide & Page Content Editor — Design Spec

**Date**: 2026-03-28
**Status**: Approved

---

## Context

Startup Anthology's brand identity is currently distributed across `index.css` (CSS variables), `constants.ts` (BRAND/IMAGES constants), component header comments, and internal docs. There is no consolidated, shareable brand reference — making it harder to onboard freelancers, brief partners, or maintain visual consistency across new pages.

Additionally, Jeremy needs a lightweight way to update page copy (hero headlines, subheadlines, CTAs) without requiring Claude Code or a code deploy — particularly when hitting token limits.

This spec covers three deliverables built in a single implementation pass.

---

## Deliverable 1: `/brand` — Public Brand Guide Page

A public-facing page at `/brand` that documents the Startup Anthology visual identity and voice. Accessible to anyone with the URL. Only linked in the footer (Legal column, below Admin).

### Sections

1. **Brand Identity** — SA (company) vs. Horizon (product) relationship, each tagline, the "Horizon by Startup Anthology" formulation
2. **Logo** — All 5 variants displayed live using `BRAND` CDN URLs: Horizontal Light, Horizontal Dark, Black, White, Square. Usage guidance per variant (which bg to use each on, minimum size)
3. **Color Palette** — Live rendered swatches for SA Gold (`#bb935b`), SA Black (`#1a1a1a`), White, Secondary (~`#f5f5f5`), Muted Text (~`#6b6b6b`), Border (~`#e5e5e5`). Show hex + oklch value for each
4. **Typography** — Live type specimens for Lato 900 (H1/titles), League Spartan 700 (H2/H3 headings), Montserrat 400 (body), Montserrat 600 uppercase tracked (labels/eyebrows). Show font name, weight, and use case for each
5. **Voice & Tone** — "Warm Precision" philosophy, do/don't side-by-side examples, key tone principles (direct, empathetic, plain-spoken, anti-jargon, second person)
6. **Messaging** — Core value propositions, CTA label conventions (primary gold vs. outline secondary, ArrowRight pattern), trust signal patterns, terminology glossary (Forecaster Pro, Health Score, Smart defaults, etc.)

### Implementation

- **File**: `client/src/pages/BrandGuide.tsx`
- Follows standard public page structure: `<Nav />`, `<main className="pt-16">`, `<Footer />`
- All colors, logos, fonts pulled from existing `BRAND` constants and CSS variables — no hardcoded duplicates
- Section anchors (`#logo`, `#colors`, `#typography`, `#voice`, `#messaging`) for linking
- No tRPC calls — fully static component
- Add `<Helmet>` with `noindex, nofollow` (brand guide is not meant to rank in search)

### Route & Footer

`client/src/App.tsx`: Add `/brand` route (lazy loaded, public — no admin gate)

`client/src/components/Footer.tsx`: Add Brand Guide link in the Legal column, immediately below the Admin link:

```tsx
<li>
  <Link
    href="/brand"
    className="text-sm text-white/40 hover:text-white transition-colors no-underline"
  >
    Brand Guide
  </Link>
</li>
```

---

## Deliverable 2: `docs/brand-guide.md` — Comprehensive Markdown Brand System

A comprehensive brand system document that lives in the repo. Editable directly on GitHub.com without any code tools.

### Sections (superset of the web page)

Everything in the web page, PLUS:

- **Design Philosophy** — Full "Warm Precision" write-up: Scandinavian-influenced, clean/warm/human, Notion meets Stripe with more warmth
- **Color System Detail** — Light mode vs. dark mode token mapping, transparency variants (`${BRAND.gold}08` through `${BRAND.gold}20`), chart color palette
- **Component Patterns** — Gold icon container pattern, button patterns (gold CTA via inline style, not variant), card patterns, nav/footer patterns
- **Layout System** — Max-width conventions (`max-w-6xl` primary, `max-w-3xl` content), container padding, section spacing, grid patterns
- **Imagery Guidelines** — CDN base URL, available hero/marketing images, OG image specs
- **HK Grotesk Note** — Documented in Canva brand kit as subheading font, not currently loaded or used
- **Do's & Don'ts** — Explicit usage rules with examples

**File**: `docs/brand-guide.md`

---

## Deliverable 3: `/admin/content` — Page Content Editor

A new admin tool that lets Jeremy edit key text blocks on public pages from the browser — changes go live immediately without a deploy or code edit.

### Architecture

**Data layer**: Uses the existing `siteContent` table (already in `drizzle/schema.ts`):

- `key` — unique identifier like `home.hero.headline`
- `page` — `home`, `about`, `features`, `pricing`
- `section` — e.g. `hero`, `cta`
- `value` — the editable text
- `label` — human-readable name shown in the editor
- `type` — always `text` for this use case

**Default content map**: `client/src/lib/site-content-defaults.ts`

- A typed constant mapping every content key to its metadata + default value
- Used as fallback by both the editor UI and public pages
- Must include `section` (required by `admin.createContent` tRPC procedure)
- Example:
  ```ts
  type ContentBlock = { label: string; section: string; defaultValue: string };
  export const SITE_CONTENT_DEFAULTS: Record<string, ContentBlock> = {
    "home.hero.headline": {
      label: "Hero Headline",
      section: "hero",
      defaultValue: "Financial Modeling, without the spreadsheets.",
    },
    "home.hero.subheadline": {
      label: "Hero Subheadline",
      section: "hero",
      defaultValue: "Describe Your Business. Horizon Builds the Model.",
    },
    "home.hero.cta_primary": {
      label: "Primary CTA Label",
      section: "hero",
      defaultValue: "Join Beta",
    },
    // ... etc.
  };
  ```

**Editable blocks per page** (key text that changes most often):

| Page     | Block               | Key                         |
| -------- | ------------------- | --------------------------- |
| Home     | Hero headline       | `home.hero.headline`        |
| Home     | Hero subheadline    | `home.hero.subheadline`     |
| Home     | Hero body text      | `home.hero.body`            |
| Home     | Primary CTA label   | `home.hero.cta_primary`     |
| Home     | Secondary CTA label | `home.hero.cta_secondary`   |
| Home     | Trust signal text   | `home.hero.trust_signal`    |
| About    | Page headline       | `about.hero.headline`       |
| About    | Page subheadline    | `about.hero.subheadline`    |
| Features | Page headline       | `features.hero.headline`    |
| Features | Page subheadline    | `features.hero.subheadline` |
| Pricing  | Page headline       | `pricing.hero.headline`     |
| Pricing  | Page subheadline    | `pricing.hero.subheadline`  |
| Pricing  | Beta banner text    | `pricing.beta.banner`       |

### tRPC changes

**Existing admin procedures** (already in `server/routers/admin.router.ts`) — **no changes needed**:

- `admin.listContent` — lists all DB content rows
- `admin.createContent` — creates a new content row
- `admin.updateContent` — updates a row's value by `id`

**New public procedure** — add a new router `server/routers/sitecontent.router.ts`:

```ts
export const siteContentRouter = router({
  getByPage: publicProcedure
    .input(z.object({ page: z.string() }))
    .query(async ({ input }) => {
      // Returns Record<key, value> for all rows where page = input.page
      // Empty object if DB unavailable
    }),
});
```

Register as `siteContent` in `server/routers.ts`.

### Admin UI: `ContentEditor.tsx`

**File**: `client/src/pages/admin/ContentEditor.tsx`

- 4 page tabs: Home, About, Features, Pricing
- For each tab, renders a block card per entry in `SITE_CONTENT_DEFAULTS` for that page
- Block card shows:
  - Label (human-readable, e.g. "Hero Headline")
  - Content key in muted text (e.g. `home.hero.headline`)
  - Textarea with current value (DB value if exists, else default value)
  - "Using default" badge if no DB override exists
  - Save button (calls `createContent` or `updateContent` depending on whether DB row exists)
  - Reset button (calls `deleteContent` if a DB row exists; no-op if already at default)
- Per-block save — not a single global save
- Success/error toast feedback per save

**Client-side hook**: `client/src/hooks/useSiteContent.ts`

- Calls `trpc.siteContent.getByPage({ page })`
- Returns a merged object: `{ ...defaults, ...dbValues }` so callers always get a value
- Used by public pages to consume editable content with fallback to defaults

**Public page consumption pattern** (applied to Home, About, Features, Pricing):

```tsx
const content = useSiteContent('home')
// ...
<h1>{content['home.hero.headline']}</h1>
```

### Admin Sidebar

`client/src/components/AdminDashboardLayout.tsx` — add to `navItems` array in "Content" section:

```ts
{ href: '/admin/content', icon: LayoutTemplate, label: 'Page Content', section: 'Content' }
```

Import `LayoutTemplate` from `lucide-react`.

### Route

`client/src/App.tsx`: Add `/admin/content` route inside `<AdminPage>` wrapper (same pattern as `/admin/blog`, `/admin/changelog`).

---

## Files to Create

| File                                       | Purpose                                           |
| ------------------------------------------ | ------------------------------------------------- |
| `client/src/pages/BrandGuide.tsx`          | Public /brand page                                |
| `client/src/pages/admin/ContentEditor.tsx` | Admin page content editor                         |
| `client/src/lib/site-content-defaults.ts`  | Default content map used by editor + pages        |
| `client/src/hooks/useSiteContent.ts`       | Hook for public pages to consume editable content |
| `server/routers/sitecontent.router.ts`     | Public `getByPage` tRPC procedure                 |
| `docs/brand-guide.md`                      | Comprehensive markdown brand system doc           |

## Files to Modify

| File                                             | Change                                              |
| ------------------------------------------------ | --------------------------------------------------- |
| `client/src/App.tsx`                             | Add `/brand` + `/admin/content` routes              |
| `client/src/components/Footer.tsx`               | Add Brand Guide link below Admin in Legal column    |
| `client/src/components/AdminDashboardLayout.tsx` | Add Page Content to nav items                       |
| `server/routers.ts`                              | Register new `siteContentRouter`                    |
| `client/src/pages/Home.tsx`                      | Consume `useSiteContent('home')` for key blocks     |
| `client/src/pages/About.tsx`                     | Consume `useSiteContent('about')` for key blocks    |
| `client/src/pages/Features.tsx`                  | Consume `useSiteContent('features')` for key blocks |
| `client/src/pages/Pricing.tsx`                   | Consume `useSiteContent('pricing')` for key blocks  |

---

## Verification

1. `pnpm check` — no TypeScript errors
2. Visit `/brand` — all 6 sections render, logos load from CDN, color swatches display correctly, footer shows Brand Guide link below Admin
3. Visit `/admin/content` — page tabs work, blocks show defaults when DB is empty, saving a value persists to DB and shows "Using override" indicator
4. Edit the Home hero headline in admin → visit homepage → new value renders
5. Reset the block in admin → homepage returns to hardcoded default
6. `docs/brand-guide.md` exists and is editable on GitHub.com
