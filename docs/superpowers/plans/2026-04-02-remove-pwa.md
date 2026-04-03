# Remove PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove all Progressive Web App (installability) features from startupanthology.com so it can no longer be installed as a Chrome/mobile app.

**Architecture:** Strip the `vite-plugin-pwa` Vite plugin (which generates the service worker, manifest, and SW registration injection), delete the PWA install prompt React component, remove PWA icon assets, clean up PWA-specific HTML meta tags, and add a one-time inline script to unregister existing service workers for users who already installed the PWA.

**Tech Stack:** Vite 7, React 19, TypeScript, pnpm

---

## File Map

| File                                         | Action                                                         |
| -------------------------------------------- | -------------------------------------------------------------- |
| `vite.config.ts`                             | Remove `VitePWA` import and plugin call                        |
| `package.json`                               | Remove `vite-plugin-pwa` from devDependencies                  |
| `client/src/components/PWAInstallPrompt.tsx` | Delete                                                         |
| `client/src/App.tsx`                         | Remove import (line 9) and `<PWAInstallPrompt />` (line 210)   |
| `client/public/pwa-icon-192.png`             | Delete                                                         |
| `client/public/pwa-icon-512.png`             | Delete                                                         |
| `client/public/pwa-icon-maskable-512.png`    | Delete                                                         |
| `client/index.html`                          | Remove 3 apple-mobile-web-app meta tags; add SW cleanup script |

---

### Task 1: Remove vite-plugin-pwa from Vite config

**Files:**

- Modify: `vite.config.ts`

- [ ] **Step 1: Remove VitePWA import and plugin call**

Replace the entire top of `vite.config.ts` so it reads:

```ts
import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

const plugins = [react(), tailwindcss(), jsxLocPlugin()];

export default defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    host: true,
    allowedHosts: ["localhost", "127.0.0.1"],
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
```

- [ ] **Step 2: Remove vite-plugin-pwa from package.json devDependencies**

In `package.json`, delete this line from `devDependencies`:

```json
"vite-plugin-pwa": "^1.2.0",
```

- [ ] **Step 3: Update lockfile**

Run:

```bash
pnpm install
```

Expected: lockfile updates, no errors. The `vite-plugin-pwa` and its workbox transitive dependencies are removed.

- [ ] **Step 4: Verify TypeScript passes**

Run:

```bash
pnpm check
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add vite.config.ts package.json pnpm-lock.yaml
git commit -m "chore: remove vite-plugin-pwa"
```

---

### Task 2: Remove PWAInstallPrompt component

**Files:**

- Delete: `client/src/components/PWAInstallPrompt.tsx`
- Modify: `client/src/App.tsx`

- [ ] **Step 1: Delete the component file**

```bash
rm client/src/components/PWAInstallPrompt.tsx
```

- [ ] **Step 2: Remove import and usage from App.tsx**

In `client/src/App.tsx`, make these two changes:

Remove line 9 (the import):

```ts
import PWAInstallPrompt from "./components/PWAInstallPrompt";
```

Remove line 210 (inside the `App` function's JSX):

```tsx
<PWAInstallPrompt />
```

After both removals, the `App` function should look like:

```tsx
function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
```

- [ ] **Step 3: Verify TypeScript passes**

Run:

```bash
pnpm check
```

Expected: No errors. No missing import references.

- [ ] **Step 4: Commit**

```bash
git add client/src/App.tsx
git rm client/src/components/PWAInstallPrompt.tsx
git commit -m "chore: remove PWAInstallPrompt component"
```

---

### Task 3: Delete PWA icon assets

**Files:**

- Delete: `client/public/pwa-icon-192.png`
- Delete: `client/public/pwa-icon-512.png`
- Delete: `client/public/pwa-icon-maskable-512.png`

- [ ] **Step 1: Delete the three icon files**

```bash
rm client/public/pwa-icon-192.png client/public/pwa-icon-512.png client/public/pwa-icon-maskable-512.png
```

- [ ] **Step 2: Commit**

```bash
git rm client/public/pwa-icon-192.png client/public/pwa-icon-512.png client/public/pwa-icon-maskable-512.png
git commit -m "chore: delete PWA icon assets"
```

---

### Task 4: Update index.html — remove PWA meta tags and add SW cleanup

**Files:**

- Modify: `client/index.html`

- [ ] **Step 1: Remove the three apple-mobile-web-app meta tags**

In `client/index.html`, remove lines 6-8:

```html
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="Startup Anthology" />
```

Leave line 5 (`theme-color`) and line 54 (`apple-touch-icon`) intact.

- [ ] **Step 2: Add service worker cleanup script**

Add the following inline script inside `<head>`, immediately after line 4 (`<meta charset="UTF-8" />`):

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

> **Note for future cleanup:** This script is temporary. Once enough time has passed for existing PWA users to have visited (a few weeks), remove it.

After both changes, the top of `<head>` should look like:

```html
<head>
  <meta charset="UTF-8" />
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
  <meta name="theme-color" content="#bb935b" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
```

- [ ] **Step 3: Commit**

```bash
git add client/index.html
git commit -m "chore: remove PWA meta tags, add SW unregister cleanup script"
```

---

### Task 5: Verify the build

- [ ] **Step 1: Run a production build**

```bash
pnpm build
```

Expected: Build succeeds with no errors or warnings about missing PWA assets.

- [ ] **Step 2: Confirm no PWA artifacts in dist**

```bash
ls dist/public/sw.js dist/public/registerSW.js dist/public/manifest.webmanifest 2>&1
```

Expected output: errors like `No such file or directory` for all three — confirming they were not generated.

- [ ] **Step 3: Confirm TypeScript still clean**

```bash
pnpm check
```

Expected: No errors.
