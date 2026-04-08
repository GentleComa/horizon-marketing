### TODO Plan: React App SEO Step 2 (Prerendered HTML)

React app SEO TODO plan for tomorrow: add prerendered HTML for key routes so crawlers get page content and metadata without waiting on JS.

### Summary

- Build a prerender pipeline that outputs static HTML files into `dist/public`.
- Keep the app as React SPA with hydration.
- Prerender core marketing pages plus recent blog posts.
- Integrate into deploy/build flow behind a dedicated command.

### Implementation TODOs

- [ ] Add prerender route config
  - Create a small config module with:
    - static routes: `/`, `/pricing`, `/features`, `/blog`, `/about`, `/contact`, `/resources`, `/guides`
    - blog prerender limit default: `20`
- [ ] Add prerender script (`scripts/prerender.ts`)
  - Start built app locally on a fixed port (`4173`) in production mode.
  - Use Playwright Chromium.
  - Load `/blog`, wait for links, collect `/blog/:slug` routes up to limit.
  - Build final route set: static + discovered blog routes.
  - For each route:
    - open URL
    - wait for network idle and `document.title`
    - save full HTML to `dist/public/<route>/index.html`
  - Keep existing assets untouched.
- [ ] Add build commands
  - `prerender`: runs the new script
  - `build:seo`: `pnpm build && pnpm prerender`
- [ ] Add deploy guidance
  - Use `build:seo` for production builds.
  - Keep current `build` for fast local dev when prerender is not needed.
- [ ] Add crawler safety checks in script logs
  - Print route count, failed routes, and output paths.
  - Exit non-zero if static routes fail.
  - Allow blog route failures as warnings, not hard-fail.

### Public Interfaces / Commands

- New npm scripts:
  - `pnpm prerender`
  - `pnpm build:seo`
- New config knobs (env or constants):
  - `PRERENDER_PORT` default `4173`
  - `PRERENDER_BLOG_LIMIT` default `20`

### Test Plan

- [ ] Run `pnpm build:seo` locally.
- [ ] Confirm generated files exist, for example:
  - `dist/public/blog/index.html`
  - `dist/public/blog/<slug>/index.html`
- [ ] Open generated HTML files directly and confirm:
  - route-specific `<title>`
  - route-specific meta description/canonical
  - visible article/body content
- [ ] Run `pnpm check`.
- [ ] Validate one prerendered blog URL in Google Search Console URL Inspection after deploy.

### Assumptions

- Production build environment can run headless Chromium.
- Blog list endpoint/data is available at prerender time.
- Route-level SEO tags already exist in app code for routes being prerendered.
