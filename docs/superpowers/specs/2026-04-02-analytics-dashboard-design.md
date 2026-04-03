# Analytics Dashboard Overhaul — Design Spec

**Date:** 2026-04-02
**Status:** Approved

## Problem

The admin dashboard shows 0 page views despite the tracking infrastructure being fully built. `usePageTracking()` is implemented but never called — it is dead code. Additionally, the current pipeline has a broken `sendBeacon` endpoint, an unbounded `SELECT *` query that won't scale, and no UTM campaign tracking. The admin has no way to know who is visiting the site, which content is getting traction, or which campaigns are driving traffic.

## Goals

- Fix the broken tracking pipeline so page views are recorded
- Capture UTM parameters to attribute traffic to marketing campaigns
- Replace the unbounded page view query with server-side aggregation
- Overhaul the admin overview dashboard to show: KPIs, time series, top pages, traffic sources, and campaign performance — all filterable by date range

## Out of Scope

- IP-based geolocation
- User-level identity for anonymous visitors (sessions only)
- Real-time/live view counts
- A/B test integration with page view data (tracked separately)

---

## Architecture

### 1. Tracking Pipeline Fix

**File:** `client/src/App.tsx`

Call `usePageTracking()` inside the `Router` component alongside the existing `<ScrollToTop />` render. `Router` already runs on every route change, making it the correct mount point.

```tsx
function Router() {
  usePageTracking(); // add this line
  return (
    <ScrollToTop />
    <Switch>...</Switch>
  );
}
```

**File:** `server/_core/index.ts`

Add a dedicated Express POST route for the `sendBeacon` endpoint that `usePageTracking.ts` currently calls on page unload. The existing hook sends to `/api/analytics/time-on-page` but no Express handler exists, causing a silent 404.

```ts
app.post("/api/analytics/time-on-page", async (req, res) => {
  const { pageViewId, timeOnPage } = req.body;
  await updatePageViewTime(pageViewId, timeOnPage);
  res.sendStatus(204);
});
```

This must be registered before the tRPC middleware.

---

### 2. UTM Schema + Hook Update

**File:** `drizzle/schema.ts`

Add 5 nullable varchar(255) columns to the `page_views` table:

| Column        | Purpose                                              |
| ------------- | ---------------------------------------------------- |
| `utmSource`   | `utm_source` query param (e.g. `google`, `linkedin`) |
| `utmMedium`   | `utm_medium` query param (e.g. `cpc`, `email`)       |
| `utmCampaign` | `utm_campaign` query param (e.g. `spring-launch`)    |
| `utmContent`  | `utm_content` query param                            |
| `utmTerm`     | `utm_term` query param                               |

Generate migration `0009_*` via `pnpm drizzle-kit generate`.

**File:** `client/src/hooks/usePageTracking.ts`

Extract UTM params from `window.location.search` using `URLSearchParams` on each page view event. Pass them into the existing `trackPageView.mutate()` call.

**File:** `server/routers/analytics.router.ts`

Extend the `trackPageView` input schema (Zod) to accept the 5 UTM fields (all optional strings). Pass through to `recordPageView()`.

**File:** `server/db/analytics.ts`

Extend `recordPageView()` to accept and insert the UTM fields.

---

### 3. Server-Side Aggregation

Replace the unbounded `getAllPageViews()` call with targeted aggregate queries. All new functions accept a `since: Date` parameter.

**New DB functions in `server/db/analytics.ts`:**

| Function                               | Query                                                                    | Returns                                                 |
| -------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------- |
| `getPageViewStats(since)`              | total count, distinct sessionId count, avg timeOnPage                    | `{ totalViews, uniqueVisitors, avgTimeOnPage }`         |
| `getPageViewsTimeSeries(since)`        | GROUP BY date(viewedAt), count(\*)                                       | `Array<{ date, views }>`                                |
| `getTopPages(since, limit = 10)`       | GROUP BY path, count(\*), count(distinct sessionId), avg(timeOnPage)     | `Array<{ path, views, uniqueVisitors, avgTimeOnPage }>` |
| `getTrafficSources(since, limit = 10)` | GROUP BY utmSource (fallback to parsed referrer domain), count(\*)       | `Array<{ source, views }>`                              |
| `getCampaignStats(since, limit = 10)`  | GROUP BY utmCampaign, utmSource, utmMedium where utmCampaign IS NOT NULL | `Array<{ campaign, source, medium, visits }>`           |

