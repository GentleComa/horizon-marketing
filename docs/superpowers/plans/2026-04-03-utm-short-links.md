# UTM Short Link Manager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `/admin/links` page that lets Jeremy create `startupanthology.com/go/<slug>` short links from UTM URLs, track click counts, and redirect visitors — plus a `docs/utm-guide.md` reference for running campaigns.

**Architecture:** A new `shortLinks` Drizzle table stores slugs and their full UTM destination URLs. A public Express route (`GET /go/:slug`) does the redirect and increments a click counter. An admin tRPC router handles CRUD behind `adminProcedure`. The admin UI is a single page with a create form (builds the destination URL from UTM dropdowns) and a links table.

**Tech Stack:** Drizzle ORM + Neon PostgreSQL, Express 4, tRPC 11 with `adminProcedure`, React 19 + Wouter, shadcn/ui, Vitest + supertest

---

## File Map

| Action | File                                             | Responsibility                                   |
| ------ | ------------------------------------------------ | ------------------------------------------------ |
| Create | `drizzle/schema.ts` _(modify)_                   | Add `shortLinks` table + type exports            |
| Create | `server/db/links.ts`                             | DB CRUD functions for short links                |
| Modify | `server/db/index.ts`                             | Re-export `./links`                              |
| Create | `server/links.ts`                                | `registerLinksRoute(app)` — GET /go/:slug        |
| Modify | `server/_core/index.ts`                          | Register the redirect route                      |
| Create | `server/routers/links.router.ts`                 | tRPC adminProcedure: list, create, delete        |
| Modify | `server/routers.ts`                              | Add `links` to appRouter                         |
| Create | `server/links.test.ts`                           | Tests: redirect route + DB function + validation |
| Create | `client/src/pages/admin/AdminLinks.tsx`          | Admin UI: create form + links table              |
| Modify | `client/src/App.tsx`                             | Lazy import + `/admin/links` route               |
| Modify | `client/src/components/AdminDashboardLayout.tsx` | Add "Links" nav item                             |
| Create | `docs/utm-guide.md`                              | Reference doc for running UTM campaigns          |

---

## Task 1: Drizzle Schema — Add shortLinks Table

**Files:**

- Modify: `drizzle/schema.ts`

- [ ] **Step 1: Add the shortLinks table to `drizzle/schema.ts`**

  Open `drizzle/schema.ts` and append the following after the last table definition (before any closing exports):

  ```typescript
  export const shortLinks = pgTable(
    "short_links",
    {
      id: serial("id").primaryKey(),
      slug: varchar("slug", { length: 50 }).notNull().unique(),
      destination: text("destination").notNull(),
      utmSource: varchar("utmSource", { length: 255 }).notNull(),
      utmMedium: varchar("utmMedium", { length: 255 }).notNull(),
      utmCampaign: varchar("utmCampaign", { length: 255 }).notNull(),
      utmContent: varchar("utmContent", { length: 255 }),
      utmTerm: varchar("utmTerm", { length: 255 }),
      clicks: integer("clicks").default(0).notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
    },
    table => [index("short_links_slug_idx").on(table.slug)]
  );

  export type ShortLink = typeof shortLinks.$inferSelect;
  export type InsertShortLink = typeof shortLinks.$inferInsert;
  ```

  All column imports (`serial`, `varchar`, `text`, `integer`, `timestamp`, `index`) are already present in the file — do not re-import them.

- [ ] **Step 2: Run the migration**

  ```bash
  pnpm db:push
  ```

  Expected: Drizzle prints "Changes applied" or "No changes" if the table already exists. No errors.

- [ ] **Step 3: Commit**

  ```bash
  git add drizzle/schema.ts
  git commit -m "feat: add shortLinks table to schema"
  ```

---

## Task 2: Write Failing Tests

**Files:**

- Create: `server/links.test.ts`

- [ ] **Step 1: Install supertest**

  ```bash
  pnpm add -D supertest @types/supertest
  ```

  Expected: supertest and @types/supertest appear in `devDependencies` in `package.json`.

