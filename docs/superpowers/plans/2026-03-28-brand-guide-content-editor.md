# Brand Guide & Page Content Editor — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a public `/brand` page documenting SA's visual identity and voice, a comprehensive `docs/brand-guide.md`, and an `/admin/content` tool that lets Jeremy edit key page text from the browser without a code deploy.

**Architecture:** The content editor uses the existing `siteContent` DB table (already in schema) and the three admin tRPC procedures already in `admin.router.ts`. A new public `siteContent.getByPage` procedure feeds a `useSiteContent` hook that public pages use with hardcoded fallbacks — pages work exactly as before if no DB override exists. The brand guide page is a fully static React component.

**Tech Stack:** React 19, TypeScript, tRPC 11, Drizzle ORM, Neon PostgreSQL, Tailwind CSS 4, shadcn/ui, Wouter routing, Vitest (server tests only)

---

## File Map

**Create:**

- `server/routers/sitecontent.router.ts` — public `getByPage` tRPC procedure
- `client/src/lib/site-content-defaults.ts` — typed default content map (shared by editor + pages)
- `client/src/hooks/useSiteContent.ts` — React hook wrapping the public tRPC call
- `client/src/pages/BrandGuide.tsx` — public `/brand` page (6 sections, static)
- `client/src/pages/admin/ContentEditor.tsx` — admin page content editor
- `server/routers/sitecontent.test.ts` — server-side tests for the router
- `docs/brand-guide.md` — comprehensive markdown brand system doc

**Modify:**

- `server/routers.ts` — register `siteContentRouter`
- `client/src/App.tsx` — add `/brand` + `/admin/content` routes
- `client/src/components/Footer.tsx` — add Brand Guide link below Admin in Legal column
- `client/src/components/AdminDashboardLayout.tsx` — add Page Content nav item
- `client/src/pages/Home.tsx` — wire hero section to `useSiteContent('home')`
- `client/src/pages/About.tsx` — wire hero section to `useSiteContent('about')`
- `client/src/pages/Features.tsx` — wire hero section to `useSiteContent('features')`
- `client/src/pages/Pricing.tsx` — wire hero section to `useSiteContent('pricing')`

---

### Task 1: Default Content Map + Public tRPC Router

**Files:**

- Create: `client/src/lib/site-content-defaults.ts`
- Create: `server/routers/sitecontent.router.ts`
- Create: `server/routers/sitecontent.test.ts`
- Modify: `server/routers.ts`

- [ ] **Step 1: Write the failing test**

Create `server/routers/sitecontent.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the DB module
vi.mock("../db", () => ({
  getDb: vi.fn(),
}));

// Mock the schema
vi.mock("../../drizzle/schema", () => ({
  siteContent: { page: "page", key: "key", value: "value" },
}));

import { getDb } from "../db";

describe("siteContentRouter.getByPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns key-value map for rows matching the given page", async () => {
    const mockRows = [
      { key: "home.hero.headline", value: "Custom headline" },
      { key: "home.hero.subheadline", value: "Custom sub" },
    ];
    const mockDb = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockResolvedValue(mockRows),
    };
    vi.mocked(getDb).mockResolvedValue(mockDb as never);

    const { siteContentRouter } = await import("./sitecontent.router");
    const caller = siteContentRouter.createCaller({} as never);
    const result = await caller.getByPage({ page: "home" });

    expect(result).toEqual({
      "home.hero.headline": "Custom headline",
      "home.hero.subheadline": "Custom sub",
    });
  });

  it("returns empty object when DB is unavailable", async () => {
    vi.mocked(getDb).mockResolvedValue(null as never);

    const { siteContentRouter } = await import("./sitecontent.router");
    const caller = siteContentRouter.createCaller({} as never);
    const result = await caller.getByPage({ page: "home" });

    expect(result).toEqual({});
  });
});
```

- [ ] **Step 2: Run test to confirm it fails**

```bash
cd /Users/gentlecoma/Documents/horizon-marketing
pnpm vitest run server/routers/sitecontent.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Create the default content map**

Create `client/src/lib/site-content-defaults.ts`:

```typescript
export type ContentBlock = {
  label: string;
  section: string;
  defaultValue: string;
};

export const SITE_CONTENT_DEFAULTS: Record<string, ContentBlock> = {
  // ── Home ──────────────────────────────────────────────────────────────────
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
  "home.hero.body": {
    label: "Hero Body Text",
    section: "hero",
    defaultValue:
      "Horizon is the financial modeling tool for people who'd rather run their business than wrestle with formulas.",
  },
  "home.hero.cta_primary": {
    label: "Primary CTA Label",
    section: "hero",
    defaultValue: "Join Beta",
  },
  "home.hero.cta_secondary": {
    label: "Secondary CTA Label",
    section: "hero",
    defaultValue: "See Live Demo",
  },
  "home.hero.trust_signal": {
    label: "Trust Signal Text",
    section: "hero",
    defaultValue: "Beta open now · Free plan available",
  },

  // ── About ─────────────────────────────────────────────────────────────────
  "about.hero.headline": {
    label: "Page Headline",
    section: "hero",
    defaultValue: "Your Finances Deserve Clarity, Not Complexity.",
  },
  "about.hero.subheadline": {
    label: "Page Subheadline",
    section: "hero",
    defaultValue:
      'You shouldn\'t need a finance degree or a CFO to answer the question: "Can my business afford this?"',
  },

  // ── Features ──────────────────────────────────────────────────────────────
  "features.hero.headline": {
    label: "Page Headline",
    section: "hero",
    defaultValue: "Everything You Need to Model Your Future",
  },
  "features.hero.subheadline": {
    label: "Page Subheadline",
    section: "hero",
    defaultValue:
      "Horizon gives you the tools to understand your business, plan for what's ahead, and make decisions with confidence — without wrestling with financial complexity.",
  },

  // ── Pricing ───────────────────────────────────────────────────────────────
  "pricing.hero.headline": {
    label: "Page Headline",
    section: "hero",
    defaultValue: "Simple, Transparent Pricing",
  },
  "pricing.hero.subheadline": {
    label: "Page Subheadline",
    section: "hero",
    defaultValue:
      "Start free. Upgrade when you need more. No surprises, no hidden fees, no credit card required to begin.",
  },
  "pricing.beta.banner": {
    label: "Beta Banner Text",
    section: "beta",
    defaultValue:
      "Horizon is currently in beta. All plans are live — start building today.",
  },
};
```

- [ ] **Step 4: Create the tRPC router**

Create `server/routers/sitecontent.router.ts`:

```typescript
import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import { eq } from "drizzle-orm";

export const siteContentRouter = router({
  /** Returns all content overrides for a given page as a key→value map */
  getByPage: publicProcedure
    .input(z.object({ page: z.string().min(1).max(100) }))
    .query(async ({ input }) => {
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db) return {} as Record<string, string>;
      try {
        const { siteContent } = await import("../../drizzle/schema");
        const rows = await db
          .select({ key: siteContent.key, value: siteContent.value })
          .from(siteContent)
          .where(eq(siteContent.page, input.page));
        return rows.reduce<Record<string, string>>((acc, row) => {
          acc[row.key] = row.value;
          return acc;
        }, {});
      } catch {
        return {} as Record<string, string>;
      }
    }),
});
```

- [ ] **Step 5: Register the router**

Edit `server/routers.ts` — add import and register:

```typescript
// Add import after existing imports:
import { siteContentRouter } from "./routers/sitecontent.router";

