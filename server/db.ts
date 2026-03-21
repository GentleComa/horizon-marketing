import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { users } from "../drizzle/schema";
import { encryptSecret, decryptSecret } from "./lib/crypto";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      _db = drizzle(sql);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: {
  email: string;
  passwordHash: string;
  name?: string | null;
  role?: "user" | "admin";
  lastSignedIn?: Date;
}): Promise<{ id: number }> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const values = {
    email: user.email,
    passwordHash: user.passwordHash,
    name: user.name ?? null,
    role: user.role ?? ("user" as const),
    lastSignedIn: user.lastSignedIn ?? new Date(),
  };

  const result = await db
    .insert(users)
    .values(values)
    .onConflictDoUpdate({
      target: users.email,
      set: {
        name: values.name,
        lastSignedIn: values.lastSignedIn,
        updatedAt: new Date(),
        ...(user.role ? { role: user.role } : {}),
      },
    })
    .returning({ id: users.id });

  return result[0];
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  try {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] getUserByEmail failed:", error);
    throw new Error("Database error. Please try again later.");
  }
}

/**
 * Record a PDF download with email and optional metadata
 */
export async function recordPdfDownload(data: {
  email: string;
  name?: string;
  company?: string;
}) {
  const db = await getDb();
  if (!db) {
    console.warn(
      "[Database] Cannot record PDF download: database not available"
    );
    return null;
  }

  try {
    const { pdfDownloads } = await import("../drizzle/schema");
    const result = await db
      .insert(pdfDownloads)
      .values({
        email: data.email,
        name: data.name ?? null,
        company: data.company ?? null,
      })
      .returning({ id: pdfDownloads.id });
    return result[0];
  } catch (error) {
    console.error("[Database] Failed to record PDF download:", error);
    throw error;
  }
}

/**
 * Record a page view
 */
export async function recordPageView(data: {
  sessionId: string;
  userId?: string;
  path: string;
  referrer?: string;
  userAgent?: string;
  experimentId?: number;
  variantId?: number;
}) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot record page view: database not available");
    return null;
  }

  try {
    const { pageViews } = await import("../drizzle/schema");
    const result = await db
      .insert(pageViews)
      .values({
        sessionId: data.sessionId,
        userId: data.userId ?? null,
        path: data.path,
        referrer: data.referrer ?? null,
        userAgent: data.userAgent ?? null,
        experimentId: data.experimentId ?? null,
        variantId: data.variantId ?? null,
      })
      .returning({ id: pageViews.id });
    return result[0];
  } catch (error) {
    console.error("[Database] Failed to record page view:", error);
    throw error;
  }
}

/**
 * Update time on page for a page view
 */