- [ ] **Step 2: Create `server/links.test.ts`**

  ```typescript
  import { describe, it, expect, vi, beforeEach } from "vitest";
  import express from "express";
  import supertest from "supertest";

  // Mock the DB layer BEFORE importing the route registrar
  vi.mock("./db", () => ({
    getShortLinkBySlug: vi.fn(),
    incrementShortLinkClicks: vi.fn().mockResolvedValue(undefined),
    createShortLink: vi.fn(),
    listShortLinks: vi.fn(),
    deleteShortLink: vi.fn(),
  }));

  import { getShortLinkBySlug, incrementShortLinkClicks } from "./db";
  import { registerLinksRoute } from "./links";

  function buildApp() {
    const app = express();
    app.use(express.json());
    registerLinksRoute(app);
    return app;
  }

  describe("GET /go/:slug", () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("redirects 302 to the destination URL when slug is found", async () => {
      vi.mocked(getShortLinkBySlug).mockResolvedValue({
        id: 1,
        slug: "li-launch-apr",
        destination:
          "https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04",
        utmSource: "linkedin",
        utmMedium: "social",
        utmCampaign: "launch-2026-04",
        utmContent: null,
        utmTerm: null,
        clicks: 0,
        createdAt: new Date("2026-04-03"),
      });

      const res = await supertest(buildApp()).get("/go/li-launch-apr");

      expect(res.status).toBe(302);
      expect(res.headers.location).toBe(
        "https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04"
      );
      expect(getShortLinkBySlug).toHaveBeenCalledWith("li-launch-apr");
    });

    it("returns 404 when slug is not found", async () => {
      vi.mocked(getShortLinkBySlug).mockResolvedValue(null);

      const res = await supertest(buildApp()).get("/go/nonexistent");

      expect(res.status).toBe(404);
    });

    it("increments click count after redirect (fire-and-forget)", async () => {
      vi.mocked(getShortLinkBySlug).mockResolvedValue({
        id: 7,
        slug: "tw-launch-apr",
        destination:
          "https://startupanthology.com/?utm_source=twitter&utm_medium=social&utm_campaign=launch-2026-04",
        utmSource: "twitter",
        utmMedium: "social",
        utmCampaign: "launch-2026-04",
        utmContent: null,
        utmTerm: null,
        clicks: 3,
        createdAt: new Date("2026-04-03"),
      });

      await supertest(buildApp()).get("/go/tw-launch-apr");

      // Give the fire-and-forget a tick to run
      await new Promise(r => setTimeout(r, 10));
      expect(incrementShortLinkClicks).toHaveBeenCalledWith(7);
    });
  });
  ```

- [ ] **Step 3: Run tests to confirm they fail**

  ```bash
  pnpm vitest run server/links.test.ts
  ```

  Expected: Tests FAIL with "Cannot find module './links'" — this is correct.

---

## Task 3: DB Module — server/db/links.ts

**Files:**

- Create: `server/db/links.ts`
- Modify: `server/db/index.ts`

- [ ] **Step 1: Create `server/db/links.ts`**

  ```typescript
  import { eq } from "drizzle-orm";
  import { getDb } from "./connection";
  import { logger } from "../_core/logger";
  import type { ShortLink } from "../../drizzle/schema";

  export async function createShortLink(data: {
    slug: string;
    destination: string;
    utmSource: string;
    utmMedium: string;
    utmCampaign: string;
    utmContent?: string;
    utmTerm?: string;
  }): Promise<ShortLink> {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    try {
      const { shortLinks } = await import("../../drizzle/schema");
      const result = await db
        .insert(shortLinks)
        .values({
          slug: data.slug,
          destination: data.destination,
          utmSource: data.utmSource,
          utmMedium: data.utmMedium,
          utmCampaign: data.utmCampaign,
          utmContent: data.utmContent ?? null,
          utmTerm: data.utmTerm ?? null,
        })
        .returning();
      return result[0];
    } catch (error) {
      logger.error({ err: error }, "[Database] Failed to create short link");
      throw new Error("Failed to create short link");
    }
  }

  export async function getShortLinkBySlug(
    slug: string
  ): Promise<ShortLink | null> {
    const db = await getDb();
    if (!db) return null;
    try {
      const { shortLinks } = await import("../../drizzle/schema");
      const result = await db
        .select()
        .from(shortLinks)
        .where(eq(shortLinks.slug, slug))
        .limit(1);
      return result[0] ?? null;
    } catch (error) {
      logger.error(
        { err: error },
        "[Database] Failed to get short link by slug"
      );
      return null;
    }
  }

  export async function listShortLinks(): Promise<ShortLink[]> {
    const db = await getDb();
    if (!db) return [];
    try {
      const { shortLinks } = await import("../../drizzle/schema");
      const { desc } = await import("drizzle-orm");
      return await db
        .select()
        .from(shortLinks)
        .orderBy(desc(shortLinks.createdAt));
    } catch (error) {
      logger.error({ err: error }, "[Database] Failed to list short links");
      return [];
    }
  }

  export async function deleteShortLink(id: number): Promise<void> {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    try {
      const { shortLinks } = await import("../../drizzle/schema");
      await db.delete(shortLinks).where(eq(shortLinks.id, id));
    } catch (error) {
      logger.error({ err: error }, "[Database] Failed to delete short link");
      throw new Error("Failed to delete short link");
    }
  }

  export async function incrementShortLinkClicks(id: number): Promise<void> {
    const db = await getDb();
    if (!db) return;
    try {
      const { shortLinks } = await import("../../drizzle/schema");
      const { sql } = await import("drizzle-orm");
      await db
        .update(shortLinks)
        .set({ clicks: sql`${shortLinks.clicks} + 1` })
        .where(eq(shortLinks.id, id));
    } catch (error) {
      logger.error(
        { err: error },
        "[Database] Failed to increment short link clicks"
      );
      // Swallow — non-critical
    }
  }
  ```