// Add to appRouter:
export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  mfa: mfaRouter,
  pdf: pdfRouter,
  analytics: analyticsRouter,
  changelog: changelogRouter,
  blog: blogRouter,
  newsletter: newsletterRouter,
  admin: adminRouter,
  siteContent: siteContentRouter, // ← add this line
});
```

- [ ] **Step 6: Run tests — expect pass**

```bash
pnpm vitest run server/routers/sitecontent.test.ts
```

Expected: PASS (2 tests).

- [ ] **Step 7: Type-check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 8: Commit**

```bash
git add server/routers/sitecontent.router.ts server/routers/sitecontent.test.ts \
  server/routers.ts client/src/lib/site-content-defaults.ts
git commit -m "feat: add siteContent public tRPC router and content defaults map"
```

---

### Task 2: `useSiteContent` Hook

**Files:**

- Create: `client/src/hooks/useSiteContent.ts`

- [ ] **Step 1: Create the hook**

Create `client/src/hooks/useSiteContent.ts`:

```typescript
import { trpc } from "@/lib/trpc";
import { SITE_CONTENT_DEFAULTS } from "@/lib/site-content-defaults";

/**
 * Returns editable content for a page, merging DB overrides over hardcoded defaults.
 * Falls back gracefully to defaults if DB is unavailable or returns nothing.
 *
 * Usage:
 *   const content = useSiteContent('home')
 *   <h1>{content['home.hero.headline']}</h1>
 */
export function useSiteContent(
  page: "home" | "about" | "features" | "pricing"
): Record<string, string> {
  const { data: dbValues } = trpc.siteContent.getByPage.useQuery(
    { page },
    { staleTime: 5 * 60 * 1000 } // 5-minute cache — fine for marketing pages
  );

  // Extract defaults for this page
  const defaults = Object.entries(SITE_CONTENT_DEFAULTS)
    .filter(([key]) => key.startsWith(`${page}.`))
    .reduce<Record<string, string>>(
      (acc, [key, block]) => ({ ...acc, [key]: block.defaultValue }),
      {}
    );

  return { ...defaults, ...(dbValues ?? {}) };
}
```

- [ ] **Step 2: Type-check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add client/src/hooks/useSiteContent.ts
git commit -m "feat: add useSiteContent hook for editable page copy"
```

---

### Task 3: Brand Guide Page

**Files:**

- Create: `client/src/pages/BrandGuide.tsx`

- [ ] **Step 1: Create the page**

Create `client/src/pages/BrandGuide.tsx`:

