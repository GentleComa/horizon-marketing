> This file lives in the repo and can be edited directly at github.com — click the pencil icon on this file to edit without code tools.

# Startup Anthology Brand Guide

A comprehensive reference for anyone building new pages, creating marketing materials, or briefing collaborators on the Startup Anthology and Horizon brand.

---

## Table of Contents

1. [Brand Identity](#1-brand-identity)
2. [Design Philosophy](#2-design-philosophy)
3. [Logo](#3-logo)
4. [Color System](#4-color-system)
5. [Typography](#5-typography)
6. [Voice & Tone](#6-voice--tone)
7. [Messaging](#7-messaging)
8. [Component Patterns](#8-component-patterns)
9. [Layout System](#9-layout-system)
10. [Imagery Guidelines](#10-imagery-guidelines)
11. [Do's & Don'ts](#11-dos--donts)

---

## 1. Brand Identity

### Company vs. Product

| Attribute        | Startup Anthology                  | Horizon                                              |
| ---------------- | ---------------------------------- | ---------------------------------------------------- |
| What it is       | The company                        | The flagship product                                 |
| Legal entity     | Startup Anthology, LLC             | N/A                                                  |
| Website          | startupanthology.com               | horizon.startupanthology.com                         |
| Tagline          | Educate. Equip. Elevate.           | Financial Modeling, without the spreadsheets.        |
| Primary audience | Small business community           | Small business owners who need financial forecasting |
| Role in copy     | Company attribution, footer, legal | Product name, feature descriptions, CTAs             |

### Relationship Formulations

Use these constructions when both names appear together:

- "Horizon by Startup Anthology" — preferred introductory form
- "Startup Anthology's financial modeling platform, Horizon"
- "Startup Anthology builds tools and resources for small business owners and operators — the people doing the work of running and growing a business."

### What NOT to Say

- Do not say "Startup Anthology Horizon" (no space-separation branding)
- Do not refer to the company as "SA" in public-facing copy
- Do not describe Horizon as a "spreadsheet tool" — it replaces spreadsheets
- Do not call it "financial software" — use "financial modeling platform" or "forecasting platform"
- Do not use "startup" as a descriptor for Horizon's audience — Horizon targets small business owners, not just tech startups

---

## 2. Design Philosophy

### "Warm Precision"

The Startup Anthology visual system is built around a single design principle: **Warm Precision**.

Warm Precision is a deliberate rejection of the cold, sterile aesthetic common in fintech. Where most financial tools optimize for authority through distance — stark white space, icy blues, geometric sans-serifs — Startup Anthology uses warmth as a differentiator. The goal is to make serious financial work feel approachable without sacrificing credibility.

**Influences:** Scandinavian-influenced minimalism. Clean surfaces, considered negative space, and functional aesthetics that never feel clinical. If you're looking for a reference point: Notion meets Stripe, but with significantly more warmth.

### Key Principles

**Warm Minimalism**
Every element earns its place. Whitespace is generous. Components breathe. Nothing decorative is added unless it adds meaning. But the minimalism is warm — rounded corners, soft shadows, human copy — not cold or corporate.

**Soft Depth**
Depth is created through subtle layering: light shadows (`shadow-sm`, `shadow-md`), barely-there borders (`border-border/60`), and background tone shifts (`bg-secondary/30`). Heavy drop shadows and hard edges are avoided.

**Gold as Warmth**
The brand's gold (`#bb935b`) is not an accent color in the traditional sense — it is the warmth itself. It appears wherever human connection, action, or emphasis is needed: icon containers, CTAs, active states, hover highlights. It is never used for large background fills or text blocks.

**Pure White / Pure Black Base**
Light mode backgrounds are pure white (`oklch(1 0 0)` / `#ffffff`). Dark mode backgrounds are pure black (`oklch(0 0 0)` / `#000000`). The brand does not use off-white or dark gray as base surfaces — the contrast is intentional and creates clarity.

---

## 3. Logo

### Variants

| Variant          | Constant                    | CDN URL                                                         | Use Case                                   |
| ---------------- | --------------------------- | --------------------------------------------------------------- | ------------------------------------------ |
| Horizontal Light | `BRAND.logoHorizontalLight` | `https://assets.startupanthology.com/logo-horizontal-light.png` | Nav on light backgrounds                   |
| Horizontal Dark  | `BRAND.logoHorizontalDark`  | `https://assets.startupanthology.com/logo-horizontal-dark.png`  | Footer (dark background), dark mode nav    |
| Horizontal Black | `BRAND.logoHorizontalBlack` | `https://assets.startupanthology.com/logo-horizontal-black.png` | Print, monochrome contexts                 |
| Horizontal White | `BRAND.logoHorizontalWhite` | `https://assets.startupanthology.com/logo-horizontal-white.png` | Reversed on dark fills                     |
| Square           | `BRAND.logoSquare`          | `https://assets.startupanthology.com/logo-square.png`           | Favicons, social avatars, standalone marks |

### In Code

Always import from constants, never hardcode the CDN URL:

```typescript
import { BRAND } from "@/lib/constants";

// Correct
<img src={BRAND.logoHorizontalLight} alt="Startup Anthology" />

// Never do this
<img src="https://assets.startupanthology.com/logo-horizontal-light.png" alt="Startup Anthology" />
```

### Sizing

| Context                   | Class          | Notes                                                            |
| ------------------------- | -------------- | ---------------------------------------------------------------- |
| Navigation                | `h-12`         | `className="h-12 object-contain"` with `width="240" height="96"` |
| Footer                    | `h-8`          | `className="h-8 object-contain"`                                 |
| Standalone / CTA sections | `h-16` minimum | Use `h-20` for hero-level placements                             |
| Social / OG               | Square variant | 1200×630 for OG, native for social profiles                      |

### Clear Space Rule

Maintain clear space equal to the height of the "S" in Startup on all four sides. Never place the logo directly against an edge or another element.

### Never

- Stretch or distort the logo
- Apply the logo on a background where it has insufficient contrast
- Add a drop shadow to the logo
- Use the horizontal variant where a square mark is called for (favicon, profile photo)
- Recolor the logo
- Use a cropped or partial logo

---

## 4. Color System

### Brand Colors

| Name       | Hex       | oklch                | CSS Variable                                          |
| ---------- | --------- | -------------------- | ----------------------------------------------------- |
| SA Gold    | `#bb935b` | `oklch(0.65 0.1 85)` | `--accent` (light mode), `--primary` (dark mode)      |
| SA Black   | `#1a1a1a` | `oklch(0.15 0.01 0)` | `--primary` (light mode), `--foreground` (light mode) |
| Pure White | `#ffffff` | `oklch(1 0 0)`       | `--background` (light mode)                           |
| Pure Black | `#000000` | `oklch(0 0 0)`       | `--background` (dark mode)                            |

### Semantic Tokens (Light Mode)

| Token                  | Value                 | Usage                                              |
| ---------------------- | --------------------- | -------------------------------------------------- |
| `--background`         | `oklch(1 0 0)`        | Page background                                    |
| `--foreground`         | `oklch(0.15 0.01 0)`  | Body text                                          |
| `--primary`            | `oklch(0.15 0.01 0)`  | Primary buttons, strong emphasis                   |
| `--primary-foreground` | `oklch(1 0 0)`        | Text on primary buttons                            |
| `--accent`             | `oklch(0.65 0.1 85)`  | Gold accent — CTAs, icon highlights, active states |
| `--accent-foreground`  | `oklch(1 0 0)`        | Text on gold accent                                |
| `--card`               | `oklch(1 0 0)`        | Card backgrounds                                   |
| `--secondary`          | `oklch(0.97 0.005 0)` | Section backgrounds, subtle fills                  |
| `--muted`              | `oklch(0.96 0.005 0)` | Muted backgrounds                                  |
| `--muted-foreground`   | `oklch(0.45 0.01 0)`  | Secondary text, captions                           |
| `--border`             | `oklch(0.92 0.005 0)` | Default borders                                    |
| `--ring`               | `oklch(0.65 0.1 85)`  | Focus rings (gold)                                 |
| `--radius`             | `0.75rem`             | Base border radius                                 |

### Dark Mode Asymmetry

Dark mode is **not** a simple color inversion. Key differences:

- `--primary` flips to gold (`oklch(0.65 0.1 85)`) — gold becomes the dominant interactive color
- `--background` is pure black (`oklch(0 0 0)`), not dark gray
- `--card` is very dark gray (`oklch(0.1 0.005 0)`) to create subtle card lift
- Gold remains `--accent` but also becomes `--primary` and `--ring`

### Gold Transparency Variants

Used as inline styles with hex + alpha. In Tailwind, express as `bg-[${BRAND.gold}XX]`:

| Suffix | Alpha | Usage                                            |
| ------ | ----- | ------------------------------------------------ |
| `08`   | ~3%   | Very subtle tints (beta banner bg, CTA strip bg) |
| `10`   | ~6%   | Beta banner background                           |
| `12`   | ~7%   | Icon containers in feature cards                 |
| `15`   | ~8%   | Pill/badge backgrounds                           |
| `18`   | ~9%   | Dropdown icon containers (Resources nav)         |
| `20`   | ~12%  | Stronger tints                                   |

Example:

```tsx
// Icon container
<div style={{ backgroundColor: `${BRAND.gold}12` }}>
  <Icon style={{ color: BRAND.gold }} />
</div>

// Section tint
<section style={{ backgroundColor: `${BRAND.gold}08` }}>
```

### Chart Colors

All chart colors use oklch for perceptual uniformity:

| Token       | Value                  | Label                |
| ----------- | ---------------------- | -------------------- |
| `--chart-1` | `oklch(0.65 0.1 85)`   | Gold (primary)       |
| `--chart-2` | `oklch(0.55 0.08 155)` | Sage (secondary)     |
| `--chart-3` | `oklch(0.45 0.06 155)` | Deep sage (tertiary) |
| `--chart-4` | `oklch(0.7 0.08 85)`   | Light gold           |
| `--chart-5` | `oklch(0.6 0.04 60)`   | Warm tan             |

### In-Code Rule

Always reference gold via `BRAND.gold`, never hardcode:

```typescript
// Correct
style={{ backgroundColor: BRAND.gold }}
style={{ color: BRAND.gold }}

// Never
style={{ backgroundColor: "#bb935b" }}
```

---

## 5. Typography

### Font Stack

| Role                     | Font           | CSS Variable                    | Fallback                               |
| ------------------------ | -------------- | ------------------------------- | -------------------------------------- |
| Title / H1               | Lato           | `--font-title`                  | `ui-sans-serif, system-ui, sans-serif` |
| Heading / H2, H3         | League Spartan | `--font-heading`                | `ui-sans-serif, system-ui, sans-serif` |
| Body / Labels / Captions | Montserrat     | `--font-body`, `--font-caption` | `ui-sans-serif, system-ui, sans-serif` |

### Heading Weights (from CSS)

```css
h1 {
  font-family: var(--font-title); /* Lato */
  font-weight: 900;
}

h2,
h3 {
  font-family: var(--font-heading); /* League Spartan */
  font-weight: 700;
}

h4,
h5,
h6 {
  font-family: var(--font-body); /* Montserrat */
  font-weight: 600;
}
```

### Typical Tailwind Classes

| Element            | Tailwind Classes                                                          | Notes                      |
| ------------------ | ------------------------------------------------------------------------- | -------------------------- |
| Hero H1            | `text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]` | Lato 900 (applied via CSS) |
| Section H2         | `text-3xl sm:text-4xl font-bold`                                          | League Spartan 700         |
| Card H3            | `text-xl font-semibold font-sans`                                         | League Spartan 700         |
| H4 in cards        | `font-semibold font-sans`                                                 | Montserrat 600             |
| Body text          | `text-base leading-relaxed`                                               | Montserrat                 |
| Secondary text     | `text-sm text-muted-foreground leading-relaxed`                           | Montserrat                 |
| Caption / eyebrow  | `text-sm font-medium uppercase tracking-wider`                            | Often in gold              |
| Legal / disclaimer | `text-xs text-white/30` (footer)                                          | Montserrat                 |

### HK Grotesk

HK Grotesk appears in the Canva brand kit but is **not used** in the website codebase. Do not introduce it. Lato, League Spartan, and Montserrat are the three active typefaces.

---

## 6. Voice & Tone

### Principles

| Principle                 | Description                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| Plain language first      | Write for a business owner, not an MBA. If a word needs a glossary, replace it.          |
| Direct and confident      | State the benefit, then explain it. Avoid hedging ("may", "might", "could potentially"). |
| Human, not corporate      | Contractions are welcome. Warmth is intentional. Never sound like a press release.       |
| Respect the reader's time | Get to the point. Every sentence should earn its place.                                  |
| Specific over vague       | "23-tool AI agent" beats "powerful AI features." Real numbers build trust.               |

### Do / Don't Examples

| Context              | Do                                                             | Don't                                                                                              |
| -------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Product description  | "Describe your business. Horizon builds the model."            | "Our AI-powered solution leverages cutting-edge technology to streamline your financial workflow." |
| Feature copy         | "Change one assumption and every metric updates in real time." | "Dynamic recalculation ensures data consistency across all connected modules."                     |
| CTA                  | "Join Beta" / "Get Started — Free"                             | "Access Our Platform" / "Begin Your Journey"                                                       |
| Error / empty states | "No models yet. Start by describing your business."            | "No data available at this time."                                                                  |

---

## 7. Messaging

### Core Value Propositions

1. **No spreadsheets required.** Horizon builds and maintains the entire financial model — formulas, cross-references, and financial statement linkages — automatically.
2. **Built for your business type.** Eleven purpose-built models (SaaS, E-Commerce, Contractor, Real Estate, etc.) with revenue drivers, KPIs, and smart defaults specific to each business category.
3. **Change one number, update everything.** Assumptions flow through the entire model in real time. No manual recalculation, no broken references.
4. **Lender-ready from day one.** Horizon produces P&L, cash flow, and balance sheet projections formatted for SBA loan applications and investor decks.
5. **AI that explains the numbers.** Every plan includes a basic AI assistant that explains KPIs. Premium adds Forecaster Pro — a 23-tool AI agent that builds models through conversation.

### CTA Conventions

| Type          | Example                                         | Style                                                   |
| ------------- | ----------------------------------------------- | ------------------------------------------------------- |
| Primary CTA   | "Join Beta"                                     | Gold background (`BRAND.gold`), white text, `size="lg"` |
| Secondary CTA | "See Live Demo"                                 | `variant="outline"`, border-border                      |
| Ghost link    | "View full pricing details →"                   | `variant="ghost"`, muted foreground                     |
| Trust signals | "Free plan available · No credit card required" | `text-sm text-muted-foreground`, paired with icons      |

Beta pricing framing: **"$25/mo for Premium + Forecaster Pro (full value: $100/mo). 100-seat beta."**

Signup URL pattern: `https://horizon.startupanthology.com/auth?plan={beta|free|pro|premium}`

### Terminology Glossary

| Term                | Definition                                                                                                                                                                                                          | Notes                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Forecaster Pro      | The 23-tool AI agent included in Premium and the beta program. Builds and modifies models through conversation, runs deep analysis, imports P&L data, and generates health scores.                                  | Premium inclusion, not add-on. Beta: $25/mo (full value $100/mo). |
| Health Score        | An AI-generated assessment of financial health — benchmarks, risk flags, and recommended actions. Produced by Forecaster Pro.                                                                                       | Premium only.                                                     |
| Smart defaults      | Pre-populated industry benchmarks and assumptions that appear when a user selects a business type. Reduces setup time.                                                                                              | Available on all plans.                                           |
| Scenario snapshots  | Saved point-in-time versions of a scenario for side-by-side comparison.                                                                                                                                             | Pro and Premium only.                                             |
| What-If simulations | Interactive assumption tweaking that shows immediate impact without permanently changing the model.                                                                                                                 | Pro and Premium only.                                             |
| Revenue drivers     | The input variables that determine top-line revenue for a given business type (e.g., MRR + churn for SaaS; average order value + purchase frequency for E-Commerce).                                                | Available on all plans.                                           |
| Business types      | The 11 pre-built model templates: SaaS, E-Commerce, Professional Services, Marketplace, Contractor/Construction, Land Development, Real Estate, Homestead Development, Equipment Leasing, Insurance Broker, Custom. | All plans.                                                        |

---

## 8. Component Patterns

### Gold Icon Container

Used in feature cards, nav dropdowns, and anywhere an icon needs visual emphasis:

```tsx
<div
  className="w-10 h-10 rounded-lg flex items-center justify-center"
  style={{ backgroundColor: `${BRAND.gold}12` }}
>
  <Icon className="w-5 h-5" style={{ color: BRAND.gold }} />
</div>
```

For larger contexts (hero features):

```tsx
<div
  className="w-12 h-12 rounded-xl flex items-center justify-center"
  style={{ backgroundColor: `${BRAND.gold}12` }}
>
  <Icon className="h-6 w-6" style={{ color: BRAND.gold }} />
</div>
```

### Gold CTA Button

Primary action button — always gold background, white text:

```tsx
import { BRAND, SIGNUP_URL } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

<a href={SIGNUP_URL("beta")}>
  <Button
    size="lg"
    className="text-white shadow-lg"
    style={{ backgroundColor: BRAND.gold }}
  >
    Join Beta
    <ArrowRight className="ml-2 h-4 w-4" />
  </Button>
</a>;
```

### Card Pattern

Standard content card — white background, subtle border, soft shadow:

```tsx
import { Card } from "@/components/ui/card";

<Card className="p-6 space-y-4 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300">
  {/* Icon container */}
  <div
    className="w-10 h-10 rounded-lg flex items-center justify-center"
    style={{ backgroundColor: `${BRAND.gold}12` }}
  >
    <Icon className="w-5 h-5" style={{ color: BRAND.gold }} />
  </div>

  {/* Title */}
  <h3 className="text-lg font-semibold font-sans">{title}</h3>

  {/* Body */}
  <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
</Card>;
```

Featured/highlighted card (e.g., "Popular" pricing card):

```tsx
<Card
  className="p-6 bg-card border-2 shadow-lg relative"
  style={{ borderColor: BRAND.gold }}
>
  <div
    className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 text-white text-xs font-medium rounded-full"
    style={{ backgroundColor: BRAND.gold }}
  >
    Most Popular
  </div>
  {/* card content */}
</Card>
```

### Nav

`client/src/components/Nav.tsx` — Fixed, top-0, `z-50`. Light frosted glass effect (`bg-background/80 backdrop-blur-md`). Height `h-16`. Max-width `max-w-6xl`. Logo at `h-12`. Desktop: links + Resources dropdown + Log In (ghost) + Join Beta (gold). Mobile: hamburger collapsing into a full-width panel. Logo variant: `BRAND.logoHorizontalLight`.

### Footer

`client/src/components/Footer.tsx` — Dark background (`bg-[#1a1a1a]`), white/80 text. Four columns: Brand (logo + tagline + social links), Horizon product links, Company links, Legal links. Logo variant: `BRAND.logoHorizontalDark` at `h-8`. Tagline image `BRAND.taglineDark` at `h-6` opacity-50 in the bottom bar. Footer copy: "© [year] Startup Anthology, LLC. All rights reserved."

---

## 9. Layout System

### Containers

| Context          | Class                          | Max Width        |
| ---------------- | ------------------------------ | ---------------- |
| Standard pages   | `max-w-6xl mx-auto px-4`       | 1152px (72rem)   |
| Narrow / focused | `max-w-5xl mx-auto px-4`       | 1024px (64rem)   |
| Reading / CTA    | `max-w-4xl mx-auto px-4`       | 896px (56rem)    |
| Article / prose  | `max-w-3xl mx-auto px-4`       | 768px (48rem)    |
| Nav              | `max-w-6xl mx-auto px-4 h-16`  | Same as standard |
| Footer           | `max-w-6xl mx-auto px-4 py-16` | Same as standard |

From `index.css`: At `lg` (1024px+), `.container` gets `max-width: 1280px` with `padding-left/right: 2rem`.

### Section Spacing

| Context               | Class            | Notes                          |
| --------------------- | ---------------- | ------------------------------ |
| Full sections         | `py-24`          | Standard breathing room        |
| Hero                  | `py-24 lg:py-36` | Extra top space                |
| Tighter sections      | `py-20`          | FAQ, comparison tables         |
| Compact sections      | `py-8`           | Business types strip, banners  |
| Section header margin | `mb-16`          | Space between heading and grid |
| Card grid gap         | `gap-6`          | Standard card grid             |
| Fine content gap      | `gap-4`          | Feature bullets, small lists   |

### Responsive Breakpoints

| Name        | Value   | Tailwind Prefix |
| ----------- | ------- | --------------- |
| Mobile      | 0–639px | (default)       |
| Small       | 640px+  | `sm:`           |
| Medium      | 768px+  | `md:`           |
| Large       | 1024px+ | `lg:`           |
| Extra Large | 1280px+ | `xl:`           |

Nav desktop breakpoint: `lg` (1024px). Below `lg`, hamburger menu renders.

### Border Radius

| Token             | Value                              | Usage                      |
| ----------------- | ---------------------------------- | -------------------------- |
| `--radius` (base) | `0.75rem`                          | Cards, dialogs             |
| `--radius-sm`     | `calc(0.75rem - 4px)` = `0.5rem`   | Badges, small elements     |
| `--radius-md`     | `calc(0.75rem - 2px)` = `0.625rem` | Buttons                    |
| `--radius-lg`     | `0.75rem`                          | Same as base               |
| `--radius-xl`     | `calc(0.75rem + 4px)` = `0.875rem` | Large cards, modals        |
| Inline            | `rounded-xl` = `0.75rem`           | Feature cards              |
| Pill              | `rounded-full`                     | Badges, tag chips, toggles |

---

## 10. Imagery Guidelines

### CDN Base URL

All assets are served from: `https://assets.startupanthology.com`

Never construct image URLs manually — always use `IMAGES` or `BRAND` constants from `client/src/lib/constants.ts`.

### Available Images (IMAGES constants)

| Constant                   | CDN Path                  | Dimensions | Usage                                             |
| -------------------------- | ------------------------- | ---------- | ------------------------------------------------- |
| `IMAGES.heroAbstract`      | `/hero-abstract.webp`     | —          | Hero section background / abstract visual         |
| `IMAGES.dashboardShowcase` | `/hero-abstract.webp`     | 600×516    | Hero product screenshot (also used for OG images) |
| `IMAGES.featuresGrid`      | `/features-grid.png`      | —          | Features page grid illustration                   |
| `IMAGES.scenarioPlanning`  | `/scenario-planning.webp` | —          | Scenario planning section visual                  |
| `IMAGES.ctaBackground`     | `/cta-background.png`     | —          | Final CTA section background, used at 40% opacity |

### Tagline Images (BRAND constants)

| Constant             | CDN Path             | Usage                                                   |
| -------------------- | -------------------- | ------------------------------------------------------- |
| `BRAND.taglineLight` | `/tagline-light.png` | "Educate. Equip. Elevate." on light backgrounds         |
| `BRAND.taglineDark`  | `/tagline-dark.png`  | "Educate. Equip. Elevate." on dark backgrounds (footer) |

### OG Image Spec

- Use `IMAGES.dashboardShowcase` for all OG and Twitter card images
- Recommended OG dimensions: 1200×630
- Never prefix CDN URLs with the site domain (`startupanthology.com`) — `IMAGES.*` values are already full absolute URLs
- Pattern: `<meta property="og:image" content={IMAGES.dashboardShowcase} />` — do NOT use `{SITE_URL + IMAGES.dashboardShowcase}`

### Image Style Notes

- Product screenshots: displayed with `rounded-2xl overflow-hidden shadow-2xl ring-1 ring-border/50`
- CTA background: applied at `opacity-40` with a gradient overlay (`bg-gradient-to-t from-background via-background/70 to-background/50`)
- Logo in standalone contexts: `opacity-90`, never fully transparent
- All hero images: `fetchPriority="high"`, include explicit `width` and `height` attributes
- Below-the-fold images: `loading="lazy" decoding="async"`
- Always include descriptive `alt` text — describe what the image shows, not just "image"

---

## 11. Do's & Don'ts

### Brand Names

| Do                                                     | Don't                                                     |
| ------------------------------------------------------ | --------------------------------------------------------- |
| "Startup Anthology" (full name)                        | "SA", "SA LLC", "The Anthology"                           |
| "Horizon" (product)                                    | "Horizon app", "Horizon software", "Horizon tool"         |
| "Horizon by Startup Anthology" (attribution)           | "Startup Anthology Horizon"                               |
| "financial modeling platform" / "forecasting platform" | "financial software", "spreadsheet tool", "financial app" |
| "Startup Anthology, LLC" (legal)                       | "Startup Anthology Inc.", "Startup Anthology Co."         |

### Colors

| Do                                                                  | Don't                                                   |
| ------------------------------------------------------------------- | ------------------------------------------------------- |
| Use gold for CTAs, icon containers, active/focus states             | Use gold for large background fills or body text blocks |
| Use `BRAND.gold` constant in code                                   | Hardcode `#bb935b` anywhere in TSX/CSS                  |
| Use gold transparency variants (`${BRAND.gold}12`) for subtle fills | Use solid gold for entire section backgrounds           |
| Keep light mode on pure white (`#ffffff`)                           | Use off-white or cream as the base background           |
| Keep dark mode on pure black (`#000000`)                            | Use dark gray as the base dark background               |

### Typography

| Do                                                   | Don't                                                            |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| Use Lato for H1 headings (via `h1` CSS rule)         | Override H1 font-family manually                                 |
| Use League Spartan for H2/H3 (via `h2, h3` CSS rule) | Mix heading fonts arbitrarily                                    |
| Use Montserrat for body copy and labels              | Introduce new fonts without updating the design system           |
| Use `font-bold` (700) for section headings           | Use `font-black` (900) on H2/H3 — that weight is reserved for H1 |
| Use `text-muted-foreground` for secondary text       | Use literal gray hex values for secondary text                   |

### Layout

| Do                                                                      | Don't                                                       |
| ----------------------------------------------------------------------- | ----------------------------------------------------------- |
| Use `max-w-6xl mx-auto px-4` for standard page content                  | Go full-width without a max-width container                 |
| Use `py-24` for major sections                                          | Mix `padding` and `margin` for section spacing              |
| Use `gap-6` for card grids                                              | Use `margin` on individual cards for grid spacing           |
| Use `shadow-sm hover:shadow-md transition-shadow` for interactive cards | Use heavy `shadow-xl` or `shadow-2xl` on content cards      |
| Use `border-border/60` for subtle card borders                          | Use full-opacity borders (`border-border`) on content cards |
| Use `rounded-xl` for cards and feature containers                       | Use `rounded-none` or `rounded-sm` for card components      |