- [ ] **Step 2: Add export to `server/db/index.ts`**

  Append one line to the bottom of `server/db/index.ts`:

  ```typescript
  export * from "./links";
  ```

- [ ] **Step 3: Run tests to confirm DB function tests now pass**

  ```bash
  pnpm vitest run server/links.test.ts
  ```

  Expected: Tests still FAIL — "Cannot find module './links'" (the route file). DB import errors should be gone.

- [ ] **Step 4: Commit**

  ```bash
  git add server/db/links.ts server/db/index.ts
  git commit -m "feat: add short links DB module"
  ```

---

## Task 4: tRPC Links Router

**Files:**

- Create: `server/routers/links.router.ts`
- Modify: `server/routers.ts`

- [ ] **Step 1: Create `server/routers/links.router.ts`**

  ```typescript
  import { z } from "zod";
  import { adminProcedure, router } from "../_core/trpc";
  import { createShortLink, listShortLinks, deleteShortLink } from "../db";

  const slugSchema = z
    .string()
    .min(1)
    .max(50)
    .regex(/^[a-z0-9-]+$/, {
      message: "Slug must be lowercase letters, numbers, and hyphens only",
    });

  const destinationSchema = z
    .string()
    .url()
    .refine(val => val.startsWith("https://startupanthology.com"), {
      message: "Destination must be on startupanthology.com",
    });

  export const linksRouter = router({
    list: adminProcedure.query(async () => {
      return await listShortLinks();
    }),

    create: adminProcedure
      .input(
        z.object({
          slug: slugSchema,
          destination: destinationSchema,
          utmSource: z.string().min(1).max(255),
          utmMedium: z.string().min(1).max(255),
          utmCampaign: z.string().min(1).max(255),
          utmContent: z.string().max(255).optional(),
          utmTerm: z.string().max(255).optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await createShortLink(input);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input }) => {
        await deleteShortLink(input.id);
        return { success: true };
      }),
  });
  ```

- [ ] **Step 2: Add `links` to `server/routers.ts`**

  Add the import at the top of `server/routers.ts` alongside the other router imports:

  ```typescript
  import { linksRouter } from "./routers/links.router";
  ```

  Add `links: linksRouter` to the `appRouter` object:

  ```typescript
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
    siteContent: siteContentRouter,
    links: linksRouter,
  });
  ```

- [ ] **Step 3: Type-check**

  ```bash
  pnpm check
  ```

  Expected: No errors.

- [ ] **Step 4: Commit**

  ```bash
  git add server/routers/links.router.ts server/routers.ts
  git commit -m "feat: add tRPC links router with adminProcedure"
  ```

---

## Task 5: Express /go/:slug Redirect Route

**Files:**

- Create: `server/links.ts`
- Modify: `server/_core/index.ts`

