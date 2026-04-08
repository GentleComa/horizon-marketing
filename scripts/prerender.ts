import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import {
  buildPrerenderRouteSet,
  extractBlogRoutesFromHtml,
  routeToOutputFile,
} from "./prerender-utils";

const ROOT = process.cwd();
const DIST_PUBLIC_DIR = path.resolve(ROOT, "dist", "public");
const HOST = process.env.PRERENDER_HOST || "127.0.0.1";
const PORT = Number(process.env.PRERENDER_PORT || "4173");
const BLOG_LIMIT = Number(process.env.PRERENDER_BLOG_LIMIT || "20");
const BASE_URL = `http://${HOST}:${PORT}`;

const STATIC_ROUTES = [
  "/",
  "/pricing",
  "/features",
  "/blog",
  "/about",
  "/contact",
  "/resources",
  "/guides",
];

type BrowserPage = {
  goto(
    url: string,
    options?: { waitUntil?: "networkidle" | "load" }
  ): Promise<void>;
  content(): Promise<string>;
  title(): Promise<string>;
  close(): Promise<void>;
};

type Browser = {
  newPage(): Promise<BrowserPage>;
  close(): Promise<void>;
};

type Chromium = {
  launch(options?: { headless?: boolean }): Promise<Browser>;
};

async function waitForServerReady(timeoutMs: number): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  throw new Error(`Timed out waiting for preview server at ${BASE_URL}`);
}

async function loadPlaywrightChromium(): Promise<Chromium> {
  try {
    const mod = await import("playwright");
    return mod.chromium as Chromium;
  } catch {
    throw new Error(
      'Missing dependency "playwright". Install it with: pnpm add -D playwright'
    );
  }
}

async function renderRoute(browser: Browser, route: string): Promise<string> {
  const page = await browser.newPage();
  try {
    await page.goto(`${BASE_URL}${route}`, { waitUntil: "load" });
    const title = await page.title();
    if (!title.trim()) {
      throw new Error(`Missing title after rendering ${route}`);
    }
    return await page.content();
  } finally {
    await page.close();
  }
}

async function main() {
  if (!fs.existsSync(path.resolve(ROOT, "dist", "index.js"))) {
    throw new Error(
      "Missing dist/index.js. Run pnpm build before pnpm prerender."
    );
  }
  if (!fs.existsSync(path.resolve(DIST_PUBLIC_DIR, "index.html"))) {
    throw new Error(
      "Missing dist/public/index.html. Run pnpm build before pnpm prerender."
    );
  }

  const server = spawn(
    process.execPath,
    [path.resolve(ROOT, "dist", "index.js")],
    {
      cwd: ROOT,
      stdio: "inherit",
      env: {
        ...process.env,
        NODE_ENV: "production",
        PORT: String(PORT),
        LOG_LEVEL: process.env.LOG_LEVEL || "silent",
      },
    }
  );

  try {
    await waitForServerReady(30_000);
    const chromium = await loadPlaywrightChromium();
    const browser = await chromium.launch({ headless: true });

    try {
      const blogIndexHtml = await renderRoute(browser, "/blog");
      const discoveredBlogRoutes = extractBlogRoutesFromHtml(
        blogIndexHtml,
        BLOG_LIMIT
      );
      const routes = buildPrerenderRouteSet(
        STATIC_ROUTES,
        discoveredBlogRoutes
      );

      let warningCount = 0;
      for (const route of routes) {
        try {
          const html = await renderRoute(browser, route);
          const outputFile = routeToOutputFile(DIST_PUBLIC_DIR, route);
          await fs.promises.mkdir(path.dirname(outputFile), {
            recursive: true,
          });
          await fs.promises.writeFile(outputFile, html, "utf-8");
          console.log(
            `[prerender] wrote ${route} -> ${path.relative(ROOT, outputFile)}`
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (STATIC_ROUTES.includes(route)) {
            throw new Error(`[prerender] failed static route ${route}: ${msg}`);
          }
          warningCount += 1;
          console.warn(`[prerender] warning blog route ${route}: ${msg}`);
        }
      }

      console.log(
        `[prerender] complete. routes=${routes.length}, blogWarnings=${warningCount}`
      );
    } finally {
      await browser.close();
    }
  } finally {
    server.kill("SIGTERM");
  }
}

main().catch(err => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[prerender] ${message}`);
  process.exit(1);
});