```typescript
/*
 * Design: "Warm Precision" — Brand Guide
 * Public page. Documents SA + Horizon visual identity and voice.
 * footer-only link (Legal column, below Admin). noindex.
 */
import { Helmet } from "react-helmet-async";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND } from "@/lib/constants";

// ─── Color swatch data ────────────────────────────────────────────────────────
const COLORS = [
  { name: "SA Gold", hex: "#bb935b", oklch: "oklch(0.65 0.1 85)", role: "Primary accent, CTAs, highlights, icon tints" },
  { name: "SA Black", hex: "#1a1a1a", oklch: "oklch(0.15 0.01 0)", role: "Primary text, footer background" },
  { name: "White", hex: "#ffffff", oklch: "oklch(1 0 0)", role: "Page background, primary foreground in dark mode" },
  { name: "Secondary", hex: "#f5f5f5", oklch: "oklch(0.97 0.005 0)", role: "Alternate section backgrounds, secondary buttons" },
  { name: "Muted Text", hex: "#6b6b6b", oklch: "oklch(0.45 0.01 0)", role: "Body copy, captions, secondary labels" },
  { name: "Border", hex: "#e5e5e5", oklch: "oklch(0.92 0.005 0)", role: "Card borders, dividers, input outlines" },
];

// ─── Typography specimens ──────────────────────────────────────────────────────
const TYPE_SPECIMENS = [
  {
    font: "Lato",
    weight: "900 (Black)",
    cssVar: "--font-title",
    useCase: "H1 / hero headlines",
    sample: "Financial Modeling",
    classes: "text-4xl font-black tracking-tight",
  },
  {
    font: "League Spartan",
    weight: "700 (Bold)",
    cssVar: "--font-heading",
    useCase: "H2 / H3 section headings",
    sample: "Section Heading",
    classes: "text-3xl font-bold",
  },
  {
    font: "Montserrat",
    weight: "400 (Regular)",
    cssVar: "--font-body",
    useCase: "Body text, H4–H6, captions",
    sample: "Describe your business in plain language — Horizon builds the financial model.",
    classes: "text-base leading-relaxed",
  },
  {
    font: "Montserrat",
    weight: "600 (SemiBold)",
    cssVar: "--font-caption",
    useCase: "Labels, eyebrows, category tags",
    sample: "HORIZON BY STARTUP ANTHOLOGY",
    classes: "text-xs font-semibold uppercase tracking-widest",
  },
];

// ─── Logo variants ────────────────────────────────────────────────────────────
const LOGOS = [
  {
    name: "Horizontal Light",
    src: BRAND.logoHorizontalLight,
    bg: "bg-white border border-border",
    usage: "Primary logo on light/white backgrounds (Nav, hero sections, presentations on white)",
    minHeight: "h-10",
  },
  {
    name: "Horizontal Dark",
    src: BRAND.logoHorizontalDark,
    bg: "bg-[#1a1a1a]",
    usage: "On dark/black backgrounds (Footer, dark-mode UI, dark slides)",
    minHeight: "h-10",
  },
  {
    name: "Horizontal Black",
    src: BRAND.logoHorizontalBlack,
    bg: "bg-white border border-border",
    usage: "Print, 1-color reproduction, grayscale contexts",
    minHeight: "h-10",
  },
  {
    name: "Horizontal White",
    src: BRAND.logoHorizontalWhite,
    bg: "bg-[#bb935b]",
    usage: "Reversed logo on gold or saturated backgrounds",
    minHeight: "h-10",
  },
  {
    name: "Square / Icon",
    src: BRAND.logoSquare,
    bg: "bg-white border border-border",
    usage: "Avatar, favicon source, small-space lockup, social media profile",
    minHeight: "h-12",
  },
];

// ─── Voice do/don't examples ──────────────────────────────────────────────────
const VOICE_EXAMPLES = [
  {
    do: "You need a financial model. Not a finance degree.",
    dont: "Our platform leverages AI to optimize financial modeling workflows.",
  },
  {
    do: "Change one number. Everything updates.",
    dont: "Real-time recalculation ensures data consistency across all connected modules.",
  },
  {
    do: "Stop guessing. Start modeling.",
    dont: "Empower your decision-making through data-driven financial insights.",
  },
];

// ─── Core value propositions ──────────────────────────────────────────────────
const VALUE_PROPS = [
  { headline: "No spreadsheets. No formulas.", body: "Horizon handles every formula, cross-reference, and financial statement linkage automatically." },
  { headline: "Describe, don't build.", body: "Answer plain-language questions about your business. Horizon builds the model." },
  { headline: "No finance expertise required.", body: "You need to know your business. We handle the finance." },
  { headline: "Real-time updates.", body: "Change one assumption. Every metric, chart, and statement updates instantly." },
  { headline: "Lender-ready outputs.", body: "P&L and cash-flow projections formatted and documented for SBA and lender submission." },
];

// ─── Terminology glossary ──────────────────────────────────────────────────────
const TERMS = [
  { term: "Forecaster Pro", definition: "23-tool AI agent included in the Premium plan. Builds models through conversation, runs deep analysis, generates health scores." },
  { term: "Health Score", definition: "AI-generated 1–100 score reflecting the financial health of a model. Premium only." },
  { term: "Smart defaults", definition: "Pre-populated industry values loaded when you select a business type." },
  { term: "Scenario snapshots", definition: "Saved, named scenario states you can compare side-by-side." },
  { term: "What-If simulations", definition: "Interactive sliders that let you test assumptions in real time. Distinct from preset Optimistic/Base/Pessimistic scenarios." },
  { term: "Revenue drivers", definition: "The inputs that define how your business earns money — subscriptions, transactions, retainers, etc. Not called 'templates' or 'inputs'." },
  { term: "Business types", definition: "The 11 pre-built model categories. Not called 'verticals' or 'templates'." },
];

// ─── Section wrapper ──────────────────────────────────────────────────────────
function Section({ id, eyebrow, heading, children }: {
  id: string;
  eyebrow: string;
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="py-16 border-b border-border last:border-b-0">
      <div className="max-w-5xl mx-auto px-4">
        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: BRAND.gold }}>
          {eyebrow}
        </p>
        <h2 className="text-2xl font-bold mb-8">{heading}</h2>
        {children}
      </div>
    </section>
  );
}

export default function BrandGuide() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Brand Guide — Startup Anthology</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Nav />
      <main className="pt-16">

        {/* ── Page hero ── */}
        <div className="py-16 border-b border-border">
          <div className="max-w-5xl mx-auto px-4">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: BRAND.gold }}>
              Startup Anthology
            </p>
            <h1 className="text-4xl font-black tracking-tight mb-4">Brand Guide</h1>
            <p className="text-muted-foreground max-w-xl leading-relaxed">
              The visual identity, voice, and design principles behind Startup Anthology and Horizon.
              Use this as a reference when building new pages, creating marketing materials, or briefing collaborators.
            </p>
            <div className="flex flex-wrap gap-3 mt-6 text-sm">
              {["#brand-identity", "#logo", "#colors", "#typography", "#voice", "#messaging"].map(anchor => (
                <a
                  key={anchor}
                  href={anchor}
                  className="px-3 py-1 rounded-full border border-border hover:border-foreground/40 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {anchor.replace("#", "")}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ── 01 Brand Identity ── */}
        <Section id="brand-identity" eyebrow="01 — Brand Identity" heading="The Company & The Product">
          <div className="grid sm:grid-cols-2 gap-6 mb-8">
            <div className="p-6 rounded-xl border border-border space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">The Company</p>
              <h3 className="text-xl font-bold">Startup Anthology</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                The LLC. Builds tools and resources for small business owners and operators.
                Domain: startupanthology.com. Entity: Startup Anthology, LLC.
              </p>
              <p className="text-sm italic" style={{ color: BRAND.gold }}>
                "Educate. Equip. Elevate."
              </p>
            </div>
            <div className="p-6 rounded-xl border border-border space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">The Product</p>
              <h3 className="text-xl font-bold">Horizon</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                The flagship product. Financial modeling platform for small business owners.
                Always referred to as "Horizon" — not "the Horizon platform" or "Horizon app".
              </p>
              <p className="text-sm font-medium" style={{ color: BRAND.gold }}>
                "Horizon by Startup Anthology"
              </p>
            </div>
          </div>
          <div className="p-4 rounded-lg bg-secondary/50 text-sm text-muted-foreground space-y-1">
            <p><strong className="text-foreground">Company relationship:</strong> "Horizon by Startup Anthology" (eyebrow text) or "Startup Anthology builds Horizon" (prose)</p>
            <p><strong className="text-foreground">Page titles:</strong> "Horizon — [tagline] | Startup Anthology"</p>
            <p><strong className="text-foreground">Never:</strong> "Startup Anthology Horizon", "the Horizon tool by SA", or inverting the hierarchy</p>
          </div>
        </Section>

        {/* ── 02 Logo ── */}
        <Section id="logo" eyebrow="02 — Logo" heading="Logo Variants & Usage">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {LOGOS.map(logo => (
              <div key={logo.name} className="rounded-xl border border-border overflow-hidden">
                <div className={`${logo.bg} flex items-center justify-center p-8`}>
                  <img src={logo.src} alt={logo.name} className={`${logo.minHeight} object-contain max-w-full`} />
                </div>
                <div className="p-4 space-y-1">
                  <p className="text-sm font-semibold">{logo.name}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{logo.usage}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 rounded-lg bg-secondary/50 text-sm space-y-1 text-muted-foreground">
            <p><strong className="text-foreground">Minimum height:</strong> 32px in footer, 48px in nav, 64px in standalone lockups</p>
            <p><strong className="text-foreground">Clear space:</strong> Maintain padding equal to the height of the "S" letterform on all sides</p>
            <p><strong className="text-foreground">Never:</strong> Stretch, recolor, add drop shadows, or place on busy backgrounds</p>
          </div>
        </Section>

        {/* ── 03 Colors ── */}
        <Section id="colors" eyebrow="03 — Color Palette" heading="Brand Colors & Semantic Tokens">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {COLORS.map(color => (
              <div key={color.name}>
                <div
                  className="h-16 rounded-xl mb-3 border border-border/50"
                  style={{ backgroundColor: color.hex }}
                />
                <p className="text-sm font-semibold">{color.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{color.hex}</p>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">{color.oklch}</p>
              </div>
            ))}
          </div>
          {COLORS.map(color => (
            <div key={color.name + "-rule"} className="flex items-start gap-2 py-2 border-t border-border first:border-t-0 text-sm">
              <div className="w-3 h-3 rounded-full mt-0.5 shrink-0 border border-border/50" style={{ backgroundColor: color.hex }} />
              <span className="font-medium w-28 shrink-0">{color.name}</span>
              <span className="text-muted-foreground">{color.role}</span>
            </div>
          ))}
          <div className="mt-6 p-4 rounded-lg bg-secondary/50 text-sm text-muted-foreground space-y-1">
            <p><strong className="text-foreground">Gold in code:</strong> Always via <code className="text-xs bg-secondary px-1 rounded">BRAND.gold</code> constant or <code className="text-xs bg-secondary px-1 rounded">var(--accent)</code> — never hardcode <code className="text-xs bg-secondary px-1 rounded">#bb935b</code> directly</p>
            <p><strong className="text-foreground">Gold tints:</strong> Use hex opacity suffix — <code className="text-xs bg-secondary px-1 rounded">{"`${BRAND.gold}12`"}</code> for 7% opacity icon backgrounds</p>
          </div>
        </Section>

        {/* ── 04 Typography ── */}
        <Section id="typography" eyebrow="04 — Typography" heading="Typefaces & Hierarchy">
          <div className="space-y-4">
            {TYPE_SPECIMENS.map(spec => (
              <div key={spec.font + spec.weight} className="p-6 rounded-xl border border-border">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-4">
                  <span className="text-sm font-semibold">{spec.font}</span>
                  <span className="text-xs text-muted-foreground">{spec.weight}</span>
                  <code className="text-xs bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">{spec.cssVar}</code>
                  <span className="text-xs text-muted-foreground">→ {spec.useCase}</span>
                </div>
                <p className={`${spec.classes} text-foreground`}>{spec.sample}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 rounded-lg bg-secondary/50 text-sm text-muted-foreground space-y-1">
            <p><strong className="text-foreground">Loading:</strong> Google Fonts (Lato 400/700/900, Montserrat 400/500/600/700, League Spartan 400–900)</p>
            <p><strong className="text-foreground">Not in use:</strong> HK Grotesk is in the Canva brand kit as subheading font but is not loaded on the site</p>
          </div>
        </Section>

        {/* ── 05 Voice & Tone ── */}
        <Section id="voice" eyebrow="05 — Voice & Tone" heading="Warm Precision">
          <p className="text-muted-foreground mb-8 max-w-2xl leading-relaxed">
            The design philosophy is <strong className="text-foreground">Warm Precision</strong> — Scandinavian-influenced digital design.
            Clean, warm, human. Think Notion meets Stripe, but with more warmth and less sterility.
            The writing voice is conversational-professional: second person, plain-spoken, empathetic to the problem, confident without aggression.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mb-8">
            {VOICE_EXAMPLES.map((ex, i) => (
              <div key={i} className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl border-l-4 text-sm leading-relaxed" style={{ borderColor: BRAND.gold, backgroundColor: `${BRAND.gold}08` }}>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: BRAND.gold }}>Write this</p>
                  <p className="text-foreground">"{ex.do}"</p>
                </div>
                <div className="p-4 rounded-xl border-l-4 border-border bg-secondary/50 text-sm leading-relaxed">
                  <p className="text-xs font-semibold uppercase tracking-widest mb-2 text-muted-foreground">Not this</p>
                  <p className="text-muted-foreground">"{ex.dont}"</p>
                </div>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              ["Direct & plain-spoken", "Short sentences. Active verbs. No unnecessary words."],
              ["Second person always", "\"You need a model\" not \"Users need a model\""],
              ["Problem-empathetic", "Acknowledge the frustration before offering the solution"],
              ["Anti-jargon", "\"No formulas\" not \"automated formula management\""],
              ["Confident, not aggressive", "\"Stop guessing.\" — not \"Don't be a loser who guesses\""],
              ["Practical, not aspirational", "Specific outcomes over vague empowerment language"],
            ].map(([title, desc]) => (
              <div key={title} className="p-4 rounded-xl border border-border space-y-1">
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ── 06 Messaging ── */}
        <Section id="messaging" eyebrow="06 — Messaging" heading="Core Positioning, CTAs & Terminology">
          <h3 className="text-base font-semibold mb-4">Core Value Propositions</h3>
          <div className="grid sm:grid-cols-2 gap-4 mb-10">
            {VALUE_PROPS.map(vp => (
              <div key={vp.headline} className="p-4 rounded-xl border border-border space-y-1">
                <p className="text-sm font-semibold">{vp.headline}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{vp.body}</p>
              </div>
            ))}
          </div>

          <h3 className="text-base font-semibold mb-4">CTA Conventions</h3>
          <div className="space-y-3 mb-10 text-sm">
            <div className="flex items-start gap-3 p-3 rounded-lg border border-border">
              <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: BRAND.gold }} />
              <div><span className="font-medium">Primary CTA</span> — Gold background, white text, ArrowRight icon after label. Label: "Join Beta", "Get Started — Free", "Get Started — Pro", "Get Started — Premium", "Create Your Forecast"</div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg border border-border">
              <div className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-border" />
              <div><span className="font-medium">Secondary CTA</span> — Outline variant, no fill. Label: "See Live Demo", "Explore All Features", "View Pricing", "Explore Features"</div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg border border-border">
              <div className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-muted-foreground/40" />
              <div><span className="font-medium">Trust signals</span> below hero CTAs — "Beta open now · Free plan available" + "No credit card required"</div>
            </div>
          </div>

          <h3 className="text-base font-semibold mb-4">Terminology Glossary</h3>
          <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
            {TERMS.map(t => (
              <div key={t.term} className="flex gap-4 p-4 text-sm">
                <span className="font-semibold w-40 shrink-0">{t.term}</span>
                <span className="text-muted-foreground leading-relaxed">{t.definition}</span>
              </div>
            ))}
          </div>
        </Section>

      </main>
      <Footer />
    </div>
  );
}
```

