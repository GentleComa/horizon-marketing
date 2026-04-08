import fs from "fs";
import path from "path";
import type { Router } from "express";
import { SITE_NAME, SITE_URL } from "../shared/const";
import { logger } from "./_core/logger";
import { getBlogPostBySlug } from "./db/blog";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toIsoDate(value: unknown): string {
  const parsed =
    value instanceof Date
      ? value
      : value
        ? new Date(String(value))
        : new Date();
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
}

function removeDefaultSeoTags(template: string): string {
  return template
    .replace(/<title>[\s\S]*?<\/title>\s*/i, "")
    .replace(/<meta[^>]+name=["']description["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+name=["']keywords["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+property=["']og:title["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+property=["']og:description["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+property=["']og:type["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+property=["']og:url["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+property=["']og:site_name["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+property=["']og:image["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+name=["']twitter:card["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+name=["']twitter:title["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+name=["']twitter:description["'][^>]*>\s*/gi, "")
    .replace(/<meta[^>]+name=["']twitter:image["'][^>]*>\s*/gi, "")
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>\s*/gi, "")
    .replace(
      /<script[^>]+type=["']application\/ld\+json["'][\s\S]*?<\/script>\s*/gi,
      ""
    );
}

function buildBlogSeoHead(
  post: Awaited<ReturnType<typeof getBlogPostBySlug>>
): string {
  if (!post) return "";

  const title = post.metaTitle?.trim() || post.title;
  const description = post.metaDescription?.trim() || post.excerpt;
  const canonical = `${SITE_URL}/blog/${post.slug}`;
  const image = post.featuredImage || `${SITE_URL}/favicon-32x32.png`;
  const keywords = post.targetKeyword?.trim();
  const publishedIso = toIsoDate(post.publishedDate ?? post.createdAt);
  const modifiedIso = toIsoDate(post.updatedAt);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: stripHtml(description),
    image,
    url: canonical,
    datePublished: publishedIso,
    dateModified: modifiedIso,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/favicon-32x32.png` },
    },
    ...(keywords ? { keywords } : {}),
  };

  return [
    `<title>${escapeHtml(title)} | ${escapeHtml(SITE_NAME)} Blog</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    ...(keywords
      ? [`<meta name="keywords" content="${escapeHtml(keywords)}" />`]
      : []),
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
  ].join("\n");
}

export function registerBlogSeoRoute(app: ReturnType<typeof Router>): void {
  (app as any).get("/blog/:slug", async (req: any, res: any, next: any) => {
    try {
      // In development, let Vite serve and transform index.html.
      // Serving raw client/index.html here causes a blank page because it bypasses Vite transforms.
      if (process.env.NODE_ENV !== "production") return next();

      const slug = String(req.params.slug ?? "").trim();
      if (!slug) return next();

      const post = await getBlogPostBySlug(slug);
      if (!post) return next();

      const templatePath =
        process.env.NODE_ENV === "production"
          ? path.resolve(import.meta.dirname, "public", "index.html")
          : path.resolve(import.meta.dirname, "..", "client", "index.html");
      let template = await fs.promises.readFile(templatePath, "utf-8");
      template = removeDefaultSeoTags(template);
      const seoHead = buildBlogSeoHead(post);
      const html = template.replace("</head>", `${seoHead}\n</head>`);

      res
        .status(200)
        .set("Content-Type", "text/html; charset=utf-8")
        .set("Cache-Control", "no-cache")
        .send(html);
    } catch (err) {
      logger.error({ err }, "[Blog SEO] Failed to render blog SEO head");
      next();
    }
  });
}
