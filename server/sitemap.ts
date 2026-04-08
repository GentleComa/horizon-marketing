import { Router } from "express";
import { createHash } from "crypto";
import { eq, desc } from "drizzle-orm";
import { getDb } from "./db";
import { blogPosts } from "../drizzle/schema";
import { logger } from "./_core/logger";
import { SITE_URL } from "../shared/const";

const STATIC_PAGES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/features", priority: "0.9", changefreq: "weekly" },
  { path: "/pricing", priority: "0.9", changefreq: "weekly" },
  { path: "/blog", priority: "0.8", changefreq: "daily" },
  { path: "/resources", priority: "0.8", changefreq: "weekly" },
  { path: "/guides", priority: "0.8", changefreq: "weekly" },
  { path: "/methodology", priority: "0.7", changefreq: "monthly" },
  { path: "/whats-new", priority: "0.7", changefreq: "weekly" },
  { path: "/demo", priority: "0.7", changefreq: "monthly" },
  { path: "/contact", priority: "0.7", changefreq: "monthly" },
  { path: "/about", priority: "0.5", changefreq: "monthly" },
  { path: "/guides/getting-started", priority: "0.6", changefreq: "monthly" },
  {
    path: "/guides/saas-financial-model",
    priority: "0.6",
    changefreq: "monthly",
  },
  {
    path: "/guides/financial-statements",
    priority: "0.6",
    changefreq: "monthly",
  },
  { path: "/legal/privacy-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/legal/terms-of-service", priority: "0.3", changefreq: "yearly" },
] as const;

function toW3CDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function computeSitemapEtag(posts: Array<{ updatedAt: Date }>): string {
  const latest = posts.reduce<Date | null>((max, p) => {
    return max === null || p.updatedAt > max ? p.updatedAt : max;
  }, null);
  const raw = `sitemap:${posts.length}:${latest ? latest.getTime() : 0}`;
  return `"${createHash("sha1").update(raw).digest("hex").slice(0, 16)}"`;
}

function buildSitemapXml(
  posts: Array<{ slug: string; updatedAt: Date }>
): string {
  const today = toW3CDate(new Date());
  const staticEntries = STATIC_PAGES.map(
    page => `  <url>
    <loc>${SITE_URL}${page.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  ).join("\n");

  const blogEntries = posts
    .map(
      post => `  <url>
    <loc>${SITE_URL}/blog/${post.slug}</loc>
    <lastmod>${toW3CDate(post.updatedAt)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticEntries}
${blogEntries}
</urlset>`;
}

export function registerSitemapRoute(app: ReturnType<typeof Router>): void {
  const handler = async (req: any, res: any) => {
    try {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const posts = await db
        .select({
          slug: blogPosts.slug,
          updatedAt: blogPosts.updatedAt,
        })
        .from(blogPosts)
        .where(eq(blogPosts.status, "published"))
        .orderBy(desc(blogPosts.updatedAt));

      const etag = computeSitemapEtag(posts);
      const latestUpdated = posts.reduce<Date | null>((max, p) => {
        return max === null || p.updatedAt > max ? p.updatedAt : max;
      }, null);
      const lastModified = (latestUpdated ?? new Date()).toUTCString();

      const ifNoneMatch = req.headers["if-none-match"];
      const ifModifiedSince = req.headers["if-modified-since"];

      if (ifNoneMatch && ifNoneMatch === etag) {
        res.status(304).end();
        return;
      }

      if (!ifNoneMatch && ifModifiedSince) {
        const clientDate = new Date(ifModifiedSince);
        if (
          !isNaN(clientDate.getTime()) &&
          latestUpdated &&
          latestUpdated <= clientDate
        ) {
          res.status(304).end();
          return;
        }
      }

      const xml = buildSitemapXml(posts);

      res.set("Content-Type", "application/xml; charset=utf-8");
      res.set("Cache-Control", "public, max-age=3600");
      res.set("ETag", etag);
      res.set("Last-Modified", lastModified);
      res.send(xml);
    } catch (err) {
      logger.error({ err }, "[Sitemap] Failed to generate sitemap");
      res
        .status(503)
        .set("Content-Type", "text/plain")
        .send("Sitemap temporarily unavailable.");
    }
  };

  // Keep legacy API path and add canonical crawler-friendly path.
  (app as any).get(["/sitemap.xml", "/api/sitemap.xml"], handler);
}
