# Remove PWA from startupanthology.com

## Context

The marketing site (startupanthology.com) is installable as a Progressive Web App via Chrome and mobile browsers. Since the Horizon app is a separate product, having the marketing site installable creates user confusion — people think they're installing Horizon when they're just getting a cached version of the marketing site. The PWA should be fully removed.

## Changes

### 1. Remove vite-plugin-pwa

- **`vite.config.ts`**: Delete the `VitePWA` import (line 2) and the entire plugin call (lines 12-81)
- **`package.json`**: Remove `"vite-plugin-pwa"` from devDependencies (line 125)
- Run `pnpm install` to update `pnpm-lock.yaml`

### 2. Delete PWA install prompt component

- **Delete** `client/src/components/PWAInstallPrompt.tsx` (entire file)
- **`client/src/App.tsx`**: Remove import (line 9) and `<PWAInstallPrompt />` usage (line 210)

### 3. Delete PWA icon assets

- `client/public/pwa-icon-192.png`
- `client/public/pwa-icon-512.png`
- `client/public/pwa-icon-maskable-512.png`

### 4. Clean up index.html

**`client/index.html`** — remove these PWA-specific meta tags:

- Line 6: `<meta name="apple-mobile-web-app-capable" content="yes" />`
- Line 7: `<meta name="apple-mobile-web-app-status-bar-style" content="default" />`
- Line 8: `<meta name="apple-mobile-web-app-title" content="Startup Anthology" />`

**Keep** (standard mobile browser features, not PWA-specific):

- `<meta name="theme-color" content="#bb935b" />` (line 5)
- `<link rel="apple-touch-icon" ...>` (line 54)

### 5. Add service worker cleanup script

Add an inline `<script>` in `client/index.html` (before `</head>`) that:

1. Checks for `navigator.serviceWorker`
2. Calls `navigator.serviceWorker.getRegistrations()` and unregisters all
3. Calls `caches.keys()` and deletes all caches

This ensures existing users who installed the PWA get cleaned up on their next visit. The script can be removed after a few weeks once traffic has cycled through.

```html
<script>
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (registrations) {
      registrations.forEach(function (registration) {
        registration.unregister();
      });
    });
    caches.keys().then(function (names) {
      names.forEach(function (name) {
        caches.delete(name);
      });
    });
  }
</script>
```

### 6. No changes needed

- **`dist/` directory**: Regenerated on next build; no manual cleanup needed
- **`docs/internal/todo.md`**: Historical record, leave as-is
- **`scripts/seed-changelog.mjs`**: Historical changelog entry, leave as-is
- **Server code**: No PWA-specific routes or middleware exist

## Verification

1. `pnpm check` — TypeScript passes (no broken imports)
2. `pnpm build` — Build succeeds
3. Inspect `dist/public/` — confirm no `sw.js`, `registerSW.js`, or `manifest.webmanifest`
4. `pnpm dev` — site loads normally, no console errors
5. Chrome DevTools > Application tab — no service worker registered, no manifest detected, no "Install" option in browser
