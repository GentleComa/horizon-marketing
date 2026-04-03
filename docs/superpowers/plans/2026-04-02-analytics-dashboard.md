# Analytics Dashboard Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the broken page view tracking pipeline, add UTM campaign attribution, replace the unbounded analytics query with server-side aggregations, and overhaul the admin overview dashboard to show KPIs, top pages, traffic sources, and campaign performance.

**Architecture:** `usePageTracking()` fires on every route change via `App.tsx`; the hook sends UTM params alongside each view to the existing `trackPageView` tRPC mutation; five new server-side aggregate DB functions replace the unbounded `SELECT *`; `AdminOverview.tsx` is rewritten to consume the new procedures with a date-range toggle.

**Tech Stack:** React 19, tRPC 11, Drizzle ORM 0.44, Neon PostgreSQL, Recharts, Vitest, Wouter

---

## File Map

| File                                       | Action  | What changes                                                            |
| ------------------------------------------ | ------- | ----------------------------------------------------------------------- |
| `client/src/App.tsx`                       | Modify  | Add `usePageTracking()` call in `Router`                                |
| `client/src/hooks/usePageTracking.ts`      | Modify  | Extract + send UTM params                                               |
| `server/_core/index.ts`                    | Modify  | Add `POST /api/analytics/time-on-page` Express route                    |
| `drizzle/schema.ts`                        | Modify  | Add 5 UTM columns to `pageViews` table                                  |
| `drizzle/0009_*.sql`                       | Create  | Generated migration for UTM columns                                     |
| `server/db/analytics.ts`                   | Modify  | Add UTM fields to `recordPageView`; add 5 aggregate functions           |
| `server/routers/analytics.router.ts`       | Modify  | Accept UTM in `trackPageView`; add 5 new procedures; remove `pageViews` |
| `server/admin-analytics.test.ts`           | Modify  | Update mock + add tests for new aggregate procedures                    |
| `client/src/pages/admin/AdminOverview.tsx` | Rewrite | New layout with date toggle, KPIs, charts, tables                       |

---

## Task 1: Wire `usePageTracking` into App.tsx

**Files:**

- Modify: `client/src/App.tsx`

- [ ] **Step 1: Add the import and call**

In `client/src/App.tsx`, add the import after the existing imports and call it inside `Router`:

```tsx
// Add after line 8 (after the existing imports)
import { usePageTracking } from "@/hooks/usePageTracking";
```

Then inside the `Router` function (currently line 92), add the call as the first line of the function body:

```tsx
function Router() {
  usePageTracking(); // ← add this line
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoading />}>
```

- [ ] **Step 2: Verify dev server starts without errors**

```bash
pnpm dev
```

Open `http://localhost:3000` and check the browser console. You should see a POST request to `/api/trpc/analytics.trackPageView` in the Network tab. No console errors.

- [ ] **Step 3: Commit**

```bash
git add client/src/App.tsx
git commit -m "fix: wire usePageTracking into Router — page views now recorded"
```

---

## Task 2: Add `sendBeacon` Express Route

The hook calls `navigator.sendBeacon("/api/analytics/time-on-page", ...)` on tab close, but no Express route exists at that path. This task adds it.

**Files:**

- Modify: `server/_core/index.ts`

- [ ] **Step 1: Add the route before the tRPC middleware**

In `server/_core/index.ts`, add this block after the body parser lines (after `app.use(express.urlencoded(...))` at line 107) and before `registerRssRoute`:

```ts
// Beacon endpoint for time-on-page (called by sendBeacon on page unload — no tRPC)
app.post("/api/analytics/time-on-page", async (req, res) => {
  try {
    const { pageViewId, timeOnPage } = req.body as {
      pageViewId: number;
      timeOnPage: number;
    };
    if (
      typeof pageViewId === "number" &&
      typeof timeOnPage === "number" &&
      timeOnPage >= 0
    ) {
      const { updatePageViewTime } = await import("../db");
      await updatePageViewTime(pageViewId, timeOnPage);
    }
  } catch {
    // Fire-and-forget — never let this crash the server
  }
  res.sendStatus(204);
});
```

