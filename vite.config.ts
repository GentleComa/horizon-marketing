import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

const plugins = [
  react(),
  tailwindcss(),
  jsxLocPlugin(),
  VitePWA({
    registerType: "autoUpdate",
    includeAssets: [
      "favicon.ico",
      "apple-touch-icon.png",
      "pwa-icon-192.png",
      "pwa-icon-512.png",
    ],
    manifest: {
      name: "Startup Anthology",
      short_name: "SA",
      description:
        "Financial modeling tools and resources for small business owners and operators.",
      theme_color: "#bb935b",
      background_color: "#ffffff",
      display: "standalone",
      orientation: "portrait-primary",
      scope: "/",
      start_url: "/",
      icons: [
        {
          src: "/pwa-icon-192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "/pwa-icon-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "/pwa-icon-maskable-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
    },
    workbox: {
      // Precache all app assets. Workbox computes a revision hash for each file
      // so the cache is always updated on deploy — no stale HTML/JS/CSS.
      globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      // For SPA navigation (e.g. /features, /blog/:slug), serve the precached
      // index.html. API routes are excluded so they always hit the network.
      navigateFallback: "/index.html",
      navigateFallbackDenylist: [/^\/api\//],
      // Only use runtime caching for images (they don't change with deploys).
      // JS/CSS/HTML are covered by precaching above — do NOT add a separate
      // runtime cache for them, or stale chunks will be served after a deploy.
      runtimeCaching: [
        {
          urlPattern: /\.(?:png|jpg|jpeg|gif|svg|ico|webp)$/i,
          handler: "CacheFirst",
          options: {
            cacheName: "images",
            expiration: {
              maxEntries: 60,
              maxAgeSeconds: 60 * 60 * 24 * 30,
            },
          },
        },
      ],
    },
    devOptions: {
      enabled: false,
    },
  }),
];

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