- [ ] **Step 2: Type-check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add client/src/pages/BrandGuide.tsx
git commit -m "feat: add BrandGuide page component"
```

---

### Task 4: Routes, Footer Link, and Admin Nav

**Files:**

- Modify: `client/src/App.tsx`
- Modify: `client/src/components/Footer.tsx`
- Modify: `client/src/components/AdminDashboardLayout.tsx`

- [ ] **Step 1: Add `/brand` route to App.tsx**

In `client/src/App.tsx`, add after the existing lazy imports at the top:

```typescript
const BrandGuide = lazy(() => import("./pages/BrandGuide"));
```

Then add the route in `Router()` after the `/reset-password` route (line ~122), before the `{/* Admin pages */}` comment:

```tsx
<Route path="/brand" component={BrandGuide} />
```

- [ ] **Step 2: Add `/admin/content` route to App.tsx**

In the same file, add another lazy import:

```typescript
const ContentEditor = lazy(() => import("./pages/admin/ContentEditor"));
```

Add the route after the `/admin/experiments` route block (around line 183):

```tsx
<Route path="/admin/content">
  <AdminPage>
    <Suspense fallback={<AdminLoading />}>
      <ContentEditor />
    </Suspense>
  </AdminPage>
</Route>
```

- [ ] **Step 3: Add Brand Guide link to Footer**

In `client/src/components/Footer.tsx`, find the Admin link in the Legal column (around line 216):

```tsx
<li>
  <Link
    href="/admin"
    className="text-sm text-white/40 hover:text-white transition-colors no-underline"
  >
    Admin
  </Link>
</li>
```

Add immediately after it:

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

- [ ] **Step 4: Add Page Content nav item to admin sidebar**

In `client/src/components/AdminDashboardLayout.tsx`, add `LayoutTemplate` to the lucide-react import:

```typescript
import {
  BarChart3,
  Home,
  LogOut,
  Menu,
  X,
  Shield,
  Lock,
  Loader2,
  ShieldAlert,
  Rss,
  Newspaper,
  Mail,
  FlaskConical,
  LayoutTemplate, // ← add this
} from "lucide-react";
```

Then in the `navItems` array (around line 160), add to the "Content" section after the Blog CMS entry:

```typescript
{ href: "/admin/content", icon: LayoutTemplate, label: "Page Content", section: "Content" },
```

- [ ] **Step 5: Type-check and dev-server smoke test**

```bash
pnpm check
```

Expected: no errors. Then start dev server and spot-check:

```bash
pnpm dev
```

- Visit `http://localhost:3000/brand` — page renders, all 6 sections visible, Brand Guide link appears in footer Legal column below Admin
- Visit `http://localhost:3000/admin` — "Page Content" appears in sidebar Content section

- [ ] **Step 6: Commit**

```bash
git add client/src/App.tsx client/src/components/Footer.tsx \
  client/src/components/AdminDashboardLayout.tsx
git commit -m "feat: add /brand route, footer link, and admin sidebar nav item"
```

---

### Task 5: Admin Content Editor Page

**Files:**

- Create: `client/src/pages/admin/ContentEditor.tsx`

- [ ] **Step 1: Create the editor**

Create `client/src/pages/admin/ContentEditor.tsx`:

```typescript
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { BRAND } from "@/lib/constants";
import {
  SITE_CONTENT_DEFAULTS,
  type ContentBlock,
} from "@/lib/site-content-defaults";

type Page = "home" | "about" | "features" | "pricing";
const PAGES: Page[] = ["home", "about", "features", "pricing"];
const PAGE_LABELS: Record<Page, string> = {
  home: "Home",
  about: "About",
  features: "Features",
  pricing: "Pricing",
};

/** Extract all default blocks for a given page prefix */
function blocksForPage(page: Page): Array<[string, ContentBlock]> {
  return Object.entries(SITE_CONTENT_DEFAULTS).filter(([key]) =>
    key.startsWith(`${page}.`)
  );
}

/** A single editable content block card */
function ContentBlockCard({
  contentKey,
  block,
  dbRow,
  onSaved,
}: {
  contentKey: string;
  block: ContentBlock;
  dbRow: { id: number; value: string } | undefined;
  onSaved: () => void;
}) {
  const [value, setValue] = useState(dbRow?.value ?? block.defaultValue);
  const isOverridden = !!dbRow;
  const isDirty = value !== (dbRow?.value ?? block.defaultValue);

  const utils = trpc.useUtils();

  const create = trpc.admin.createContent.useMutation({
    onSuccess: () => {
      toast.success(`"${block.label}" saved`);
      utils.admin.listContent.invalidate();
      onSaved();
    },
    onError: () => toast.error(`Failed to save "${block.label}"`),
  });

  const update = trpc.admin.updateContent.useMutation({
    onSuccess: () => {
      toast.success(`"${block.label}" updated`);
      utils.admin.listContent.invalidate();
      onSaved();
    },
    onError: () => toast.error(`Failed to update "${block.label}"`),
  });

  const remove = trpc.admin.deleteContent.useMutation({
    onSuccess: () => {
      toast.success(`"${block.label}" reset to default`);
      setValue(block.defaultValue);
      utils.admin.listContent.invalidate();
      onSaved();
    },
    onError: () => toast.error(`Failed to reset "${block.label}"`),
  });

  const isBusy = create.isPending || update.isPending || remove.isPending;

  function handleSave() {
    const [page, section] = contentKey.split(".");
    if (dbRow) {
      update.mutate({ id: dbRow.id, value });
    } else {
      create.mutate({
        key: contentKey,
        type: "text",
        page,
        section,
        value,
        label: block.label,
      });
    }
  }

  function handleReset() {
    if (dbRow) {
      remove.mutate({ id: dbRow.id });
    }
  }

  return (
    <Card className="p-5 space-y-3 border-border/60">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{block.label}</p>
          <code className="text-xs text-muted-foreground">{contentKey}</code>
        </div>
        {isOverridden ? (
          <Badge variant="secondary" className="text-xs shrink-0" style={{ color: BRAND.gold }}>
            Override active
          </Badge>
        ) : (
          <Badge variant="outline" className="text-xs shrink-0 text-muted-foreground">
            Using default
          </Badge>
        )}
      </div>

      <Textarea
        value={value}
        onChange={e => setValue(e.target.value)}
        rows={value.length > 80 ? 3 : 2}
        className="text-sm font-mono resize-none"
        disabled={isBusy}
      />

      <div className="flex justify-end gap-2">
        {isOverridden && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={isBusy}
            className="text-muted-foreground"
          >
            {remove.isPending ? (
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
            ) : (
              <RotateCcw className="h-3 w-3 mr-1" />
            )}
            Reset to default
          </Button>
        )}
        <Button
          size="sm"
          onClick={handleSave}
          disabled={isBusy || !isDirty}
          className="text-white"
          style={{ backgroundColor: BRAND.gold }}
        >
          {create.isPending || update.isPending ? (
            <Loader2 className="h-3 w-3 animate-spin mr-1" />
          ) : (
            <Save className="h-3 w-3 mr-1" />
          )}
          Save
        </Button>
      </div>
    </Card>
  );
}

export default function ContentEditor() {
  const [activePage, setActivePage] = useState<Page>("home");

  const { data: allRows, isLoading } = trpc.admin.listContent.useQuery();

  // Map DB rows by key for quick lookup
  const rowsByKey = (allRows ?? []).reduce<Record<string, { id: number; value: string }>>(
    (acc, row) => {
      acc[row.key] = { id: row.id, value: row.value };
      return acc;
    },
    {}
  );

  const blocks = blocksForPage(activePage);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Page Content</h1>
        <p className="text-muted-foreground text-sm">
          Edit key text blocks on public pages. Changes go live immediately — no deploy needed.
        </p>
      </div>

      {/* Page tabs */}
      <div className="flex gap-1 border-b border-border">
        {PAGES.map(page => (
          <button
            key={page}
            onClick={() => setActivePage(page)}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors ${
              activePage === page
                ? "text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            }`}
            style={activePage === page ? { backgroundColor: BRAND.gold } : undefined}
          >
            {PAGE_LABELS[page]}
          </button>
        ))}
      </div>

      {/* Block cards */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {blocks.map(([key, block]) => (
            <ContentBlockCard
              key={key}
              contentKey={key}
              block={block}
              dbRow={rowsByKey[key]}
              onSaved={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Type-check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 3: Smoke test in dev**

```bash
pnpm dev
```

- Visit `http://localhost:3000/admin/content` (after logging in with admin credentials)
- Confirm all 4 page tabs render
- Confirm all blocks show with "Using default" badge
- Edit a value and click Save — block should show "Override active" badge

- [ ] **Step 4: Commit**

```bash
git add client/src/pages/admin/ContentEditor.tsx
git commit -m "feat: add admin page content editor"
```

---

### Task 6: Wire Public Pages to useSiteContent

**Files:**

- Modify: `client/src/pages/Home.tsx`
- Modify: `client/src/pages/About.tsx`
- Modify: `client/src/pages/Features.tsx`
- Modify: `client/src/pages/Pricing.tsx`

- [ ] **Step 1: Wire Home.tsx hero section**

In `client/src/pages/Home.tsx`, add the import at the top with other imports:

```typescript
import { useSiteContent } from "@/hooks/useSiteContent";
```

Inside the `Home` function component, before the `return`, add:

```typescript
const content = useSiteContent("home");
```

Then replace the hero section text (around lines 289–336) — update these specific nodes:

```tsx
{
  /* Eyebrow — stays hardcoded (brand name, not editable copy) */
}

{
  /* H1 — render full editable headline; gold accent on last word(s) via split at last comma */
}
<h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
  {(() => {
    const h = content["home.hero.headline"];
    const commaIdx = h.lastIndexOf(",");
    if (commaIdx === -1) return <span style={{ color: BRAND.gold }}>{h}</span>;
    return (
      <>
        {h.slice(0, commaIdx + 1)}
        <br />
        <span style={{ color: BRAND.gold }}>
          {h.slice(commaIdx + 1).trim()}
        </span>
      </>
    );
  })()}
</h1>;

{
  /* Subheadline + body */
}
<p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
  {content["home.hero.subheadline"]} {content["home.hero.body"]}
</p>;

{
  /* Primary CTA */
}
<a href={SIGNUP_URL("beta")}>
  <Button
    size="lg"
    className="text-white shadow-lg"
    style={{ backgroundColor: BRAND.gold }}
  >
    {content["home.hero.cta_primary"]}
    <ArrowRight className="ml-2 h-4 w-4" />
  </Button>
</a>;

{
  /* Secondary CTA */
}
<Link href="/demo">
  <Button
    size="lg"
    variant="outline"
    className="border-border bg-background/50 backdrop-blur-sm"
  >
    {content["home.hero.cta_secondary"]}
  </Button>
</Link>;

{
  /* Trust signal */
}
<div className="flex items-center gap-2">
  <Shield className="h-4 w-4 text-green-600" />
  <span>{content["home.hero.trust_signal"]}</span>
</div>;
```

- [ ] **Step 2: Wire About.tsx hero section**

In `client/src/pages/About.tsx`, add the import:

```typescript
import { useSiteContent } from "@/hooks/useSiteContent";
```

Inside the `About` function, before return:

```typescript
const content = useSiteContent("about");
```

Replace the hero H1 (around line 85–90):

```tsx
<h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6 leading-tight">
  {(() => {
    const h = content["about.hero.headline"];
    const commaIdx = h.lastIndexOf(",");
    if (commaIdx === -1) return <>{h}</>;
    return (
      <>
        {h.slice(0, commaIdx + 1)}
        <br />
        <span style={{ color: BRAND.gold }}>
          {h.slice(commaIdx + 1).trim()}
        </span>
      </>
    );
  })()}
</h1>
```

Replace the subheadline (around line 92–95):

```tsx
<p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
  {content["about.hero.subheadline"]}
</p>
```

- [ ] **Step 3: Wire Features.tsx hero section**

In `client/src/pages/Features.tsx`, add the import:

```typescript
import { useSiteContent } from "@/hooks/useSiteContent";
```

Inside the `Features` function, before return:

```typescript
const content = useSiteContent("features");
```

Replace the hero H1 and subheadline (around lines 211–218):

```tsx
<h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
  {content["features.hero.headline"]}
</h1>
<p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
  {content["features.hero.subheadline"]}
</p>
```

- [ ] **Step 4: Wire Pricing.tsx hero section**

In `client/src/pages/Pricing.tsx`, add the import:

```typescript
import { useSiteContent } from "@/hooks/useSiteContent";
```

Inside the `Pricing` function, before return:

```typescript
const content = useSiteContent("pricing");
```

Replace the hero H1, subheadline, and beta badge (around lines 263–276):

```tsx
<h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
  {content["pricing.hero.headline"]}
</h1>
<p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-6">
  {content["pricing.hero.subheadline"]}
</p>
<p
  className="text-sm font-medium px-4 py-2 rounded-full inline-block mb-10"
  style={{ backgroundColor: `${BRAND.gold}15`, color: BRAND.gold }}
>
  {content["pricing.beta.banner"]}
</p>
```

- [ ] **Step 5: Type-check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 6: Smoke test — confirm pages render with defaults**

```bash
pnpm dev
```

Visit each page and confirm text renders exactly as before (defaults should match hardcoded values):

- `http://localhost:3000/` — H1 "Financial Modeling, without the spreadsheets."
- `http://localhost:3000/about` — H1 "Your Finances Deserve Clarity, Not Complexity."
- `http://localhost:3000/features` — H1 "Everything You Need to Model Your Future"
- `http://localhost:3000/pricing` — H1 "Simple, Transparent Pricing"

- [ ] **Step 7: End-to-end content override test**

1. Visit `/admin/content` → Home tab
2. Change Hero Headline to "Financial Modeling, at last." → Save
3. Visit `http://localhost:3000/` — confirm new headline renders
4. Back in admin → Reset to default
5. Visit `/` again — confirm original headline is back

- [ ] **Step 8: Commit**

```bash
git add client/src/pages/Home.tsx client/src/pages/About.tsx \
  client/src/pages/Features.tsx client/src/pages/Pricing.tsx
git commit -m "feat: wire public pages to useSiteContent for editable copy"
```

---

### Task 7: Comprehensive Markdown Brand Guide

**Files:**

- Create: `docs/brand-guide.md`

- [ ] **Step 1: Create the markdown doc**

Create `docs/brand-guide.md`:

````markdown
# Startup Anthology Brand Guide

> The complete brand system for Startup Anthology and Horizon.
> This file lives in the repo and can be edited directly at [github.com](https://github.com) — click the pencil icon on this file to edit without code tools.

---

## Table of Contents

1. [Brand Identity](#brand-identity)
2. [Design Philosophy](#design-philosophy)
3. [Logo](#logo)
4. [Color System](#color-system)
5. [Typography](#typography)
6. [Voice & Tone](#voice--tone)
7. [Messaging](#messaging)
8. [Component Patterns](#component-patterns)
9. [Layout System](#layout-system)
10. [Imagery Guidelines](#imagery-guidelines)
11. [Do's & Don'ts](#dos--donts)

---

## Brand Identity

**Startup Anthology** is the company (LLC). It builds tools and resources for small business owners and operators.

**Horizon** is the flagship product — a financial modeling platform for small business owners.

|         | Startup Anthology          | Horizon                                         |
| ------- | -------------------------- | ----------------------------------------------- |
| Type    | Company                    | Product                                         |
| Domain  | startupanthology.com       | horizon.startupanthology.com                    |
| Tagline | "Educate. Equip. Elevate." | "Financial Modeling, without the spreadsheets." |
| Entity  | Startup Anthology, LLC     | —                                               |

**Relationship formulations:**

- Hero eyebrow: "Horizon by Startup Anthology"
- Prose: "Startup Anthology builds Horizon"
- Page titles: "Horizon — [tagline] | Startup Anthology"

**Never:** "Startup Anthology Horizon", "the Horizon tool by SA", or inverting the hierarchy.

---

## Design Philosophy

**Warm Precision** — Scandinavian-influenced digital design. Clean, warm, human.

The reference point is "Notion meets Stripe, but with more warmth and less sterility."

Key principles:

- **Warm minimalism** — generous whitespace, not coldness
- **Soft depth** — layered cards with subtle shadows (`shadow-sm hover:shadow-md`)
- **Gold as warmth** — `#bb935b` for CTAs, highlights, and icon tints
- **Pure white/black base** — `#ffffff` background in light mode, `#000000` in dark mode
- **Palette evokes** — growth, stability, and natural confidence

The design system is built on Tailwind CSS 4 with shadcn/ui (`new-york` style, `neutral` base color).

---

## Logo

### Variants

| Variant          | Constant                    | Use                                                  |
| ---------------- | --------------------------- | ---------------------------------------------------- |
| Horizontal Light | `BRAND.logoHorizontalLight` | Primary — on white/light backgrounds (Nav)           |
| Horizontal Dark  | `BRAND.logoHorizontalDark`  | On dark/black backgrounds (Footer)                   |
| Horizontal Black | `BRAND.logoHorizontalBlack` | Print, grayscale, 1-color reproduction               |
| Horizontal White | `BRAND.logoHorizontalWhite` | Reversed — on gold or saturated backgrounds          |
| Square / Icon    | `BRAND.logoSquare`          | Avatars, favicons, small-space lockups, social media |

All CDN URLs are defined in `client/src/lib/constants.ts` as `BRAND.*`. Always use these constants — never hardcode CDN paths.

### Sizing

| Context           | Height                |
| ----------------- | --------------------- |
| Navigation        | `h-12` (48px)         |
| Footer            | `h-8` (32px)          |
| Standalone lockup | `h-16` minimum (64px) |

### Clear space

Maintain padding equal to the height of the "S" letterform on all sides.

### Never

- Stretch or distort
- Recolor any part
- Add drop shadows or effects
- Place on busy or low-contrast backgrounds

---

## Color System

### Brand Colors

| Name     | Hex       | oklch                | CSS Variable                                  |
| -------- | --------- | -------------------- | --------------------------------------------- |
| SA Gold  | `#bb935b` | `oklch(0.65 0.1 85)` | `--accent`, `--ring`, `--sidebar-primary`     |
| SA Black | `#1a1a1a` | `oklch(0.15 0.01 0)` | `--primary` (light), `--foreground` (light)   |
| White    | `#ffffff` | `oklch(1 0 0)`       | `--background` (light), `--foreground` (dark) |

### Semantic Tokens (Light Mode)

| Token                  | Approx Hex | Purpose                               |
| ---------------------- | ---------- | ------------------------------------- |
| `--primary`            | `#1a1a1a`  | SA Black — primary buttons, main text |
| `--primary-foreground` | `#ffffff`  | Text on primary                       |
| `--background`         | `#ffffff`  | Page background                       |
| `--foreground`         | `#1a1a1a`  | Primary text color                    |
| `--accent`             | `#bb935b`  | SA Gold                               |
| `--accent-foreground`  | `#ffffff`  | Text on gold                          |
| `--secondary`          | `~#f5f5f5` | Alternate section backgrounds         |
| `--muted`              | `~#f0f0f0` | Input backgrounds                     |
| `--muted-foreground`   | `~#6b6b6b` | Secondary text, captions              |
| `--border`             | `~#e5e5e5` | Card borders, dividers                |

### Dark Mode Asymmetry

In dark mode, primary and gold **swap**: primary becomes gold and background becomes pure black. Dark mode is not used on public pages (`switchable: false` in ThemeProvider).

### Gold Transparency Variants

For tinted backgrounds, append a 2-digit hex opacity to `BRAND.gold`:

| Suffix | Opacity | Use                        |
| ------ | ------- | -------------------------- |
| `08`   | ~3%     | Section background tints   |
| `10`   | ~6%     | Subtle section tints       |
| `12`   | ~7%     | Icon container backgrounds |
| `15`   | ~8%     | Badge/pill backgrounds     |
| `18`   | ~9%     | —                          |
| `20`   | ~13%    | Hover states               |

Example: ``style={{ backgroundColor: `${BRAND.gold}12` }}``

### Chart Colors (oklch)

- `--chart-1`: `oklch(0.65 0.1 85)` — gold
- `--chart-2`: `oklch(0.55 0.08 155)` — sage
- `--chart-3`: `oklch(0.45 0.06 155)` — deep sage
- `--chart-4`: `oklch(0.7 0.08 85)` — light gold
- `--chart-5`: `oklch(0.6 0.04 60)` — warm tan

### In Code

Always use `BRAND.gold` from `client/src/lib/constants.ts` — never hardcode `#bb935b` directly.

---

## Typography

Three Google Fonts are loaded: **Lato**, **Montserrat**, **League Spartan**.

| Role              | Font           | Weight         | CSS Variable     | HTML Element            |
| ----------------- | -------------- | -------------- | ---------------- | ----------------------- |
| Title / Hero H1   | Lato           | 900 (Black)    | `--font-title`   | `h1`                    |
| Section Headings  | League Spartan | 700 (Bold)     | `--font-heading` | `h2`, `h3`              |
| Body / UI         | Montserrat     | 400 (Regular)  | `--font-body`    | `h4–h6`, body, captions |
| Labels / Eyebrows | Montserrat     | 600 (SemiBold) | `--font-caption` | Small caps labels       |

### Heading Weights (CSS base layer)

```css
h1 {
  font-weight: 900;
}
h2,
h3 {
  font-weight: 700;
}
h4,
h5,
h6 {
  font-weight: 600;
}
```
````

### Typical Tailwind Classes

| Use             | Classes                                                                   |
| --------------- | ------------------------------------------------------------------------- |
| Page H1         | `text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]` |
| Section H2      | `text-3xl sm:text-4xl font-bold mb-4`                                     |
| Sub-section H3  | `text-2xl sm:text-3xl font-bold`                                          |
| Body text       | `text-lg text-muted-foreground leading-relaxed`                           |
| Label / eyebrow | `text-xs font-semibold uppercase tracking-widest`                         |
| Nav links       | `text-sm font-medium`                                                     |

### Note: HK Grotesk

The Canva brand kit specifies HK Grotesk for subheadings. **It is not loaded or used on the site.** Do not add it without intentional brand review.

---

## Voice & Tone

**Brand voice:** Warm Precision — conversational-professional, second person, plain-spoken, empathetic to the problem, confident without aggression.

### Principles

| Principle                   | Rule                                                     |
| --------------------------- | -------------------------------------------------------- |
| Direct & plain-spoken       | Short sentences. Active verbs. No unnecessary words.     |
| Second person always        | "You need a model" — not "Users need a model"            |
| Problem-empathetic          | Acknowledge the frustration before offering the solution |
| Anti-jargon                 | "No formulas" — not "automated formula management"       |
| Confident, not aggressive   | "Stop guessing." — not exhortations or finger-wagging    |
| Practical, not aspirational | Specific outcomes over vague empowerment language        |

### Do / Don't Examples

| Write this                                          | Not this                                                                         |
| --------------------------------------------------- | -------------------------------------------------------------------------------- |
| "You need a financial model. Not a finance degree." | "Our platform leverages AI to optimize financial modeling workflows."            |
| "Change one number. Everything updates."            | "Real-time recalculation ensures data consistency across all connected modules." |
| "Stop guessing. Start modeling."                    | "Empower your decision-making through data-driven financial insights."           |
| "No formulas to write or maintain."                 | "Automated formula management reduces manual intervention."                      |

---

## Messaging

### Core Value Propositions

1. **No spreadsheets / No formulas** — "Financial Modeling, without the spreadsheets." Every formula handled automatically.
2. **Describe, don't build** — "Describe your business in plain language — Horizon builds the financial model."
3. **No expertise required** — "You need to know your business. We handle the finance."
4. **Real-time updates** — "Change one assumption and every metric, chart, and statement updates in real time."
5. **Lender-ready outputs** — P&L and cash-flow projections formatted for SBA/lender submission.

### CTA Conventions

**Primary CTA** (gold `#bb935b` background, white text, `ArrowRight` icon):

- "Join Beta" — main site-wide CTA
- "Get Started — Free" / "Get Started — Pro" / "Get Started — Premium" — pricing
- "Create Your Forecast" — About page final CTA

**Secondary CTA** (outline variant, no fill):

- "See Live Demo"
- "Explore All Features"
- "View Pricing"

**Trust signals** below hero CTAs:

- "Beta open now · Free plan available"
- "No credit card required"

### Terminology Glossary

| Term                    | Definition / Usage Rule                                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Forecaster Pro**      | Always capitalized. Always with "23-tool AI agent" descriptor on first mention. Premium plan inclusion (not add-on). |
| **Health Score**        | AI-generated 1–100 score. Premium only.                                                                              |
| **Smart defaults**      | Pre-populated industry values loaded on business type selection.                                                     |
| **Scenario snapshots**  | Saved, named scenario states.                                                                                        |
| **What-If simulations** | Interactive sliders for real-time assumption testing. Distinct from preset Optimistic/Base/Pessimistic scenarios.    |
| **Revenue drivers**     | How a business earns money. Not "revenue inputs" or "revenue templates".                                             |
| **Business types**      | The 11 pre-built model categories. Not "verticals" or "templates".                                                   |
| **KPIs**                | Preferred term over "metrics" in feature names. Interchangeable in prose.                                            |

---

## Component Patterns

### Gold Icon Container

Used throughout features and benefits sections:

```tsx
<div
  className="w-10 h-10 rounded-lg flex items-center justify-center"
  style={{ backgroundColor: `${BRAND.gold}12` }}
>
  <Icon className="h-5 w-5" style={{ color: BRAND.gold }} />
</div>
```

### Gold CTA Button

Gold buttons are applied via inline style, **not** a button variant:

```tsx
<Button
  className="text-white shadow-lg"
  style={{ backgroundColor: BRAND.gold }}
>
  Join Beta
  <ArrowRight className="ml-2 h-4 w-4" />
</Button>
```

### Card Pattern

```tsx
<Card className="p-6 space-y-3 bg-card border-border/60 shadow-sm hover:shadow-md transition-shadow duration-300">
```

### Nav

Fixed header, `h-16`, `bg-background/80 backdrop-blur-md border-b border-border/50`, `max-w-6xl mx-auto`.

### Footer

Dark footer `bg-[#1a1a1a] text-white/80`, `max-w-6xl mx-auto py-16`. 4-column grid on md+.

---

## Layout System

### Containers

```css
/* All containers: mx-auto px-4, then wider padding at breakpoints */
/* Max widths used by page sections: */
max-w-6xl   /* 72rem / 1152px — primary content, Nav, most page sections */
max-w-5xl   /* 64rem / 1024px — slightly narrower sections */
max-w-4xl   /* 56rem / 896px — About, Guides, narrower feature sections */
max-w-3xl   /* 48rem / 768px — Legal, blog content, guide content */
max-w-2xl   /* 42rem / 672px — body text blocks, descriptions */
```

### Section Spacing

| Context                | Classes            |
| ---------------------- | ------------------ |
| Hero sections          | `py-24 lg:py-36`   |
| Standard sections      | `py-24` or `py-20` |
| Compact sections       | `py-8` or `py-6`   |
| Section heading margin | `mb-16` or `mb-12` |
| Grid gap               | `gap-6`            |

### Responsive Breakpoints

| Breakpoint | Width  | Key Usage                  |
| ---------- | ------ | -------------------------- |
| Mobile     | <640px | Default                    |
| `sm`       | 640px  | 2-col grids begin          |
| `md`       | 768px  | Mobile nav threshold       |
| `lg`       | 1024px | Desktop nav, 3–4 col grids |

### Border Radius

| Variable      | Value | Tailwind class              |
| ------------- | ----- | --------------------------- |
| `--radius-sm` | 8px   | `rounded-lg`                |
| `--radius-md` | 10px  | —                           |
| `--radius-lg` | 12px  | `rounded-xl` (cards)        |
| `--radius-xl` | 16px  | `rounded-2xl` (hero images) |

---

## Imagery Guidelines

### CDN

All assets served from `https://assets.startupanthology.com` (Cloudflare R2). The base URL is `R2_BASE` in `constants.ts`.

### Available Marketing Images

| Constant                   | File                     | Use                        |
| -------------------------- | ------------------------ | -------------------------- |
| `IMAGES.heroAbstract`      | `hero-abstract.webp`     | Homepage hero right column |
| `IMAGES.dashboardShowcase` | `hero-abstract.webp`     | OG images, social sharing  |
| `IMAGES.featuresGrid`      | `features-grid.png`      | Features page              |
| `IMAGES.scenarioPlanning`  | `scenario-planning.webp` | Scenario planning section  |
| `IMAGES.ctaBackground`     | `cta-background.png`     | CTA background overlay     |

### OG Image

`https://assets.startupanthology.com/og-image.webp` — 1200×630px. Used on all pages unless overridden.

### Image Style

- Warm, slightly desaturated product screenshots
- Rounded corners on product images: `rounded-2xl`
- Ring on product mockups: `ring-1 ring-border/50`

---

## Do's & Don'ts

### Brand Names

| ✅ Do                            | ❌ Don't                                              |
| -------------------------------- | ----------------------------------------------------- |
| "Horizon" (product)              | "the Horizon app", "Horizon tool", "Horizon platform" |
| "Startup Anthology" (company)    | "SA", "Startup Anthology Inc" (it's LLC)              |
| "Horizon by Startup Anthology"   | "Startup Anthology Horizon"                           |
| "Startup Anthology, LLC" (legal) | "Startup Anthology Inc." or "SA LLC"                  |

### Colors

| ✅ Do                                                | ❌ Don't                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------- |
| Use `BRAND.gold` constant                            | Hardcode `#bb935b` directly                                               |
| Apply gold via `style={{ color: BRAND.gold }}`       | Use `text-accent` Tailwind class (inconsistent with inline style pattern) |
| Use hex opacity suffix for tints (`${BRAND.gold}12`) | Create separate tint variables                                            |

### Typography

| ✅ Do                                                  | ❌ Don't                                          |
| ------------------------------------------------------ | ------------------------------------------------- |
| Let `h1–h6` CSS base layer handle font assignment      | Override font-family on headings without a reason |
| Use `tracking-widest` + `uppercase` for eyebrow labels | Mix all-caps labels with normal letter-spacing    |

### Layout

| ✅ Do                                     | ❌ Don't                                           |
| ----------------------------------------- | -------------------------------------------------- |
| Use `max-w-6xl` for primary page sections | Use `max-w-screen-xl` or other non-standard widths |
| Follow `py-20` / `py-24` section rhythm   | Use arbitrary padding values                       |

````

- [ ] **Step 2: Commit**

```bash
git add docs/brand-guide.md
git commit -m "docs: add comprehensive brand guide markdown document"
````

---

### Task 8: Final Type-Check and Verification

- [ ] **Step 1: Full type-check**

```bash
pnpm check
```

Expected: no TypeScript errors.

- [ ] **Step 2: Run all tests**

```bash
pnpm test
```

Expected: all tests pass including new `sitecontent.test.ts`.

- [ ] **Step 3: Full page smoke test**

```bash
pnpm dev
```

Check each item:

- `http://localhost:3000/brand` — all 6 sections render with live color swatches, logo images load, type specimens display correctly. Brand Guide link in footer Legal column (below Admin).
- `http://localhost:3000/` — H1 reads "Financial Modeling, without the spreadsheets." (default)
- `http://localhost:3000/about` — H1 reads "Your Finances Deserve Clarity, Not Complexity." (default)
- `http://localhost:3000/features` — H1 reads "Everything You Need to Model Your Future" (default)
- `http://localhost:3000/pricing` — H1 reads "Simple, Transparent Pricing" (default)
- `http://localhost:3000/admin/content` — all 4 tabs work, blocks show "Using default" badges, save/reset functions work

- [ ] **Step 4: End-to-end content edit test**

1. Admin → `/admin/content` → Home
2. Edit "Hero Headline" → "A New Headline" → Save (badge changes to "Override active")
3. Visit `/` → confirm "A New Headline" renders
4. Admin → Reset → "Using default" badge returns
5. Visit `/` → confirm original headline is back

- [ ] **Step 5: Commit (if any fixes were needed)**

```bash
git add -p  # stage any fixup changes
git commit -m "fix: address issues found during final verification"
```