- [ ] **Step 1: Create `server/links.ts`**

  ```typescript
  import type { Express } from "express";
  import { logger } from "./_core/logger";

  export function registerLinksRoute(app: Express): void {
    app.get("/go/:slug", async (req, res) => {
      const { slug } = req.params;
      try {
        const { getShortLinkBySlug, incrementShortLinkClicks } = await import(
          "./db"
        );
        const link = await getShortLinkBySlug(slug);
        if (!link) {
          res.sendStatus(404);
          return;
        }
        // Fire-and-forget click counter — do not await
        void incrementShortLinkClicks(link.id);
        res.redirect(302, link.destination);
      } catch (err) {
        logger.error({ err }, "[Links] Failed to resolve /go/:slug");
        res.sendStatus(404);
      }
    });
  }
  ```

- [ ] **Step 2: Register the route in `server/_core/index.ts`**

  Add the import near the top of `server/_core/index.ts`, alongside the other route registrations:

  ```typescript
  import { registerLinksRoute } from "../links";
  ```

  Add the call inside `startServer()`, immediately after the `/api/analytics/time-on-page` beacon handler (around line 129) and before `registerRssRoute`:

  ```typescript
  // Short link redirects — must come before static file serving
  registerLinksRoute(app);
  ```

- [ ] **Step 3: Run all tests**

  ```bash
  pnpm vitest run server/links.test.ts
  ```

  Expected: All 3 tests PASS.

- [ ] **Step 4: Run full test suite**

  ```bash
  pnpm test
  ```

  Expected: All existing tests still pass. No regressions.

- [ ] **Step 5: Commit**

  ```bash
  git add server/links.ts server/_core/index.ts server/links.test.ts package.json pnpm-lock.yaml
  git commit -m "feat: add /go/:slug redirect route with click tracking"
  ```

---

## Task 6: Admin UI — AdminLinks.tsx

**Files:**

- Create: `client/src/pages/admin/AdminLinks.tsx`

