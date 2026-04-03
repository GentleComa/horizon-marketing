import { eq } from "drizzle-orm";
import { getDb } from "./connection";
import { logger } from "../_core/logger";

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
    logger.warn(
      "[Database] Cannot record PDF download: database not available"
    );
    return null;
  }

  try {
    const { pdfDownloads } = await import("../../drizzle/schema");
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
    logger.error({ err: error }, "[Database] Failed to record PDF download");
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
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
}) {
  const db = await getDb();
  if (!db) {
    logger.warn("[Database] Cannot record page view: database not available");
    return null;
  }

  try {
    const { pageViews } = await import("../../drizzle/schema");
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
        utmSource: data.utmSource ?? null,
        utmMedium: data.utmMedium ?? null,
        utmCampaign: data.utmCampaign ?? null,
        utmContent: data.utmContent ?? null,
        utmTerm: data.utmTerm ?? null,
      })
      .returning({ id: pageViews.id });
    return result[0];
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to record page view");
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
    logger.warn(
      "[Database] Cannot update page view time: database not available"
    );
    return null;
  }

  try {
    const { pageViews } = await import("../../drizzle/schema");
    const result = await db
      .update(pageViews)
      .set({ timeOnPage })
      .where(eq(pageViews.id, pageViewId));
    return result;
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to update page view time");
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
    logger.warn(
      "[Database] Cannot record contact form submission: database not available"
    );
    return null;
  }

  try {
    const { contactFormSubmissions } = await import("../../drizzle/schema");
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
    logger.error(
      { err: error },
      "[Database] Failed to record contact form submission"
    );
    throw error;
  }
}

/**
 * Get all PDF downloads for analytics
 */
export async function getAllPdfDownloads() {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pdfDownloads } = await import("../../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db
      .select()
      .from(pdfDownloads)
      .orderBy(desc(pdfDownloads.downloadedAt));
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get PDF downloads");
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
    const { contactFormSubmissions } = await import("../../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db
      .select()
      .from(contactFormSubmissions)
      .orderBy(desc(contactFormSubmissions.submittedAt));
  } catch (error) {
    logger.error(
      { err: error },
      "[Database] Failed to get contact submissions"
    );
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
    const { pageViews } = await import("../../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db.select().from(pageViews).orderBy(desc(pageViews.viewedAt));
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get page views");
    return [];
  }
}
