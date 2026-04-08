import { Router } from "express";
import { createHash } from "crypto";
import { desc, eq } from "drizzle-orm";
import { getDb } from "./db";
import { blogPosts } from "../drizzle/schema";
import { logger } from "./_core/logger";
import { SITE_URL } from "../shared/const";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Convert a stored publishedAt string (e.g. "February 24, 2026") or a Date
 * object into an RFC 2822 date string required by RSS 2.0.
 * Falls back to the createdAt timestamp if parsing fails.
 */
export function toRfc2822(publishedAt: string, fallback: Date): string {
  const parsed = new Date(publishedAt);
  const date = isNaN(parsed.getTime()) ? fallback : parsed;
  return date.toUTCString();
}

/**
 * Derive an ETag from the post count and the latest updatedAt timestamp.
 * This changes whenever a post is added, edited, published, or deleted.
 */
export function computeEtag(posts: Array<{ updatedAt: Date }>): string {
  const latest = posts.reduce<Date | null>((max, p) => {
    return max === null || p.updatedAt > max ? p.updatedAt : max;
  }, null);
  const raw = `${posts.length}:${latest ? latest.getTime() : 0}`;
  return `"${createHash("sha1").update(raw).digest("hex").slice(0, 16)}"`;
}

export function buildRssXml(
  posts: Array<{
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    author: string;
    publishedAt: string;
    createdAt: Date;
    updatedAt: Date;
  }>
): string {
  const lastBuildDate =
    posts.length > 0
      ? toRfc2822(posts[0].publishedAt, posts[0].createdAt)
      : new Date().toUTCString();

  const items = posts
    .map(
      post => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${SITE_URL}/blog/${escapeXml(post.slug)}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${escapeXml(post.slug)}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <category>${escapeXml(post.category)}</category>
      <author>${escapeXml(post.author)}</author>
      <pubDate>${toRfc2822(post.publishedAt, post.createdAt)}</pubDate>
    </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Startup Anthology Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Financial modeling tips, business planning guides, and growth strategy for small business owners and operators.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>${SITE_URL}/favicon-32x32.png</url>
      <title>Startup Anthology Blog</title>
      <link>${SITE_URL}/blog</link>
    </image>
${items}
  </channel>
</rss>`;
}

export function registerRssRoute(app: ReturnType<typeof Router>): void {
  const handler = async (req: any, res: any) => {
    try {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const posts = await db
        .select({
          slug: blogPosts.slug,
          title: blogPosts.title,
          excerpt: blogPosts.excerpt,
          category: blogPosts.category,
          author: blogPosts.author,
          publishedAt: blogPosts.publishedAt,
          createdAt: blogPosts.createdAt,
          updatedAt: blogPosts.updatedAt,
        })
        .from(blogPosts)
        .where(eq(blogPosts.published, true))
        .orderBy(desc(blogPosts.createdAt));

      // Derive cache validators from the data
      const etag = computeEtag(posts);
      const latestUpdated = posts.reduce<Date | null>((max, p) => {
        return max === null || p.updatedAt > max ? p.updatedAt : max;
      }, null);
      const lastModified = (latestUpdated ?? new Date()).toUTCString();

      // Conditional GET: return 304 if nothing has changed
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

      const xml = buildRssXml(posts);

      res.set("Content-Type", "application/rss+xml; charset=utf-8");
      res.set("Cache-Control", "public, max-age=3600");
      res.set("ETag", etag);
      res.set("Last-Modified", lastModified);
      res.send(xml);
    } catch (err) {
      logger.error({ err }, "[RSS] Failed to fetch posts from DB");
      res
        .status(503)
        .set("Content-Type", "text/plain")
        .send("RSS feed temporarily unavailable.");
    }
  };

  // Keep legacy API path and add canonical crawler-friendly path.
  (app as any).get(["/feed.xml", "/api/feed.xml"], handler);
}
