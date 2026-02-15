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