- [ ] **Step 2: Verify type check passes**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add server/_core/index.ts
git commit -m "fix: add /api/analytics/time-on-page Express route for sendBeacon"
```

---

## Task 3: Add UTM Columns to Schema and Generate Migration

**Files:**

- Modify: `drizzle/schema.ts`
- Create: `drizzle/0009_*.sql` (generated)

- [ ] **Step 1: Add 5 UTM columns to the `pageViews` table in `drizzle/schema.ts`**

Find the `pageViews` table definition (currently the columns object). Add the 5 UTM columns after `variantId`:

```ts
// In the pageViews columns object, after variantId:
variantId: integer("variantId"),
utmSource: varchar("utmSource", { length: 255 }),
utmMedium: varchar("utmMedium", { length: 255 }),
utmCampaign: varchar("utmCampaign", { length: 255 }),
utmContent: varchar("utmContent", { length: 255 }),
utmTerm: varchar("utmTerm", { length: 255 }),
viewedAt: timestamp("viewedAt").defaultNow().notNull(),
```

- [ ] **Step 2: Generate the migration**

```bash
pnpm drizzle-kit generate
```

Expected output: `Your SQL migration file ➜ drizzle/0009_*.sql`

- [ ] **Step 3: Verify the migration SQL looks correct**

```bash
cat drizzle/0009_*.sql
```

Expected: 5 `ALTER TABLE "page_views" ADD COLUMN "utmXxx" varchar(255);` statements and nothing else. If any other `ADD COLUMN` lines appear (like `targetKeyword` re-appearing), remove them — this is the same snapshot drift issue as migration 0008.

- [ ] **Step 4: Type check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add drizzle/schema.ts drizzle/0009_*.sql drizzle/meta/
git commit -m "feat: add UTM columns to page_views table (migration 0009)"
```

---

## Task 4: Update Tracking Hook + tRPC Procedure + DB Function for UTM

**Files:**

- Modify: `client/src/hooks/usePageTracking.ts`
- Modify: `server/routers/analytics.router.ts`
- Modify: `server/db/analytics.ts`

- [ ] **Step 1: Update `usePageTracking.ts` to extract UTM params**

Replace the entire `usePageTracking.ts` file with:

```ts
import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { getSessionId, getExperimentVariant } from "@shared/analytics";

/**
 * Hook to track page views and time on page.
 * Automatically sends analytics data to the server on every route change.
 * Also captures UTM parameters from the URL query string.
 */
export function usePageTracking() {
  const [location] = useLocation();
  const trackPageView = trpc.analytics.trackPageView.useMutation();
  const updateTimeOnPage = trpc.analytics.updateTimeOnPage.useMutation();
  const pageViewIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    const sessionId = getSessionId();
    const experimentVariant = getExperimentVariant(location);

    startTimeRef.current = Date.now();

    // Extract UTM params from the current URL
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") ?? undefined;
    const utmMedium = params.get("utm_medium") ?? undefined;
    const utmCampaign = params.get("utm_campaign") ?? undefined;
    const utmContent = params.get("utm_content") ?? undefined;
    const utmTerm = params.get("utm_term") ?? undefined;

    trackPageView.mutate(
      {
        sessionId,
        path: location,
        referrer: document.referrer || undefined,
        userAgent: navigator.userAgent,
        experimentId: experimentVariant?.experimentId,
        variantId: experimentVariant?.variantId,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
      },
      {
        onSuccess: (data: { success: boolean; pageViewId: number }) => {
          pageViewIdRef.current = data.pageViewId;
        },
      }
    );

    const handleBeforeUnload = () => {
      if (pageViewIdRef.current) {
        const timeOnPage = Math.floor(
          (Date.now() - startTimeRef.current) / 1000
        );
        const data = JSON.stringify({
          pageViewId: pageViewIdRef.current,
          timeOnPage,
        });
        navigator.sendBeacon("/api/analytics/time-on-page", data);
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (pageViewIdRef.current) {
        const timeOnPage = Math.floor(
          (Date.now() - startTimeRef.current) / 1000
        );
        updateTimeOnPage.mutate({
          pageViewId: pageViewIdRef.current,
          timeOnPage,
        });
      }
    };
  }, [location]);
}
```

- [ ] **Step 2: Extend `trackPageView` input schema in `analytics.router.ts`**

Find the `trackPageView` procedure (line 74). Replace the `.input(...)` schema with:

```ts
trackPageView: publicProcedure
  .input(
    z.object({
      sessionId: z.string().max(128),
      path: z.string().max(2048),
      referrer: z.string().max(2048).optional(),
      userAgent: z.string().max(512).optional(),
      experimentId: z.number().int().positive().optional(),
      variantId: z.number().int().positive().optional(),
      utmSource: z.string().max(255).optional(),
      utmMedium: z.string().max(255).optional(),
      utmCampaign: z.string().max(255).optional(),
      utmContent: z.string().max(255).optional(),
      utmTerm: z.string().max(255).optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const result = await recordPageView({
      sessionId: input.sessionId,
      userId: ctx.user?.email ?? undefined,
      path: input.path,
      referrer: input.referrer,
      userAgent: input.userAgent,
      experimentId: input.experimentId,
      variantId: input.variantId,
      utmSource: input.utmSource,
      utmMedium: input.utmMedium,
      utmCampaign: input.utmCampaign,
      utmContent: input.utmContent,
      utmTerm: input.utmTerm,
    });

    return {
      success: true,
      pageViewId: result?.id || 0,
    };
  }),
```

