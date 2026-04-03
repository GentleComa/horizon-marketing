import { eq } from "drizzle-orm";
import { getDb } from "./connection";
import { logger } from "../_core/logger";
import type { ShortLink } from "../../drizzle/schema";

export async function createShortLink(data: {
  slug: string;
  destination: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent?: string;
  utmTerm?: string;
}): Promise<ShortLink> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { shortLinks } = await import("../../drizzle/schema");
    const result = await db
      .insert(shortLinks)
      .values({
        slug: data.slug,
        destination: data.destination,
        utmSource: data.utmSource,
        utmMedium: data.utmMedium,
        utmCampaign: data.utmCampaign,
        utmContent: data.utmContent ?? null,
        utmTerm: data.utmTerm ?? null,
      })
      .returning();
    return result[0];
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to create short link");
    throw new Error("Failed to create short link");
  }
}

export async function getShortLinkBySlug(
  slug: string
): Promise<ShortLink | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const { shortLinks } = await import("../../drizzle/schema");
    const result = await db
      .select()
      .from(shortLinks)
      .where(eq(shortLinks.slug, slug))
      .limit(1);
    return result[0] ?? null;
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to get short link by slug");
    return null;
  }
}

export async function listShortLinks(): Promise<ShortLink[]> {
  const db = await getDb();
  if (!db) return [];
  try {
    const { shortLinks } = await import("../../drizzle/schema");
    const { desc } = await import("drizzle-orm");
    return await db
      .select()
      .from(shortLinks)
      .orderBy(desc(shortLinks.createdAt));
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to list short links");
    return [];
  }
}

export async function deleteShortLink(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  try {
    const { shortLinks } = await import("../../drizzle/schema");
    await db.delete(shortLinks).where(eq(shortLinks.id, id));
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to delete short link");
    throw new Error("Failed to delete short link");
  }
}

export async function incrementShortLinkClicks(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  try {
    const { shortLinks } = await import("../../drizzle/schema");
    const { sql } = await import("drizzle-orm");
    await db
      .update(shortLinks)
      .set({ clicks: sql`${shortLinks.clicks} + 1` })
      .where(eq(shortLinks.id, id));
  } catch (error) {
    logger.error(
      { err: error },
      "[Database] Failed to increment short link clicks"
    );
    // Swallow — non-critical
  }
}