- [ ] **Step 1: Create `client/src/pages/admin/AdminLinks.tsx`**

  ```typescript
  import { useEffect, useState } from "react";
  import { trpc } from "@/lib/trpc";
  import { Button } from "@/components/ui/button";
  import { Card } from "@/components/ui/card";
  import { Input } from "@/components/ui/input";
  import { BRAND } from "@/lib/constants";
  import { toast } from "sonner";
  import { Copy, Trash2, Link2, Loader2 } from "lucide-react";

  const SOURCES = [
    { value: "linkedin", label: "LinkedIn" },
    { value: "twitter", label: "Twitter / X" },
    { value: "google", label: "Google Ads" },
    { value: "meta", label: "Meta Ads" },
    { value: "newsletter", label: "Newsletter" },
    { value: "email", label: "Email" },
  ] as const;

  const MEDIUMS = [
    { value: "social", label: "Social (organic)" },
    { value: "cpc", label: "Paid (CPC)" },
    { value: "email", label: "Email" },
    { value: "display", label: "Display" },
  ] as const;

  const PAGES = [
    { value: "/", label: "Homepage" },
    { value: "/pricing", label: "Pricing" },
    { value: "/features", label: "Features" },
    { value: "/about", label: "About" },
    { value: "/resources", label: "Resources" },
    { value: "/blog", label: "Blog" },
    { value: "/contact", label: "Contact" },
    { value: "/demo", label: "Demo" },
  ] as const;

  const BASE = "https://startupanthology.com";

  interface FormState {
    page: string;
    utmSource: string;
    utmMedium: string;
    utmCampaign: string;
    utmContent: string;
    utmTerm: string;
    slug: string;
  }

  const EMPTY_FORM: FormState = {
    page: "/",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    utmContent: "",
    utmTerm: "",
    slug: "",
  };

  function buildDestination(form: FormState): string {
    const params = new URLSearchParams();
    if (form.utmSource) params.set("utm_source", form.utmSource);
    if (form.utmMedium) params.set("utm_medium", form.utmMedium);
    if (form.utmCampaign) params.set("utm_campaign", form.utmCampaign);
    if (form.utmContent) params.set("utm_content", form.utmContent);
    if (form.utmTerm) params.set("utm_term", form.utmTerm);
    const qs = params.toString();
    return `${BASE}${form.page}${qs ? "?" + qs : ""}`;
  }

  function suggestSlug(form: FormState): string {
    const parts = [form.utmSource, form.utmCampaign]
      .filter(Boolean)
      .join("-")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 50);
    return parts;
  }

  function formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  export default function AdminLinks() {
    useEffect(() => {
      document.title = "UTM Links - Admin";
    }, []);

    const utils = trpc.useUtils();
    const { data: links = [], isLoading } = trpc.links.list.useQuery();

    const [form, setForm] = useState<FormState>(EMPTY_FORM);
    const [slugEdited, setSlugEdited] = useState(false);
    const [slugError, setSlugError] = useState("");

    const destination = buildDestination(form);
    const shortUrl = form.slug ? `${BASE}/go/${form.slug}` : "";

    // Auto-suggest slug when source/campaign change (unless user has manually edited it)
    useEffect(() => {
      if (!slugEdited) {
        setForm(f => ({ ...f, slug: suggestSlug(f) }));
      }
    }, [form.utmSource, form.utmCampaign, slugEdited]);

    const createMutation = trpc.links.create.useMutation({
      onSuccess: () => {
        toast.success("Short link created");
        utils.links.list.invalidate();
        setForm(EMPTY_FORM);
        setSlugEdited(false);
        setSlugError("");
      },
      onError: err => {
        if (err.message.toLowerCase().includes("unique") || err.message.toLowerCase().includes("duplicate")) {
          setSlugError("Slug already taken — choose a different one");
        } else {
          toast.error(err.message);
        }
      },
    });

    const deleteMutation = trpc.links.delete.useMutation({
      onSuccess: () => {
        toast.success("Link deleted");
        utils.links.list.invalidate();
      },
      onError: err => toast.error(err.message),
    });

    function handleSlugChange(val: string) {
      setSlugEdited(true);
      setSlugError("");
      setForm(f => ({ ...f, slug: val.toLowerCase().replace(/[^a-z0-9-]/g, "-") }));
    }

    function handleSubmit(e: React.FormEvent) {
      e.preventDefault();
      setSlugError("");
      if (!form.utmSource || !form.utmMedium || !form.utmCampaign || !form.slug) {
        toast.error("Source, medium, campaign, and slug are required");
        return;
      }
      if (!/^[a-z0-9-]+$/.test(form.slug)) {
        setSlugError("Slug can only contain lowercase letters, numbers, and hyphens");
        return;
      }
      createMutation.mutate({
        slug: form.slug,
        destination,
        utmSource: form.utmSource,
        utmMedium: form.utmMedium,
        utmCampaign: form.utmCampaign,
        utmContent: form.utmContent || undefined,
        utmTerm: form.utmTerm || undefined,
      });
    }

    function copyToClipboard(text: string) {
      navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard");
    }

    const selectClass =
      "w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring";

    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">UTM Links</h1>
          <p className="text-muted-foreground text-sm">
            Create short links with UTM tracking for your marketing campaigns.
          </p>
        </div>

        {/* Create form */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-5">Create Short Link</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Row 1: Page + Source + Medium */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Destination page
                </label>
                <select
                  className={selectClass}
                  value={form.page}
                  onChange={e => setForm(f => ({ ...f, page: e.target.value }))}
                >
                  {PAGES.map(p => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Source <span className="text-destructive">*</span>
                </label>
                <select
                  className={selectClass}
                  value={form.utmSource}
                  onChange={e =>
                    setForm(f => ({ ...f, utmSource: e.target.value }))
                  }
                >
                  <option value="">Select source…</option>
                  {SOURCES.map(s => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Medium <span className="text-destructive">*</span>
                </label>
                <select
                  className={selectClass}
                  value={form.utmMedium}
                  onChange={e =>
                    setForm(f => ({ ...f, utmMedium: e.target.value }))
                  }
                >
                  <option value="">Select medium…</option>
                  {MEDIUMS.map(m => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Campaign + Content + Term */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Campaign <span className="text-destructive">*</span>
                </label>
                <Input
                  placeholder="launch-2026-04"
                  value={form.utmCampaign}
                  onChange={e =>
                    setForm(f => ({
                      ...f,
                      utmCampaign: e.target.value
                        .toLowerCase()
                        .replace(/\s+/g, "-"),
                    }))
                  }
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Content <span className="text-muted-foreground/60">(optional)</span>
                </label>
                <Input
                  placeholder="cta-button"
                  value={form.utmContent}
                  onChange={e =>
                    setForm(f => ({ ...f, utmContent: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Term <span className="text-muted-foreground/60">(paid search only)</span>
                </label>
                <Input
                  placeholder="financial forecasting"
                  value={form.utmTerm}
                  onChange={e =>
                    setForm(f => ({ ...f, utmTerm: e.target.value }))
                  }
                />
              </div>
            </div>

            {/* Row 3: Slug */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Short slug <span className="text-destructive">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground shrink-0">
                    /go/
                  </span>
                  <Input
                    placeholder="li-launch-apr"
                    value={form.slug}
                    onChange={e => handleSlugChange(e.target.value)}
                    className={slugError ? "border-destructive" : ""}
                  />
                </div>
                {slugError && (
                  <p className="text-xs text-destructive mt-1">{slugError}</p>
                )}
              </div>
            </div>

            {/* Preview */}
            {(form.utmSource || form.utmCampaign) && (
              <div className="rounded-lg bg-secondary/40 p-4 space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-muted-foreground shrink-0 w-28">
                    Full URL:
                  </span>
                  <span className="font-mono text-xs break-all">{destination}</span>
                </div>
                {shortUrl && (
                  <div className="flex items-start gap-2">
                    <span className="text-muted-foreground shrink-0 w-28">
                      Short link:
                    </span>
                    <span
                      className="font-mono text-xs font-semibold"
                      style={{ color: BRAND.gold }}
                    >
                      {shortUrl}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="text-white"
                style={{ backgroundColor: BRAND.gold }}
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Link2 className="h-4 w-4 mr-2" />
                )}
                Create Link
              </Button>
            </div>
          </form>
        </Card>

        {/* Links table */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">
            All Links{" "}
            <span className="text-sm font-normal text-muted-foreground">
              ({links.length})
            </span>
          </h2>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : links.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No links yet. Create your first short link above.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Short URL</th>
                    <th className="pb-2 font-medium">Campaign</th>
                    <th className="pb-2 font-medium">Source</th>
                    <th className="pb-2 font-medium">Medium</th>
                    <th className="pb-2 font-medium text-right">Clicks</th>
                    <th className="pb-2 font-medium text-right">Created</th>
                    <th className="pb-2" />
                  </tr>
                </thead>
                <tbody>
                  {links.map(link => {
                    const url = `${BASE}/go/${link.slug}`;
                    return (
                      <tr key={link.id} className="border-b last:border-0">
                        <td className="py-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs">{url}</span>
                            <button
                              onClick={() => copyToClipboard(url)}
                              className="text-muted-foreground hover:text-foreground transition-colors"
                              title="Copy"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-2.5 text-muted-foreground">
                          {link.utmCampaign}
                        </td>
                        <td className="py-2.5 text-muted-foreground">
                          {link.utmSource}
                        </td>
                        <td className="py-2.5 text-muted-foreground">
                          {link.utmMedium}
                        </td>
                        <td className="py-2.5 text-right font-medium">
                          {link.clicks.toLocaleString()}
                        </td>
                        <td className="py-2.5 text-right text-muted-foreground">
                          {formatDate(link.createdAt)}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            onClick={() => {
                              if (
                                confirm(
                                  `Delete /go/${link.slug}? This cannot be undone.`
                                )
                              ) {
                                deleteMutation.mutate({ id: link.id });
                              }
                            }}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    );
  }
  ```