- [ ] **Step 3: Extend `recordPageView` in `server/db/analytics.ts`**

Replace the `recordPageView` function signature and insert values:

```ts
export async function recordPageView(data: {
  sessionId: string;
  userId?: string;
  path: string;
  referrer?: string;
  userAgent?: string;
  experimentId?: number;
  variantId?: number;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
}) {
  const db = await getDb();
  if (!db) {
    logger.warn("[Database] Cannot record page view: database not available");
    return null;
  }

  try {
    const { pageViews } = await import("../../drizzle/schema");
    const result = await db
      .insert(pageViews)
      .values({
        sessionId: data.sessionId,
        userId: data.userId ?? null,
        path: data.path,
        referrer: data.referrer ?? null,
        userAgent: data.userAgent ?? null,
        experimentId: data.experimentId ?? null,
        variantId: data.variantId ?? null,
        utmSource: data.utmSource ?? null,
        utmMedium: data.utmMedium ?? null,
        utmCampaign: data.utmCampaign ?? null,
        utmContent: data.utmContent ?? null,
        utmTerm: data.utmTerm ?? null,
      })
      .returning({ id: pageViews.id });
    return result[0];
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to record page view");
    throw error;
  }
}
```

- [ ] **Step 4: Type check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add client/src/hooks/usePageTracking.ts server/routers/analytics.router.ts server/db/analytics.ts
git commit -m "feat: add UTM param capture to page view tracking"
```

---

## Task 5: Add Aggregate DB Functions

Replace the unbounded `getAllPageViews()` with five targeted aggregate functions. All accept a `since: Date` parameter.

**Files:**

- Modify: `server/db/analytics.ts`
- Modify: `server/admin-analytics.test.ts`

- [ ] **Step 1: Write failing tests for the new aggregate functions**

Replace the entire `vi.mock("./db", ...)` block at the top of `server/admin-analytics.test.ts` with:

```ts
vi.mock("./db", () => ({
  getAllPdfDownloads: vi.fn().mockResolvedValue([
    {
      id: 1,
      email: "test@example.com",
      name: "Test User",
      company: "TestCo",
      downloadedAt: new Date("2026-01-15"),
    },
    {
      id: 2,
      email: "user2@example.com",
      name: "User Two",
      company: null,
      downloadedAt: new Date("2026-01-16"),
    },
  ]),
  getAllContactSubmissions: vi.fn().mockResolvedValue([
    {
      id: 1,
      sessionId: "sess1",
      name: "John",
      email: "john@test.com",
      message: "Hello",
      submittedAt: new Date("2026-01-15"),
    },
  ]),
  getAllPageViews: vi.fn().mockResolvedValue([
    {
      id: 1,
      sessionId: "sess1",
      path: "/",
      viewedAt: new Date("2026-01-15"),
      timeOnPage: 30,
    },
    {
      id: 2,
      sessionId: "sess1",
      path: "/features",
      viewedAt: new Date("2026-01-15"),
      timeOnPage: 45,
    },
    {
      id: 3,
      sessionId: "sess2",
      path: "/",
      viewedAt: new Date("2026-01-16"),
      timeOnPage: 20,
    },
  ]),
  listExperiments: vi.fn().mockResolvedValue([
    {
      id: 1,
      name: "CTA Button Test",
      page: "/",
      status: "running",
      variants: [
        {
          id: 1,
          name: "Control",
          visitors: 100,
          conversions: 10,
          isControl: true,
        },
        {
          id: 2,
          name: "Variant B",
          visitors: 100,
          conversions: 15,
          isControl: false,
        },
      ],
    },
  ]),
  createExperiment: vi.fn().mockResolvedValue({ id: 2 }),
  toggleExperimentStatus: vi.fn().mockResolvedValue({ success: true }),
  deleteExperiment: vi.fn().mockResolvedValue({ success: true }),
  // NEW aggregate functions:
  getPageViewStats: vi.fn().mockResolvedValue({
    totalViews: 3,
    uniqueVisitors: 2,
    avgTimeOnPage: 32,
  }),
  getPageViewsTimeSeries: vi.fn().mockResolvedValue([
    { date: "2026-01-15", views: 2 },
    { date: "2026-01-16", views: 1 },
  ]),
  getTopPages: vi.fn().mockResolvedValue([
    { path: "/", views: 2, uniqueVisitors: 2, avgTimeOnPage: 25 },
    { path: "/features", views: 1, uniqueVisitors: 1, avgTimeOnPage: 45 },
  ]),
  getTrafficSources: vi.fn().mockResolvedValue([
    { source: "Direct", views: 2 },
    { source: "google.com", views: 1 },
  ]),
  getCampaignStats: vi.fn().mockResolvedValue([
    {
      campaign: "spring-launch",
      source: "linkedin",
      medium: "social",
      visits: 1,
    },
  ]),
}));
```

Then add corresponding imports and test cases after the existing `describe` blocks:

```ts
import {
  getPageViewStats,
  getPageViewsTimeSeries,
  getTopPages,
  getTrafficSources,
  getCampaignStats,
} from "./db";