export async function updatePageViewTime(
  pageViewId: number,
  timeOnPage: number
) {
  const db = await getDb();
  if (!db) {
    console.warn(
      "[Database] Cannot update page view time: database not available"
    );
    return null;
  }

  try {
    const { pageViews } = await import("../drizzle/schema");
    const result = await db
      .update(pageViews)
      .set({ timeOnPage })
      .where(eq(pageViews.id, pageViewId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to update page view time:", error);
    throw error;
  }
}

/**
 * Record contact form submission
 */
export async function recordContactFormSubmission(data: {
  sessionId?: string;
  name: string;
  email: string;
  message: string;
  topic?: string;
  company?: string;
  phone?: string;
  experimentId?: number;
  variantId?: number;
}) {
  const db = await getDb();
  if (!db) {
    console.warn(
      "[Database] Cannot record contact form submission: database not available"
    );
    return null;
  }

  try {
    const { contactFormSubmissions } = await import("../drizzle/schema");
    const result = await db
      .insert(contactFormSubmissions)
      .values({
        sessionId: data.sessionId ?? null,
        name: data.name,
        email: data.email,
        message: data.message,
        topic: (data.topic as any) ?? "other",
        company: data.company ?? null,
        phone: data.phone ?? null,
        experimentId: data.experimentId ?? null,
        variantId: data.variantId ?? null,
      })
      .returning({ id: contactFormSubmissions.id });
    return result[0];
  } catch (error) {
    console.error(
      "[Database] Failed to record contact form submission:",
      error
    );
    throw error;
  }
}

/**
 * Get or create experiment assignment for a session
 */
export async function getOrCreateExperimentAssignment(data: {
  experimentId: number;
  variantId: number;
  sessionId: string;
  userId?: string;
}) {
  const db = await getDb();
  if (!db) {
    console.warn(
      "[Database] Cannot get/create experiment assignment: database not available"
    );
    return null;
  }

  try {
    const { experimentAssignments } = await import("../drizzle/schema");

    const { and } = await import("drizzle-orm");
    const existing = await db
      .select()
      .from(experimentAssignments)
      .where(
        and(
          eq(experimentAssignments.sessionId, data.sessionId),
          eq(experimentAssignments.experimentId, data.experimentId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    const result = await db
      .insert(experimentAssignments)
      .values({
        experimentId: data.experimentId,
        variantId: data.variantId,
        sessionId: data.sessionId,
        userId: data.userId ?? null,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error(
      "[Database] Failed to get/create experiment assignment:",
      error
    );
    throw error;
  }
}

/**
 * Mark experiment assignment as converted
 */
export async function markExperimentConversion(
  sessionId: string,
  experimentId: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot mark conversion: database not available");
    return null;
  }

  try {
    const { experimentAssignments } = await import("../drizzle/schema");
    const { and } = await import("drizzle-orm");
    const result = await db
      .update(experimentAssignments)
      .set({
        converted: true,
        convertedAt: new Date(),
      })
      .where(
        and(
          eq(experimentAssignments.sessionId, sessionId),
          eq(experimentAssignments.experimentId, experimentId)
        )
      );
    return result;
  } catch (error) {
    console.error("[Database] Failed to mark conversion:", error);
    throw error;
  }
}

/**
 * Save MFA secret for a user
 */
export async function saveMfaSecret(userId: number, secret: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot save MFA secret: database not available");
    return null;
  }

  try {
    const encryptedSecret = encryptSecret(secret);
    const result = await db
      .update(users)
      .set({ mfaSecret: encryptedSecret, updatedAt: new Date() })
      .where(eq(users.id, userId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to save MFA secret:", error);
    throw new Error("Failed to save MFA secret. Please try again.");
  }
}

/**
 * Enable MFA for a user after successful verification
 */
export async function enableMfa(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot enable MFA: database not available");
    return null;
  }

  try {
    const result = await db
      .update(users)
      .set({
        mfaEnabled: true,
        mfaVerifiedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to enable MFA:", error);
    throw error;
  }
}

/**
 * Disable MFA for a user
 */
export async function disableMfa(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot disable MFA: database not available");
    return null;
  }

  try {
    const result = await db
      .update(users)
      .set({
        mfaSecret: null,
        mfaEnabled: false,
        mfaVerifiedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to disable MFA:", error);
    throw error;
  }
}

/**
 * Update MFA verified timestamp (for session-based MFA verification)
 */
export async function updateMfaVerifiedAt(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn(
      "[Database] Cannot update MFA verified time: database not available"
    );
    return null;
  }

  try {
    const result = await db
      .update(users)
      .set({ mfaVerifiedAt: new Date() })
      .where(eq(users.id, userId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to update MFA verified time:", error);
    throw error;
  }
}

/**
 * Save a hashed password reset token for a user
 */
export async function saveResetToken(
  userId: number,
  hashedToken: string,
  expiresAt: Date
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({
      resetToken: hashedToken,
      resetTokenExpiresAt: expiresAt,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

/**
 * Clear reset token after use
 */
export async function clearResetToken(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({ resetToken: null, resetTokenExpiresAt: null, updatedAt: new Date() })
    .where(eq(users.id, userId));
}

/**
 * Update a user's password hash
 */
export async function updatePasswordHash(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, userId));
}

/**
 * Get user by ID
 */
export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get the decrypted TOTP MFA secret for a user.
 * Returns null if the user has no secret.
 * Throws if decryption fails (e.g. key mismatch or corrupt data).
 */
export async function getDecryptedMfaSecret(
  userId: number
): Promise<string | null> {
  const user = await getUserById(userId);
  if (!user || !user.mfaSecret) return null;
  try {
    return decryptSecret(user.mfaSecret);
  } catch (error) {
    console.error("[Database] Failed to decrypt MFA secret:", error);
    throw new Error("Failed to read MFA secret. Please contact support.");
  }
}

/**
 * Get all PDF downloads for analytics
 */
export async function getAllPdfDownloads() {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pdfDownloads } = await import("../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db
      .select()
      .from(pdfDownloads)
      .orderBy(desc(pdfDownloads.downloadedAt));
  } catch (error) {
    console.error("[Database] Failed to get PDF downloads:", error);
    return [];
  }
}

/**
 * Get all contact form submissions for analytics
 */
export async function getAllContactSubmissions() {
  const db = await getDb();
  if (!db) return [];
  try {
    const { contactFormSubmissions } = await import("../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db
      .select()
      .from(contactFormSubmissions)
      .orderBy(desc(contactFormSubmissions.submittedAt));
  } catch (error) {
    console.error("[Database] Failed to get contact submissions:", error);
    return [];
  }
}

/**
 * Get all page views for analytics
 */
export async function getAllPageViews() {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pageViews } = await import("../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db.select().from(pageViews).orderBy(desc(pageViews.viewedAt));
  } catch (error) {
    console.error("[Database] Failed to get page views:", error);
    return [];
  }
}

/**
 * List all experiments with their variants
 */
export async function listExperiments() {
  const db = await getDb();
  if (!db) return [];
  try {
    const { experiments, experimentVariants, experimentAssignments } =
      await import("../drizzle/schema");
    const { desc } = await import("drizzle-orm");

    const exps = await db
      .select()
      .from(experiments)
      .orderBy(desc(experiments.createdAt));

    const result = await Promise.all(
      exps.map(async exp => {
        const variants = await db
          .select()
          .from(experimentVariants)
          .where(eq(experimentVariants.experimentId, exp.id));

        const variantsWithStats = await Promise.all(
          variants.map(async v => {
            const assignments = await db
              .select()
              .from(experimentAssignments)
              .where(eq(experimentAssignments.variantId, v.id));
            const visitors = assignments.length;
            const conversions = assignments.filter(
              a => a.converted === true
            ).length;
            return { ...v, visitors, conversions };
          })
        );

        return { ...exp, variants: variantsWithStats };
      })
    );

    return result;
  } catch (error) {
    console.error("[Database] Failed to list experiments:", error);
    return [];
  }
}

/**
 * Create a new experiment with two variants
 */
export async function createExperiment(data: {
  name: string;
  page: string;
  variantAName: string;
  variantBName: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { experiments, experimentVariants } = await import(
      "../drizzle/schema"
    );

    const [inserted] = await db
      .insert(experiments)
      .values({
        name: data.name,
        page: data.page,
        status: "running",
      })
      .returning({ id: experiments.id });

    const experimentId = inserted.id;

    await db.insert(experimentVariants).values([
      {
        experimentId,
        name: data.variantAName,
        config: JSON.stringify({ variant: "A" }),
        trafficWeight: 50,
        isControl: true,
      },
      {
        experimentId,
        name: data.variantBName,
        config: JSON.stringify({ variant: "B" }),
        trafficWeight: 50,
        isControl: false,
      },
    ]);

    return { id: experimentId };
  } catch (error) {
    console.error("[Database] Failed to create experiment:", error);
    throw error;
  }
}

/**
 * Toggle experiment status (draft/running/paused/completed)
 */
export async function toggleExperimentStatus(
  id: number,
  status: "draft" | "running" | "paused" | "completed"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { experiments } = await import("../drizzle/schema");
    await db
      .update(experiments)
      .set({ status, updatedAt: new Date() })
      .where(eq(experiments.id, id));
    return { success: true };
  } catch (error) {
    console.error("[Database] Failed to toggle experiment:", error);
    throw error;
  }
}

/**
 * Delete an experiment and its variants/assignments
 */
export async function deleteExperiment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { experiments, experimentVariants, experimentAssignments } =
      await import("../drizzle/schema");
    await db
      .delete(experimentAssignments)
      .where(eq(experimentAssignments.experimentId, id));
    await db
      .delete(experimentVariants)
      .where(eq(experimentVariants.experimentId, id));
    await db.delete(experiments).where(eq(experiments.id, id));
    return { success: true };
  } catch (error) {
    console.error("[Database] Failed to delete experiment:", error);
    throw error;
  }
}

// ─── Refresh Token DB Functions ───

/**
 * Insert a new refresh token hash for a user.
 */
export async function insertRefreshToken(
  userId: number,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { refreshTokens } = await import("../drizzle/schema");
    await db.insert(refreshTokens).values({ userId, tokenHash, expiresAt });
  } catch (error) {
    console.error("[Database] Failed to insert refresh token:", error);
    throw new Error("Failed to store session. Please try again.");
  }
}

/**
 * Delete a refresh token by its hash (used on logout).
 */
export async function deleteRefreshToken(tokenHash: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { refreshTokens } = await import("../drizzle/schema");
    await db
      .delete(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash));
  } catch (error) {
    console.error("[Database] Failed to delete refresh token:", error);
    throw new Error("Failed to revoke session. Please try again.");
  }
}

/**
 * Delete all refresh tokens for a user (used on password reset).
 */
export async function deleteAllRefreshTokensForUser(
  userId: number
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { refreshTokens } = await import("../drizzle/schema");
    await db.delete(refreshTokens).where(eq(refreshTokens.userId, userId));
  } catch (error) {
    console.error(
      "[Database] Failed to delete refresh tokens for user:",
      error
    );
    throw new Error("Failed to invalidate sessions. Please try again.");
  }
}

/**
 * List published blog posts (public). Ordered by newest first.
 */
export async function listPublishedBlogPosts() {
  const db = await getDb();
  if (!db) return [];
  try {
    const { blogPosts } = await import("../drizzle/schema");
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
    console.error("[Database] Failed to list blog posts:", error);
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
    const { blogPosts } = await import("../drizzle/schema");
    const rows = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug))
      .limit(1);
    const post = rows[0];
    if (!post || post.status !== "published") return null;
    return post;
  } catch (error) {
    console.error("[Database] Failed to get blog post by slug:", error);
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
    const { blogPosts } = await import("../drizzle/schema");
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
    console.error("[Database] Failed to get related blog posts:", error);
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
    const { blogPosts } = await import("../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  } catch (error) {
    console.error("[Database] Failed to list all blog posts:", error);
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
    const { blogPosts } = await import("../drizzle/schema");
    const rows = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.id, id))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error("[Database] Failed to get blog post by id:", error);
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
    const { blogPosts } = await import("../drizzle/schema");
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
    console.error("[Database] Failed to create blog post:", error);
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
    const { blogPosts } = await import("../drizzle/schema");
    await db
      .update(blogPosts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(blogPosts.id, id));
    return { success: true };
  } catch (error) {
    console.error("[Database] Failed to update blog post:", error);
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
    const { blogPosts } = await import("../drizzle/schema");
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
      console.log(`[Scheduler] Published ${result.length} scheduled post(s).`);
    }
    return result.length;
  } catch (error) {
    console.error("[Database] Failed to publish scheduled posts:", error);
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
    const { blogPosts } = await import("../drizzle/schema");
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
    return { success: true };
  } catch (error) {
    console.error("[Database] Failed to delete blog post:", error);
    throw new Error("Failed to delete post. Please try again.");
  }
}

/**
 * Get a refresh token row by hash, joined with user data. Returns null if not found.
 */
export async function getRefreshToken(tokenHash: string): Promise<{
  id: number;
  userId: number;
  tokenHash: string;
  createdAt: Date;
  expiresAt: Date;
  user: typeof import("../drizzle/schema").users.$inferSelect;
} | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const { refreshTokens, users } = await import("../drizzle/schema");
    const rows = await db
      .select()
      .from(refreshTokens)
      .innerJoin(users, eq(refreshTokens.userId, users.id))
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);
    if (rows.length === 0) return null;
    const row = rows[0];
    return {
      id: row.refresh_tokens.id,
      userId: row.refresh_tokens.userId,
      tokenHash: row.refresh_tokens.tokenHash,
      createdAt: row.refresh_tokens.createdAt,
      expiresAt: row.refresh_tokens.expiresAt,
      user: row.users,
    };
  } catch (error) {
    console.error("[Database] Failed to get refresh token:", error);
    return null;
  }
}
