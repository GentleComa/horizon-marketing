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

/**
 * Aggregate KPI stats for a given time window.
 */
export async function getPageViewStats(since: Date) {
  const db = await getDb();
  if (!db) return { totalViews: 0, uniqueVisitors: 0, avgTimeOnPage: 0 };
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte } = await import("drizzle-orm");
    const result = await db
      .select({
        totalViews: sql<number>`count(*)::int`,
        uniqueVisitors: sql<number>`count(distinct "sessionId")::int`,
        avgTimeOnPage: sql<number>`coalesce(avg("timeOnPage")::int, 0)`,
      })
      .from(pageViews)
      .where(gte(pageViews.viewedAt, since));
    return result[0] ?? { totalViews: 0, uniqueVisitors: 0, avgTimeOnPage: 0 };
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get page view stats");
    return { totalViews: 0, uniqueVisitors: 0, avgTimeOnPage: 0 };
  }
}

/**
 * Daily page view counts for a given time window (for time-series chart).
 */
export async function getPageViewsTimeSeries(since: Date) {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte } = await import("drizzle-orm");
    return await db
      .select({
        date: sql<string>`DATE("viewedAt")::text`,
        views: sql<number>`count(*)::int`,
      })
      .from(pageViews)
      .where(gte(pageViews.viewedAt, since))
      .groupBy(sql`DATE("viewedAt")`)
      .orderBy(sql`DATE("viewedAt") ASC`);
  } catch (error) {
    logger.error(
      { err: error },
      "[Database] Failed to get page views time series"
    );
    return [];
  }
}

/**
 * Top pages by view count for a given time window.
 */
export async function getTopPages(since: Date, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte } = await import("drizzle-orm");
    return await db
      .select({
        path: pageViews.path,
        views: sql<number>`count(*)::int`,
        uniqueVisitors: sql<number>`count(distinct "sessionId")::int`,
        avgTimeOnPage: sql<number>`coalesce(avg("timeOnPage")::int, 0)`,
      })
      .from(pageViews)
      .where(gte(pageViews.viewedAt, since))
      .groupBy(pageViews.path)
      .orderBy(sql`count(*) DESC`)
      .limit(limit);
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get top pages");
    return [];
  }
}

/**
 * Traffic sources by view count. Uses utmSource if present, otherwise
 * extracts the referrer domain; falls back to "Direct".
 */
export async function getTrafficSources(since: Date, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte } = await import("drizzle-orm");
    const rows = await db.execute(sql`
      SELECT
        COALESCE(
          NULLIF("utmSource", ''),
          CASE
            WHEN referrer IS NULL OR referrer = '' THEN 'Direct'
            ELSE regexp_replace(referrer, '^https?://([^/?#]+).*', '\1')
          END
        ) AS source,
        count(*)::int AS views
      FROM ${pageViews}
      WHERE "viewedAt" >= ${since}
      GROUP BY source
      ORDER BY views DESC
      LIMIT ${limit}
    `);
    return rows.rows as Array<{ source: string; views: number }>;
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get traffic sources");
    return [];
  }
}

/**
 * Campaign performance (rows where utmCampaign is set).
 */
export async function getCampaignStats(since: Date, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  try {
    const { pageViews } = await import("../../drizzle/schema");
    const { sql, gte, and, isNotNull } = await import("drizzle-orm");
    return await db
      .select({
        campaign: pageViews.utmCampaign,
        source: pageViews.utmSource,
        medium: pageViews.utmMedium,
        visits: sql<number>`count(*)::int`,
      })
      .from(pageViews)
      .where(
        and(gte(pageViews.viewedAt, since), isNotNull(pageViews.utmCampaign))
      )
      .groupBy(pageViews.utmCampaign, pageViews.utmSource, pageViews.utmMedium)
      .orderBy(sql`count(*) DESC`)
      .limit(limit);
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get campaign stats");
    return [];
  }
}