describe("Aggregate Analytics Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return page view stats with totalViews, uniqueVisitors, avgTimeOnPage", async () => {
    const since = new Date("2026-01-01");
    const stats = await getPageViewStats(since);
    expect(stats).toHaveProperty("totalViews", 3);
    expect(stats).toHaveProperty("uniqueVisitors", 2);
    expect(stats).toHaveProperty("avgTimeOnPage", 32);
    expect(getPageViewStats).toHaveBeenCalledWith(since);
  });

  it("should return page views time series as date/views pairs", async () => {
    const since = new Date("2026-01-01");
    const series = await getPageViewsTimeSeries(since);
    expect(series).toHaveLength(2);
    expect(series[0]).toHaveProperty("date", "2026-01-15");
    expect(series[0]).toHaveProperty("views", 2);
  });

  it("should return top pages ordered by views desc", async () => {
    const since = new Date("2026-01-01");
    const pages = await getTopPages(since);
    expect(pages).toHaveLength(2);
    expect(pages[0]).toHaveProperty("path", "/");
    expect(pages[0]).toHaveProperty("views", 2);
    expect(pages[0]).toHaveProperty("uniqueVisitors", 2);
    expect(pages[0]).toHaveProperty("avgTimeOnPage", 25);
  });

  it("should return traffic sources ordered by views desc", async () => {
    const since = new Date("2026-01-01");
    const sources = await getTrafficSources(since);
    expect(sources).toHaveLength(2);
    expect(sources[0]).toHaveProperty("source", "Direct");
    expect(sources[0]).toHaveProperty("views", 2);
  });

  it("should return campaign stats for rows with utmCampaign set", async () => {
    const since = new Date("2026-01-01");
    const campaigns = await getCampaignStats(since);
    expect(campaigns).toHaveLength(1);
    expect(campaigns[0]).toHaveProperty("campaign", "spring-launch");
    expect(campaigns[0]).toHaveProperty("source", "linkedin");
    expect(campaigns[0]).toHaveProperty("visits", 1);
  });
});
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
pnpm vitest run server/admin-analytics.test.ts
```

Expected: FAIL — `getPageViewStats is not a function` (or similar — the imports don't exist yet).

- [ ] **Step 3: Add the 5 aggregate functions to `server/db/analytics.ts`**

Append to the end of `server/db/analytics.ts`:

```ts
/**
 * Aggregate KPI stats for a given time window.
 */
export async function getPageViewStats(since: Date) {
  const db = await getDb();
  if (!db) return { totalViews: 0, uniqueVisitors: 0, avgTimeOnPage: 0 };
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte } = await import("drizzle-orm");
    const result = await db
      .select({
        totalViews: sql<number>`count(*)::int`,
        uniqueVisitors: sql<number>`count(distinct "sessionId")::int`,
        avgTimeOnPage: sql<number>`coalesce(avg("timeOnPage")::int, 0)`,
      })
      .from(pageViews)
      .where(gte(pageViews.viewedAt, since));
    return result[0] ?? { totalViews: 0, uniqueVisitors: 0, avgTimeOnPage: 0 };
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get page view stats");
    return { totalViews: 0, uniqueVisitors: 0, avgTimeOnPage: 0 };
  }
}

/**
 * Daily page view counts for a given time window (for time-series chart).
 */
export async function getPageViewsTimeSeries(since: Date) {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte } = await import("drizzle-orm");
    return await db
      .select({
        date: sql<string>`DATE("viewedAt")::text`,
        views: sql<number>`count(*)::int`,
      })
      .from(pageViews)
      .where(gte(pageViews.viewedAt, since))
      .groupBy(sql`DATE("viewedAt")`)
      .orderBy(sql`DATE("viewedAt") ASC`);
  } catch (error) {
    logger.error(
      { err: error },
      "[Database] Failed to get page views time series"
    );
    return [];
  }
}

