# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Local Config

`.claude/settings.local.json` — project-local Claude Code settings (gitignored). Includes permitted bash commands and `additionalDirectories: ["/Users/gentlecoma/Documents/Skills"]` so the Skills folder is always in scope.

## Project Overview

Marketing website for Startup Anthology and its product **Horizon** (financial forecasting platform). Live at startupanthology.com. Full-stack React + Express app with admin dashboard (blog CMS + changelog manager).

## Commands

| Command        | Purpose                                           |
| -------------- | ------------------------------------------------- |
| `pnpm dev`     | Dev server with HMR (port 3000)                   |
| `pnpm build`   | Production build (Vite frontend + esbuild server) |
| `pnpm start`   | Run production server                             |
| `pnpm check`   | TypeScript type checking (`tsc --noEmit`)         |
| `pnpm format`  | Prettier formatting                               |
| `pnpm test`    | Run all Vitest tests                              |
| `pnpm db:push` | Generate and run Drizzle migrations               |

Tests live in `server/**/*.test.ts`. Run a single test file with `pnpm vitest run server/rss.test.ts`.

## Architecture

**Stack**: React 19 + TypeScript + Vite 7 (frontend), Express 4 + tRPC 11 (backend), Neon PostgreSQL + Drizzle ORM (database), email/password auth with bcrypt + JWT sessions.

**Hosting**: Render (Node.js web service). Config in `render.yaml`.

### Directory Layout

- `client/src/` — React frontend (pages, components, hooks, contexts)
- `server/` — Express backend, tRPC routers, database operations, tests
- `shared/` — Types and constants shared between client and server
- `drizzle/` — Database schema (`schema.ts`) and SQL migrations

### Path Aliases

- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets/*` → `attached_assets/*` (vitest only)

### API Layer (tRPC)

All API calls use tRPC 11 with SuperJSON serialization. Three procedure levels:

- `publicProcedure` — unauthenticated
- `protectedProcedure` — requires login (cookie-based session)
- `adminProcedure` — requires admin role

Client connects via `@trpc/react-query` hooks. tRPC router is defined in `server/routers.ts`, procedure setup in `server/_core/trpc.ts`.

### Routing

Client-side routing uses **Wouter** (not React Router). Routes defined in `client/src/App.tsx`. Admin pages at `/admin/*` are lazy-loaded and gated by `MfaGate` component.

### Styling

Tailwind CSS 4 with shadcn/ui components (in `client/src/components/ui/`). Brand colors use oklch color space, defined as CSS variables in `client/src/index.css`. Brand constants (colors, images, business types) in `client/src/lib/constants.ts`.

### Auth Flow

Email/password → bcrypt hash → JWT session cookie (`app_session_id`) → tRPC context verifies JWT and looks up user. Admin routes require TOTP-based MFA. Auth module in `server/_core/auth.ts`, Express routes in `server/_core/oauth.ts`. Client-side login via `LoginDialog.tsx` component. The `ADMIN_EMAIL` env var bootstraps the first admin user on registration.

### Database

Neon PostgreSQL via `@neondatabase/serverless` driver. Schema in `drizzle/schema.ts`. Key tables: users, blogPosts, contactFormSubmissions, pdfDownloads, pageViews (UTM fields: utmSource/Medium/Campaign/Content/Term), experiments/variants/assignments (A/B testing), siteContent (CMS), newsletterSubscribers, changelogEntries. DB operations split across `server/db/` modules (analytics.ts, auth.ts, blog.ts, experiments.ts, tokens.ts). Boolean fields use native `boolean` type (not int 0/1).

All DB functions in `server/db/` must wrap queries in try/catch and throw a sanitized error — never let raw Neon/Postgres error messages propagate to the client (they expose full SQL and query params). tRPC has no global errorFormatter, so unhandled errors leak verbatim.

### Admin Dashboard

Routes: `/admin`, `/admin/mfa`, `/admin/blog`, `/admin/changelog`, `/admin/contacts`, `/admin/content`, `/admin/experiments`.

- `/admin` — analytics dashboard with 7d/30d/90d date-range toggle; 5 KPI cards (page views, unique visitors, avg time, leads, PDF downloads); area chart; traffic sources; top pages; UTM campaign performance table
- `/admin/experiments` — A/B testing CRUD: create experiments, view variant visitor/conversion stats, toggle status (draft/running/paused/completed), delete

Page view tracking: `usePageTracking()` hook (in `client/src/hooks/usePageTracking.ts`) fires on every route change via `trpc.analytics.trackPageView`. UTM params captured from `window.location.search`. Time-on-page sent on route change via tRPC and on tab close via `sendBeacon` → `POST /api/analytics/time-on-page`.

### Testing

Vitest with Node environment. Tests are server-side only (`server/**/*.test.ts`). Tests mock tRPC context and database layer. Run `pnpm check` before committing to catch type errors.

### Environment Variables

| Variable                 | Purpose                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `DATABASE_URL`           | Neon PostgreSQL connection string                                                    |
| `JWT_SECRET`             | Secret for signing JWT session tokens                                                |
| `NODE_ENV`               | `production` or `development`                                                        |
| `HCAPTCHA_SECRET_KEY`    | hCaptcha server-side secret                                                          |
| `VITE_HCAPTCHA_SITE_KEY` | hCaptcha client-side site key (build time)                                           |
| `ADMIN_EMAIL`            | Email address that gets auto-promoted to admin on registration                       |
| `LOG_LEVEL`              | Pino log level: `trace`, `debug`, `info`, `warn`, `error`, `fatal` (default: `info`) |
