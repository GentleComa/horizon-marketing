import { eq } from "drizzle-orm";
import { getDb } from "./connection";
import { logger } from "../_core/logger";

/**
 * List published blog posts (public). Ordered by newest first.
 */
export async function listPublishedBlogPosts() {
  const db = await getDb();
  if (!db) return [];
  try {
    const { blogPosts } = await import("../../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db
      .select({
        id: blogPosts.id,
        slug: blogPosts.slug,
        title: blogPosts.title,
        subtitle: blogPosts.subtitle,
        excerpt: blogPosts.excerpt,
        category: blogPosts.category,
        author: blogPosts.author,
        readTime: blogPosts.readTime,
        publishedAt: blogPosts.publishedAt,
        publishedDate: blogPosts.publishedDate,
        featuredImage: blogPosts.featuredImage,
        status: blogPosts.status,
      })
      .from(blogPosts)
      .where(eq(blogPosts.status, "published"))
      .orderBy(desc(blogPosts.createdAt));
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to list blog posts");
    throw new Error("Failed to load blog posts. Please try again.");
  }
}

/**
 * Get a single published blog post by slug (public).
 */
export async function getBlogPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  try {
    const { blogPosts } = await import("../../drizzle/schema");
    const rows = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug))
      .limit(1);
    const post = rows[0];
    if (!post || post.status !== "published") return null;
    return post;
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get blog post by slug");
    throw new Error("Failed to load blog post. Please try again.");
  }
}

/**
 * Get related published posts in same category, excluding the given slug.
 */
export async function getRelatedBlogPosts(
  slug: string,
  category: string,
  limit: number
) {
  const db = await getDb();
  if (!db) return [];
  try {
    const { blogPosts } = await import("../../drizzle/schema");
    const { and, ne, desc } = await import("drizzle-orm");
    const rows = await db
      .select({
        id: blogPosts.id,
        slug: blogPosts.slug,
        title: blogPosts.title,
        excerpt: blogPosts.excerpt,
        category: blogPosts.category,
        readTime: blogPosts.readTime,
        publishedAt: blogPosts.publishedAt,
      })
      .from(blogPosts)
      .where(
        and(
          eq(blogPosts.status, "published"),
          eq(blogPosts.category, category),
          ne(blogPosts.slug, slug)
        )
      )
      .orderBy(desc(blogPosts.createdAt))
      .limit(limit);
    return rows;
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get related blog posts");
    throw new Error("Failed to load related posts. Please try again.");
  }
}

/**
 * List all blog posts (admin). Ordered by newest first.
 */
export async function listAllBlogPosts() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { blogPosts } = await import("../../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to list all blog posts");
    throw new Error("Database error. Please try again later.");
  }
}

/**
 * Get a single blog post by ID (admin).
 */
export async function getBlogPostById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { blogPosts } = await import("../../drizzle/schema");
    const rows = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.id, id))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get blog post by id");
    throw new Error("Database error. Please try again later.");
  }
}

/**
 * Create a new blog post.
 */
export async function createBlogPost(data: {
  slug: string;
  title: string;
  subtitle?: string | null;
  excerpt: string;
  category: string;
  author: string;
  content: string;
  readTime: string;
  publishedAt: string;
  published: boolean;
  status: "draft" | "published" | "scheduled";
  featuredImage?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  targetKeyword?: string | null;
  scheduledAt?: Date | null;
  publishedDate?: Date | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { blogPosts } = await import("../../drizzle/schema");
    const result = await db
      .insert(blogPosts)
      .values({
        ...data,
        subtitle: data.subtitle ?? null,
        featuredImage: data.featuredImage ?? null,
        metaTitle: data.metaTitle ?? null,
        metaDescription: data.metaDescription ?? null,
        targetKeyword: data.targetKeyword ?? null,
        scheduledAt: data.scheduledAt ?? null,
        publishedDate: data.publishedDate ?? null,
      })
      .returning({ id: blogPosts.id });
    return result[0];
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to create blog post");
    throw new Error("Failed to create post. Please try again.");
  }
}

/**
 * Update an existing blog post.
 */
export async function updateBlogPost(
  id: number,
  data: Partial<{
    slug: string;
    title: string;
    subtitle: string | null;
    excerpt: string;
    category: string;
    author: string;
    content: string;
    readTime: string;
    publishedAt: string;
    published: boolean;
    status: "draft" | "published" | "scheduled";
    featuredImage: string | null;
    metaTitle: string | null;
    metaDescription: string | null;
    targetKeyword: string | null;
    scheduledAt: Date | null;
    publishedDate: Date | null;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { blogPosts } = await import("../../drizzle/schema");
    await db
      .update(blogPosts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(blogPosts.id, id));
    return { success: true };
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to update blog post");
    throw new Error("Failed to update post. Please try again.");
  }
}

/**
 * Publish all posts with status="scheduled" whose scheduledAt is in the past.
 * Called by the server scheduler every 60 seconds.
 */
export async function publishScheduledPosts(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  try {
    const { blogPosts } = await import("../../drizzle/schema");
    const { and, lte } = await import("drizzle-orm");
    const now = new Date();
    const result = await db
      .update(blogPosts)
      .set({
        status: "published",
        published: true, // keep legacy column in sync
        publishedDate: now,
        updatedAt: now,
      })
      .where(
        and(eq(blogPosts.status, "scheduled"), lte(blogPosts.scheduledAt, now))
      )
      .returning({ id: blogPosts.id });
    if (result.length > 0) {
      logger.info(
        { count: result.length },
        "[Scheduler] Published scheduled posts"
      );
    }
    return result.length;
  } catch (error) {
    logger.error(
      { err: error },
      "[Database] Failed to publish scheduled posts"
    );
    throw new Error("Failed to publish scheduled posts.");
  }
}

/**
 * Delete a blog post by ID.
 */
export async function deleteBlogPost(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { blogPosts } = await import("../../drizzle/schema");
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
    return { success: true };
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to delete blog post");
    throw new Error("Failed to delete post. Please try again.");
  }
}
