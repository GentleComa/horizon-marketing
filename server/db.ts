import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Record a PDF download with email and optional metadata
 */
export async function recordPdfDownload(data: { email: string; name?: string; company?: string }) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot record PDF download: database not available");
    return null;
  }

  try {
    const { pdfDownloads } = await import("../drizzle/schema");
    const result = await db.insert(pdfDownloads).values({
      email: data.email,
      name: data.name ?? null,
      company: data.company ?? null,
    });
    return result;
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
    const result = await db.insert(pageViews).values({
      sessionId: data.sessionId,
      userId: data.userId ?? null,
      path: data.path,
      referrer: data.referrer ?? null,
      userAgent: data.userAgent ?? null,
      experimentId: data.experimentId ?? null,
      variantId: data.variantId ?? null,
    });
    return result;
  } catch (error) {
    console.error("[Database] Failed to record page view:", error);
    throw error;
  }
}

/**
 * Update time on page for a page view
 */
export async function updatePageViewTime(pageViewId: number, timeOnPage: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update page view time: database not available");
    return null;
  }

  try {
    const { pageViews } = await import("../drizzle/schema");
    const result = await db.update(pageViews)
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
    console.warn("[Database] Cannot record contact form submission: database not available");
    return null;
  }

  try {
    const { contactFormSubmissions } = await import("../drizzle/schema");
    const result = await db.insert(contactFormSubmissions).values({
      sessionId: data.sessionId ?? null,
      name: data.name,
      email: data.email,
      message: data.message,
      topic: (data.topic as any) ?? "other",
      company: data.company ?? null,
      phone: data.phone ?? null,
      experimentId: data.experimentId ?? null,
      variantId: data.variantId ?? null,
    });
    return result;
  } catch (error) {
    console.error("[Database] Failed to record contact form submission:", error);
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
    console.warn("[Database] Cannot get/create experiment assignment: database not available");
    return null;
  }

  try {
    const { experimentAssignments } = await import("../drizzle/schema");
    
    // Check if assignment already exists
    const { and } = await import("drizzle-orm");
    const existing = await db.select()
      .from(experimentAssignments)
      .where(and(
        eq(experimentAssignments.sessionId, data.sessionId),
        eq(experimentAssignments.experimentId, data.experimentId)
      ))
      .limit(1);
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    // Create new assignment
    const result = await db.insert(experimentAssignments).values({
      experimentId: data.experimentId,
      variantId: data.variantId,
      sessionId: data.sessionId,
      userId: data.userId ?? null,
    });
    
    return result;
  } catch (error) {
    console.error("[Database] Failed to get/create experiment assignment:", error);
    throw error;
  }
}

/**
 * Mark experiment assignment as converted
 */
export async function markExperimentConversion(sessionId: string, experimentId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot mark conversion: database not available");
    return null;
  }

  try {
    const { experimentAssignments } = await import("../drizzle/schema");
    const { and } = await import("drizzle-orm");
    const result = await db.update(experimentAssignments)
      .set({ 
        converted: 1,
        convertedAt: new Date(),
      })
      .where(and(
        eq(experimentAssignments.sessionId, sessionId),
        eq(experimentAssignments.experimentId, experimentId)
      ));
    return result;
  } catch (error) {
    console.error("[Database] Failed to mark conversion:", error);
    throw error;
  }
}

/**
 * Get all users for admin management
 */
export async function getAllUsers() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get users: database not available");
    return [];
  }

  try {
    const result = await db
      .select({
        id: users.id,
        openId: users.openId,
        name: users.name,
        email: users.email,
        role: users.role,
        mfaEnabled: users.mfaEnabled,
        createdAt: users.createdAt,
        lastSignedIn: users.lastSignedIn,
      })
      .from(users)
      .orderBy(users.createdAt);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get users:", error);
    throw error;
  }
}

/**
 * Update user role (promote/demote)
 */
export async function updateUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update user role: database not available");
    return null;
  }

  try {
    const result = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, userId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to update user role:", error);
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
    const result = await db
      .update(users)
      .set({ mfaSecret: secret })
      .where(eq(users.id, userId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to save MFA secret:", error);
    throw error;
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
      .set({ mfaEnabled: 1, mfaVerifiedAt: new Date() })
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
      .set({ mfaSecret: null, mfaEnabled: 0, mfaVerifiedAt: null })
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
    console.warn("[Database] Cannot update MFA verified time: database not available");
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
 * Get user by ID
 */
export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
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
    return await db.select().from(pdfDownloads).orderBy(desc(pdfDownloads.downloadedAt));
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
    return await db.select().from(contactFormSubmissions).orderBy(desc(contactFormSubmissions.submittedAt));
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
    const { experiments, experimentVariants, experimentAssignments } = await import("../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    
    const exps = await db.select().from(experiments).orderBy(desc(experiments.createdAt));
    
    // Get variants and assignment stats for each experiment
    const result = await Promise.all(exps.map(async (exp) => {
      const variants = await db.select().from(experimentVariants)
        .where(eq(experimentVariants.experimentId, exp.id));
      
      // Get assignment stats per variant
      const variantsWithStats = await Promise.all(variants.map(async (v) => {
        const assignments = await db.select().from(experimentAssignments)
          .where(eq(experimentAssignments.variantId, v.id));
        const visitors = assignments.length;
        const conversions = assignments.filter(a => a.converted === 1).length;
        return { ...v, visitors, conversions };
      }));
      
      return { ...exp, variants: variantsWithStats };
    }));
    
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
    const { experiments, experimentVariants } = await import("../drizzle/schema");
    
    const [result] = await db.insert(experiments).values({
      name: data.name,
      page: data.page,
      status: "running",
    });
    
    const experimentId = result.insertId;
    
    // Create two variants
    await db.insert(experimentVariants).values([
      {
        experimentId,
        name: data.variantAName,
        config: JSON.stringify({ variant: "A" }),
        trafficWeight: 50,
        isControl: 1,
      },
      {
        experimentId,
        name: data.variantBName,
        config: JSON.stringify({ variant: "B" }),
        trafficWeight: 50,
        isControl: 0,
      },
    ]);
    
    return { id: experimentId };
  } catch (error) {
    console.error("[Database] Failed to create experiment:", error);
    throw error;
  }
}

/**
 * Toggle experiment status (active/paused)
 */
export async function toggleExperimentStatus(id: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { experiments } = await import("../drizzle/schema");
    await db.update(experiments)
      .set({ status: status as any })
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
    const { experiments, experimentVariants, experimentAssignments } = await import("../drizzle/schema");
    // Delete assignments first
    await db.delete(experimentAssignments).where(eq(experimentAssignments.experimentId, id));
    // Delete variants
    await db.delete(experimentVariants).where(eq(experimentVariants.experimentId, id));
    // Delete experiment
    await db.delete(experiments).where(eq(experiments.id, id));
    return { success: true };
  } catch (error) {
    console.error("[Database] Failed to delete experiment:", error);
    throw error;
  }
}