/**
 * Top pages by view count for a given time window.
 */
export async function getTopPages(since: Date, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte } = await import("drizzle-orm");
    return await db
      .select({
        path: pageViews.path,
        views: sql<number>`count(*)::int`,
        uniqueVisitors: sql<number>`count(distinct "sessionId")::int`,
        avgTimeOnPage: sql<number>`coalesce(avg("timeOnPage")::int, 0)`,
      })
      .from(pageViews)
      .where(gte(pageViews.viewedAt, since))
      .groupBy(pageViews.path)
      .orderBy(sql`count(*) DESC`)
      .limit(limit);
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get top pages");
    return [];
  }
}

/**
 * Traffic sources by view count. Uses utmSource if present, otherwise
 * extracts the referrer domain; falls back to "Direct".
 */
export async function getTrafficSources(since: Date, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte } = await import("drizzle-orm");
    // Use a CTE alias so GROUP BY can reference it by name
    const rows = await db.execute(sql`
      SELECT
        COALESCE(
          NULLIF("utmSource", ''),
          CASE
            WHEN referrer IS NULL OR referrer = '' THEN 'Direct'
            ELSE regexp_replace(referrer, '^https?://([^/?#]+).*', '\1')
          END
        ) AS source,
        count(*)::int AS views
      FROM ${pageViews}
      WHERE "viewedAt" >= ${since}
      GROUP BY source
      ORDER BY views DESC
      LIMIT ${limit}
    `);
    return rows.rows as Array<{ source: string; views: number }>;
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get traffic sources");
    return [];
  }
}

/**
 * Campaign performance (rows where utmCampaign is set).
 */
export async function getCampaignStats(since: Date, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte, and, isNotNull } = await import("drizzle-orm");
    return await db
      .select({
        campaign: pageViews.utmCampaign,
        source: pageViews.utmSource,
        medium: pageViews.utmMedium,
        visits: sql<number>`count(*)::int`,
      })
      .from(pageViews)
      .where(
        and(gte(pageViews.viewedAt, since), isNotNull(pageViews.utmCampaign))
      )
      .groupBy(pageViews.utmCampaign, pageViews.utmSource, pageViews.utmMedium)
      .orderBy(sql`count(*) DESC`)
      .limit(limit);
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get campaign stats");
    return [];
  }
}
```

- [ ] **Step 4: Run tests — expect them to pass now**

```bash
pnpm vitest run server/admin-analytics.test.ts
```

Expected: all tests PASS.

- [ ] **Step 5: Type check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add server/db/analytics.ts server/admin-analytics.test.ts
git commit -m "feat: add server-side aggregate analytics DB functions"
```

---

## Task 6: Add New tRPC Procedures + Remove Old `pageViews`

**Files:**

- Modify: `server/routers/analytics.router.ts`

- [ ] **Step 1: Update `analytics.router.ts`**

Replace the import block and the `analyticsRouter` definition entirely:

```ts
import { publicProcedure, adminProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import axios from "axios";
import { logger } from "../_core/logger";
import {
  getAllPdfDownloads,
  getAllContactSubmissions,
  listExperiments,
  createExperiment,
  toggleExperimentStatus,
  deleteExperiment,
  recordPageView,
  updatePageViewTime,
  recordContactFormSubmission,
  getPageViewStats,
  getPageViewsTimeSeries,
  getTopPages,
  getTrafficSources,
  getCampaignStats,
} from "../db";
import { ENV } from "../_core/env";

const daysInput = z.object({ days: z.number().min(1).max(365).default(30) });

function sinceDate(days: number): Date {
  return new Date(Date.now() - days * 86_400_000);
}

export const analyticsRouter = router({
  /** Get all PDF downloads for admin analytics */
  pdfDownloads: adminProcedure.query(async () => {
    return await getAllPdfDownloads();
  }),

  /** Get all contact form submissions for admin analytics */
  contactSubmissions: adminProcedure.query(async () => {
    return await getAllContactSubmissions();
  }),

  /** List all experiments with variants and stats */
  listExperiments: adminProcedure.query(async () => {
    return await listExperiments();
  }),

  /** KPI stats: total views, unique visitors, avg time on page */
  pageViewStats: adminProcedure.input(daysInput).query(async ({ input }) => {
    return await getPageViewStats(sinceDate(input.days));
  }),

  /** Daily page view counts for the time-series chart */
  pageViewsTimeSeries: adminProcedure
    .input(daysInput)
    .query(async ({ input }) => {
      return await getPageViewsTimeSeries(sinceDate(input.days));
    }),

  /** Top pages by view count */
  topPages: adminProcedure.input(daysInput).query(async ({ input }) => {
    return await getTopPages(sinceDate(input.days));
  }),

  /** Traffic sources breakdown */
  trafficSources: adminProcedure.input(daysInput).query(async ({ input }) => {
    return await getTrafficSources(sinceDate(input.days));
  }),

  /** Campaign performance (UTM-tagged visits only) */
  campaigns: adminProcedure.input(daysInput).query(async ({ input }) => {
    return await getCampaignStats(sinceDate(input.days));
  }),

  /** Create a new A/B experiment */
  createExperiment: adminProcedure
    .input(
      z.object({
        name: z.string().min(1).max(255),
        page: z.string().min(1).max(500),
        variantAName: z.string().min(1).max(255),
        variantBName: z.string().min(1).max(255),
      })
    )
    .mutation(async ({ input }) => {
      return await createExperiment(input);
    }),

  /** Toggle experiment status */
  toggleExperiment: adminProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["draft", "running", "paused", "completed"]),
      })
    )
    .mutation(async ({ input }) => {
      return await toggleExperimentStatus(input.id, input.status);
    }),

  /** Delete an experiment */
  deleteExperiment: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return await deleteExperiment(input.id);
    }),

  trackPageView: publicProcedure
    .input(
      z.object({
        sessionId: z.string().max(128),
        path: z.string().max(2048),
        referrer: z.string().max(2048).optional(),
        userAgent: z.string().max(512).optional(),
        experimentId: z.number().int().positive().optional(),
        variantId: z.number().int().positive().optional(),
        utmSource: z.string().max(255).optional(),
        utmMedium: z.string().max(255).optional(),
        utmCampaign: z.string().max(255).optional(),
        utmContent: z.string().max(255).optional(),
        utmTerm: z.string().max(255).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const result = await recordPageView({
        sessionId: input.sessionId,
        userId: ctx.user?.email ?? undefined,
        path: input.path,
        referrer: input.referrer,
        userAgent: input.userAgent,
        experimentId: input.experimentId,
        variantId: input.variantId,
        utmSource: input.utmSource,
        utmMedium: input.utmMedium,
        utmCampaign: input.utmCampaign,
        utmContent: input.utmContent,
        utmTerm: input.utmTerm,
      });

      return {
        success: true,
        pageViewId: result?.id || 0,
      };
    }),

  updateTimeOnPage: publicProcedure
    .input(
      z.object({
        pageViewId: z.number().int().positive(),
        timeOnPage: z.number().min(0).max(86400),
      })
    )
    .mutation(async ({ input }) => {
      await updatePageViewTime(input.pageViewId, input.timeOnPage);
      return { success: true };
    }),

  submitContactForm: publicProcedure
    .input(
      z.object({
        sessionId: z.string().optional(),
        name: z.string().min(1, "Name is required").max(255),
        email: z.string().email("Please enter a valid email").max(320),
        message: z.string().min(1, "Message is required").max(5000),
        topic: z
          .enum([
            "demo_request",
            "pricing_question",
            "contractor_construction",
            "partnership",
            "support",
            "feedback",
            "other",
          ])
          .default("other"),
        company: z.string().max(255).optional(),
        phone: z.string().max(50).optional(),
        captchaToken: z.string().min(1, "CAPTCHA verification is required"),
        experimentId: z.number().optional(),
        variantId: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const verifyResponse = await axios.post(
          "https://api.hcaptcha.com/siteverify",
          new URLSearchParams({
            secret: ENV.hcaptchaSecret,
            response: input.captchaToken,
          }),
          {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
          }
        );
        if (!verifyResponse.data.success) {
          logger.error(
            { errorCodes: verifyResponse.data["error-codes"] },
            "[hCaptcha] Verification failed"
          );
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "CAPTCHA verification failed. Please try again.",
          });
        }
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to verify CAPTCHA.",
        });
      }

      const result = await recordContactFormSubmission({
        sessionId: input.sessionId,
        name: input.name,
        email: input.email,
        message: input.message,
        topic: input.topic,
        company: input.company,
        phone: input.phone,
        experimentId: input.experimentId,
        variantId: input.variantId,
      });

      const submissionId = result?.id;
      if (submissionId) {
        const { runContactAutomations } = await import("../contactAutomation");
        runContactAutomations({
          id: submissionId,
          name: input.name,
          email: input.email,
          message: input.message,
          topic: input.topic,
          company: input.company,
          phone: input.phone,
        }).catch(err =>
          logger.error({ err }, "[Automation] Background automation error")
        );
      }

      return { success: true };
    }),
});
```