**New tRPC procedures in `server/routers/analytics.router.ts`:**

All are `adminProcedure` queries. All accept `{ days: z.number().default(30) }` as input. The server computes `since = new Date(Date.now() - days * 86400000)` and passes it to the DB function.

Procedures: `analytics.pageViewStats`, `analytics.pageViewsTimeSeries`, `analytics.topPages`, `analytics.trafficSources`, `analytics.campaigns`.

The existing `analytics.pageViews` procedure (unbounded SELECT \*) is removed from the router and from `AdminOverview.tsx`.

---

### 4. Admin Dashboard — AdminOverview.tsx

**File:** `client/src/pages/admin/AdminOverview.tsx`

**Date range state:**

```ts
const [days, setDays] = useState(30); // 7 | 30 | 90
```

All 5 new queries receive `{ days }` as input. Changing the toggle re-fetches all queries simultaneously.

**KPI row (5 cards):**

- Page Views (from `pageViewStats.totalViews`)
- Unique Visitors (from `pageViewStats.uniqueVisitors`)
- Avg Time on Page (from `pageViewStats.avgTimeOnPage`, formatted as `m:ss`)
- Leads (from existing `analytics.contactSubmissions` query, filtered to `since`)
- PDF Downloads (from existing `analytics.pdfDownloads` query, filtered to `since`)

**Charts and tables (below KPI row):**

| Section              | Type                                           | Data source                         |
| -------------------- | ---------------------------------------------- | ----------------------------------- |
| Page Views Over Time | Area chart (Recharts)                          | `pageViewsTimeSeries`               |
| Traffic Sources      | Table (source, views, %)                       | `trafficSources`                    |
| Top Pages            | Table (path, views, unique visitors, avg time) | `topPages`                          |
| Campaign Performance | Table (campaign, source, medium, visits)       | `campaigns` — hidden if no UTM data |

The existing "Contact Forms by Topic" bar chart and "Recent Activity" feed are removed to keep the dashboard focused on traffic analytics. Contact submissions already have a dedicated admin page (`/admin/contacts`).

---

## Data Flow

```
User navigates → usePageTracking() fires → trpc.analytics.trackPageView.mutate()
                                         → POST /api/trpc (with UTM params)
                                         → server: recordPageView() inserts row
                                         → page_views table ✓

User closes tab → sendBeacon("/api/analytics/time-on-page")
               → POST /api/analytics/time-on-page
               → server: updatePageViewTime() updates timeOnPage ✓

Admin views dashboard → trpc.analytics.pageViewStats + topPages + trafficSources + campaigns + pageViewsTimeSeries
                     → server: aggregate SQL queries with `since` filter
                     → AdminOverview renders KPIs, charts, tables ✓
```

---

## Database Migration

Migration `0009_*` adds 5 columns to `page_views`:

- `utmSource varchar(255)`
- `utmMedium varchar(255)`
- `utmCampaign varchar(255)`
- `utmContent varchar(255)`
- `utmTerm varchar(255)`

All nullable. No existing rows are affected. Runs automatically on next deploy via `prestart`.

---

## Testing

1. **Verify tracking fires**: Run `pnpm dev`, open the site in a browser, navigate between pages. Check the Network tab for POST requests to `/api/trpc` containing `trackPageView`. Confirm rows appear in the `page_views` table.
2. **Verify UTM capture**: Navigate to `/?utm_source=test&utm_campaign=demo`. Confirm the inserted row has `utmSource = 'test'` and `utmCampaign = 'demo'`.
3. **Verify sendBeacon**: Open the site, navigate around, then close the tab. Check the server logs for the POST to `/api/analytics/time-on-page` and confirm `timeOnPage` is updated in DB.
4. **Verify dashboard**: Open `/admin`. Confirm KPI cards show real numbers. Toggle 7d / 30d / 90d and confirm all sections update. Confirm Top Pages and Traffic Sources tables populate.
5. **Type check**: `pnpm check` must pass with no errors.