- [ ] **Step 2: Commit**

  ```bash
  git add client/src/pages/admin/AdminLinks.tsx
  git commit -m "feat: add AdminLinks page with create form and links table"
  ```

---

## Task 7: Wire Up Route + Nav

**Files:**

- Modify: `client/src/App.tsx`
- Modify: `client/src/components/AdminDashboardLayout.tsx`

- [ ] **Step 1: Add lazy import to `client/src/App.tsx`**

  Add this line with the other admin lazy imports (around line 44):

  ```typescript
  const AdminLinks = lazy(() => import("./pages/admin/AdminLinks"));
  ```

- [ ] **Step 2: Add the `/admin/links` route to the Switch in `client/src/App.tsx`**

  Add this block after the `/admin/content` route (around line 194):

  ```typescript
  <Route path="/admin/links">
    <AdminPage>
      <Suspense fallback={<AdminLoading />}>
        <AdminLinks />
      </Suspense>
    </AdminPage>
  </Route>
  ```

- [ ] **Step 3: Add nav item to `client/src/components/AdminDashboardLayout.tsx`**

  Add the `Link2` icon to the lucide imports at line 8:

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
    LayoutTemplate,
    Link2,
  } from "lucide-react";
  ```

  Add this item to the `navItems` array (around line 161), in the `"Content"` section:

  ```typescript
  {
    href: "/admin/links",
    icon: Link2,
    label: "UTM Links",
    section: "Content",
  },
  ```

- [ ] **Step 4: Type-check**

  ```bash
  pnpm check
  ```

  Expected: No errors.

- [ ] **Step 5: Run all tests**

  ```bash
  pnpm test
  ```

  Expected: All tests pass.

- [ ] **Step 6: Commit**

  ```bash
  git add client/src/App.tsx client/src/components/AdminDashboardLayout.tsx
  git commit -m "feat: wire /admin/links route and nav item"
  ```

---

## Task 8: docs/utm-guide.md

**Files:**

- Create: `docs/utm-guide.md`

- [ ] **Step 1: Create `docs/utm-guide.md`**

  ```markdown
  # UTM Campaign Guide — Startup Anthology / Horizon

  This guide covers everything you need to run and track marketing campaigns for
  startupanthology.com. It serves as both a personal reference and onboarding
  material for anyone managing Horizon marketing.

  ---

  ## What are UTM parameters?

  UTM parameters are short tags you append to a URL's query string. When a visitor
  clicks a tagged link, Horizon's tracking system reads the tags and records where
  the traffic came from, what channel drove it, and which campaign it belonged to.
  The admin dashboard at `/admin` surfaces this data in the **Traffic Sources** and
  **Campaign Performance** panels.

  Without UTM parameters, traffic from social posts, email, and ads all looks like
  "Direct" in the dashboard. With them, you know exactly which channel and campaign
  each visit came from.

  ---

  ## How Horizon captures UTM data

  On every page visit, the `usePageTracking()` hook reads `utm_source`,
  `utm_medium`, `utm_campaign`, `utm_content`, and `utm_term` from the URL query
  string. These values are stored alongside the page view in the database.

  The admin dashboard surfaces this in two places:

  - **Traffic Sources** — shows `utm_source` values (e.g. `linkedin`, `google`).
    Falls back to the referrer domain if no source tag is present (e.g.
    `twitter.com`). Falls back to `Direct` if neither is available.
  - **Campaign Performance** — appears only when at least one visit has
    `utm_campaign` set. Shows campaign name, source, medium, and visit count.

  Short link click counts are tracked separately on the `/admin/links` page.

  ---

  ## The 5 parameters

  | Parameter      | Purpose                                    | Required for dashboard?                                  |
  | -------------- | ------------------------------------------ | -------------------------------------------------------- |
  | `utm_source`   | Where traffic originated (e.g. `linkedin`) | Yes — drives the Traffic Sources panel                   |
  | `utm_medium`   | Channel type (e.g. `social`, `email`)      | Yes — shown in Campaign Performance                      |
  | `utm_campaign` | Campaign name (e.g. `launch-2026-04`)      | Yes — Campaign Performance only appears when this is set |
  | `utm_content`  | Differentiates links within a campaign     | Optional (e.g. `cta-button` vs `hero-image`)             |
  | `utm_term`     | Paid search keyword (Google Ads only)      | Optional                                                 |

  ---

  ## Naming convention

  All values must be **lowercase**, **hyphen-separated**, **no spaces**.

  ### Sources

  | Channel               | `utm_source` value |
  | --------------------- | ------------------ |
  | LinkedIn              | `linkedin`         |
  | Twitter / X           | `twitter`          |
  | Google Ads            | `google`           |
  | Meta Ads              | `meta`             |
  | Email newsletter      | `newsletter`       |
  | Direct email outreach | `email`            |
  | Partner / referral    | `<partner-name>`   |

  ### Mediums

  | Channel type     | `utm_medium` value |
  | ---------------- | ------------------ |
  | Social (organic) | `social`           |
  | Paid social      | `cpc`              |
  | Paid search      | `cpc`              |
  | Email            | `email`            |
  | Newsletter       | `email`            |
  | Banner / display | `display`          |

  ### Campaign names

  Use the format `<topic>-<YYYY-MM>`. Examples:

  - `launch-2026-04`
  - `forecaster-pro-2026-05`
  - `beta-close-2026-06`

  Always lowercase. Hyphens only. No underscores or spaces.

  ---

  ## Building a UTM URL

  **Always use `https://startupanthology.com` as the base domain.** Never use a
  subdomain or a redirect service from a third-party domain — these can trigger
  spam filters in email clients and social media platforms.

  ### Formula
  ```

  https://startupanthology.com/<page>?utm_source=<source>&utm_medium=<medium>&utm_campaign=<campaign>

  ```

  ### Example (LinkedIn post, April launch campaign)

  ```

  https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04

  ```

  After building the URL, shorten it in the admin dashboard (see below).

  ---

  ## Creating a short link

  1. Go to `/admin/links`
  2. Select the **destination page**, **source**, and **medium** from the dropdowns
  3. Enter the **campaign name** (e.g. `launch-2026-04`)
  4. Add **content** or **term** if needed (optional)
  5. The **slug** is auto-suggested — edit it if you want something shorter or more
     memorable
  6. The live preview shows the full UTM URL and the resulting short link
  7. Click **Create Link**
  8. Use the **copy button** in the links table to copy
     `https://startupanthology.com/go/<slug>` directly to your clipboard

  Paste the short link into your post, email, or ad. When someone clicks it, they
  are redirected to the full UTM URL, and the click counter increments automatically.

  ---

  ## Per-channel playbook

  ### LinkedIn (organic post)

  ```

  Full: https://startupanthology.com/?utm_source=linkedin&utm_medium=social&utm_campaign=launch-2026-04
  Short: https://startupanthology.com/go/linkedin-launch-2026-04

  ```

  ### Email newsletter

  ```

  Full: https://startupanthology.com/pricing?utm_source=newsletter&utm_medium=email&utm_campaign=launch-2026-04
  Short: https://startupanthology.com/go/newsletter-launch-2026-04

  ```

  ### Google Ads

  ```

  Full: https://startupanthology.com/?utm_source=google&utm_medium=cpc&utm_campaign=launch-2026-04&utm_term=financial+forecasting
  Short: https://startupanthology.com/go/google-launch-2026-04

  ```

  ### Meta Ads

  ```

  Full: https://startupanthology.com/?utm_source=meta&utm_medium=cpc&utm_campaign=launch-2026-04&utm_content=video-ad
  Short: https://startupanthology.com/go/meta-launch-2026-04

  ```

  ### Twitter / X

  ```

  Full: https://startupanthology.com/?utm_source=twitter&utm_medium=social&utm_campaign=launch-2026-04
  Short: https://startupanthology.com/go/twitter-launch-2026-04

  ```

  ---

  ## Reading the dashboard

  Go to `/admin` and select a date range (7d, 30d, 90d).

  ### Traffic Sources panel

  Each row is a source that brought visitors in that period. The source name comes
  from `utm_source` if present, otherwise the referrer domain, otherwise `Direct`.
  Use this to see which channels are driving the most visits overall.

  ### Campaign Performance table

  Only visible when at least one visit in the date range has `utm_campaign` set.
  Each row is a unique combination of campaign + source + medium. Use this to
  compare campaign performance and spot which campaigns are producing traffic.

  ### Short link clicks

  Click counts are tracked separately on the `/admin/links` page, not in the
  Campaign Performance table. A click on a short link is recorded the moment
  someone hits `/go/<slug>` — before they land on the page. A page view is
  recorded when the full UTM URL loads. These two numbers will be close but not
  identical (bot clicks, network drops, etc.).
  ```

- [ ] **Step 2: Run Prettier**

  ```bash
  pnpm prettier --write docs/utm-guide.md
  ```

- [ ] **Step 3: Commit**

  ```bash
  git add docs/utm-guide.md
  git commit -m "docs: add UTM campaign guide"
  ```

---

## Final verification

- [ ] **Run full test suite**

  ```bash
  pnpm test
  ```

  Expected: All tests pass, including the 3 new tests in `server/links.test.ts`.

- [ ] **Type-check**

  ```bash
  pnpm check
  ```

  Expected: No errors.

- [ ] **Smoke-test in dev**

  ```bash
  pnpm dev
  ```

  1. Visit `http://localhost:3000/admin/links` — page loads with the create form
  2. Create a link with source `linkedin`, medium `social`, campaign `test-2026-04`, slug `li-test`
  3. Visit `http://localhost:3000/go/li-test` — should redirect to the full UTM URL
  4. Return to `/admin/links` — click count should show `1`
  5. Visit `/admin` — Traffic Sources should show `linkedin` once enough views accumulate

- [ ] **Final commit if any cleanup needed, then push**

  ```bash
  git push origin main
  ```

  ```

  ```
