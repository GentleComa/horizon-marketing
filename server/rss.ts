import { Router } from "express";
import { desc, eq } from "drizzle-orm";
import { getDb } from "./db";
import { blogPosts } from "../drizzle/schema";

const SITE_URL = "https://startupanthology.com";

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

export function buildRssXml(
  posts: Array<{
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    author: string;
    publishedAt: string;
    createdAt: Date;
  }>
): string {
  const lastBuildDate =
    posts.length > 0
      ? toRfc2822(posts[0].publishedAt, posts[0].createdAt)
      : new Date().toUTCString();

  const items = posts
    .map(
      (post) => `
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
    <description>Financial modeling tips, startup planning guides, and fundraising strategy for startup employees and founders.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/xMAcqDsYLelxJDsQ.png</url>
      <title>Startup Anthology Blog</title>
      <link>${SITE_URL}/blog</link>
    </image>
${items}
  </channel>
</rss>`;
}

export function registerRssRoute(app: ReturnType<typeof Router>): void {
  (app as any).get("/feed.xml", async (_req: any, res: any) => {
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
        })
        .from(blogPosts)
        .where(eq(blogPosts.published, 1))
        .orderBy(desc(blogPosts.createdAt));

      const xml = buildRssXml(posts);

      res.set("Content-Type", "application/rss+xml; charset=utf-8");
      res.set("Cache-Control", "public, max-age=3600");
      res.send(xml);
    } catch (err) {
      console.error("[RSS] Failed to fetch posts from DB:", err);
      res.status(503).set("Content-Type", "text/plain").send("RSS feed temporarily unavailable.");
    }
  });
}