- [ ] **Step 2: Type check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 3: Run all tests**

```bash
pnpm test
```

Expected: all PASS.

- [ ] **Step 4: Commit**

```bash
git add server/routers/analytics.router.ts
git commit -m "feat: add aggregate tRPC analytics procedures, remove unbounded pageViews query"
```

---

## Task 7: Rewrite AdminOverview.tsx

**Files:**

- Rewrite: `client/src/pages/admin/AdminOverview.tsx`

- [ ] **Step 1: Replace the entire file**

```tsx
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { FileDown, Mail, Eye, Users, Clock, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { BRAND } from "@/lib/constants";

type Days = 7 | 30 | 90;

const pvChartConfig: ChartConfig = {
  views: { label: "Page Views", color: BRAND.gold },
};

function formatAvgTime(seconds: number | null | undefined): string {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function AdminOverview() {
  useEffect(() => {
    document.title = "Admin Dashboard - Horizon Analytics";
  }, []);

  const [days, setDays] = useState<Days>(30);

  const { data: stats, isLoading: statsLoading } =
    trpc.analytics.pageViewStats.useQuery({ days });
  const { data: timeSeries, isLoading: tsLoading } =
    trpc.analytics.pageViewsTimeSeries.useQuery({ days });
  const { data: topPages, isLoading: tpLoading } =
    trpc.analytics.topPages.useQuery({ days });
  const { data: sources, isLoading: srcLoading } =
    trpc.analytics.trafficSources.useQuery({ days });
  const { data: campaigns, isLoading: campLoading } =
    trpc.analytics.campaigns.useQuery({ days });
  const { data: pdfDownloads, isLoading: pdLoading } =
    trpc.analytics.pdfDownloads.useQuery();
  const { data: contactSubmissions, isLoading: csLoading } =
    trpc.analytics.contactSubmissions.useQuery();

  const isLoading =
    statsLoading ||
    tsLoading ||
    tpLoading ||
    srcLoading ||
    campLoading ||
    pdLoading ||
    csLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Date window for filtering existing queries client-side
  const since = new Date(Date.now() - days * 86_400_000);

  const pdData = pdfDownloads ?? [];
  const csData = contactSubmissions ?? [];
  const pdInWindow = pdData.filter(
    pd => new Date(pd.downloadedAt) >= since
  ).length;
  const leadsInWindow = csData.filter(
    cs => new Date(cs.submittedAt) >= since
  ).length;

  const statsData = stats ?? {
    totalViews: 0,
    uniqueVisitors: 0,
    avgTimeOnPage: 0,
  };
  const tsData = timeSeries ?? [];
  const topPagesData = topPages ?? [];
  const sourcesData = sources ?? [];
  const campaignsData = campaigns ?? [];

  // Fill time series to include all days in range (0 for missing days)
  const allDates = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    return d.toISOString().split("T")[0]; // 'YYYY-MM-DD'
  });
  const tsByDate = Object.fromEntries(tsData.map(row => [row.date, row.views]));
  const pvChartData = allDates.map(dateStr => ({
    date: new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    views: tsByDate[dateStr] ?? 0,
  }));

  const hasData = statsData.totalViews > 0;
  const hasCampaigns = campaignsData.length > 0;

  const kpiCards = [
    {
      label: "Page Views",
      value: statsData.totalViews.toLocaleString(),
      icon: Eye,
    },
    {
      label: "Unique Visitors",
      value: statsData.uniqueVisitors.toLocaleString(),
      icon: Users,
    },
    {
      label: "Avg Time on Page",
      value: formatAvgTime(statsData.avgTimeOnPage),
      icon: Clock,
    },
    {
      label: "Leads",
      value: leadsInWindow.toLocaleString(),
      icon: Mail,
    },
    {
      label: "PDF Downloads",
      value: pdInWindow.toLocaleString(),
      icon: FileDown,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard Overview</h1>
          <p className="text-muted-foreground">
            Analytics and insights for Horizon marketing website
          </p>
        </div>
        {/* Date range toggle */}
        <div className="flex gap-2">
          {([7, 30, 90] as Days[]).map(d => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                days === d
                  ? "bg-foreground text-background"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
        {kpiCards.map(card => (
          <Card key={card.label} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <card.icon className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <h3 className="text-2xl font-bold mb-1">{card.value}</h3>
            <p className="text-sm text-muted-foreground">{card.label}</p>
          </Card>
        ))}
      </div>

      {!hasData ? (
        <Card className="p-8 text-center">
          <Eye className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <h2 className="text-lg font-semibold mb-1">No data yet</h2>
          <p className="text-sm text-muted-foreground">
            Analytics will appear here once visitors start using the site.
          </p>
        </Card>
      ) : (
        <>
          {/* Page Views Chart + Traffic Sources */}
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-2">
              <h2 className="text-lg font-semibold mb-4">
                Page Views (Last {days} Days)
              </h2>
              <ChartContainer config={pvChartConfig} className="h-48">
                <AreaChart data={pvChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    interval={Math.floor(days / 7) - 1}
                  />
                  <YAxis tick={{ fontSize: 11 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="views"
                    stroke={BRAND.gold}
                    fill={`${BRAND.gold}30`}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ChartContainer>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Traffic Sources</h2>
              {sourcesData.length === 0 ? (
                <p className="text-sm text-muted-foreground">No data</p>
              ) : (
                <div className="space-y-2">
                  {sourcesData.map(row => {
                    const total = sourcesData.reduce(
                      (sum, r) => sum + r.views,
                      0
                    );
                    const pct = total
                      ? Math.round((row.views / total) * 100)
                      : 0;
                    return (
                      <div
                        key={row.source}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="truncate max-w-[140px] text-muted-foreground">
                          {row.source}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-medium">
                            {row.views.toLocaleString()}
                          </span>
                          <span className="text-xs text-muted-foreground w-8 text-right">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          {/* Top Pages */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Top Pages</h2>
            {topPagesData.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 font-medium">Page</th>
                      <th className="pb-2 font-medium text-right">Views</th>
                      <th className="pb-2 font-medium text-right">
                        Unique Visitors
                      </th>
                      <th className="pb-2 font-medium text-right">Avg Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topPagesData.map(page => (
                      <tr key={page.path} className="border-b last:border-0">
                        <td className="py-2 font-mono text-xs truncate max-w-[240px]">
                          {page.path}
                        </td>
                        <td className="py-2 text-right">
                          {page.views.toLocaleString()}
                        </td>
                        <td className="py-2 text-right">
                          {page.uniqueVisitors.toLocaleString()}
                        </td>
                        <td className="py-2 text-right text-muted-foreground">
                          {formatAvgTime(page.avgTimeOnPage)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Campaign Performance — only shown when UTM data exists */}
          {hasCampaigns && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">
                Campaign Performance
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 font-medium">Campaign</th>
                      <th className="pb-2 font-medium">Source</th>
                      <th className="pb-2 font-medium">Medium</th>
                      <th className="pb-2 font-medium text-right">Visits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaignsData.map((row, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="py-2 font-medium">
                          {row.campaign ?? "—"}
                        </td>
                        <td className="py-2 text-muted-foreground">
                          {row.source ?? "—"}
                        </td>
                        <td className="py-2 text-muted-foreground">
                          {row.medium ?? "—"}
                        </td>
                        <td className="py-2 text-right">
                          {row.visits.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Type check**

```bash
pnpm check
```

Expected: no errors.

- [ ] **Step 3: Run all tests**

```bash
pnpm test
```

Expected: all PASS.

- [ ] **Step 4: Start dev server and verify dashboard renders**

```bash
pnpm dev
```

Navigate to `http://localhost:3000/admin`. Verify:

- 5 KPI cards render (Page Views, Unique Visitors, Avg Time on Page, Leads, PDF Downloads)
- Date range toggle (7d / 30d / 90d) is visible and clickable
- Charts and tables render (may show "No data yet" if DB is empty — that's correct)
- No console errors

- [ ] **Step 5: Commit**

```bash
git add client/src/pages/admin/AdminOverview.tsx
git commit -m "feat: rewrite admin dashboard with KPIs, top pages, traffic sources, campaigns"
```

---

## Verification Checklist

After all tasks complete:

- [ ] Navigate to `/` — check Network tab for POST to `/api/trpc/analytics.trackPageView`
- [ ] Navigate to `/pricing` — confirm a second trackPageView fires
- [ ] Visit `/?utm_source=test&utm_campaign=demo` — confirm UTM params appear in the DB row
- [ ] Open `/admin` — KPI cards show live counts (won't be 0 if you've browsed above)
- [ ] Toggle 7d / 30d / 90d — all sections update
- [ ] Top Pages table shows the pages you visited
- [ ] Traffic Sources shows "Direct" for local browsing
- [ ] Campaign table shows `test / demo` row from UTM test above
- [ ] Run `pnpm check` — no TypeScript errors
- [ ] Run `pnpm test` — all tests pass
