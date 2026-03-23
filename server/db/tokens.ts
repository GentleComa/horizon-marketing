import { eq } from "drizzle-orm";
import { getDb } from "./connection";
import { logger } from "../_core/logger";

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
    const { refreshTokens } = await import("../../drizzle/schema");
    await db.insert(refreshTokens).values({ userId, tokenHash, expiresAt });
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to insert refresh token");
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
    const { refreshTokens } = await import("../../drizzle/schema");
    await db
      .delete(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash));
  } catch (error) {
    logger.error({ err: error }, "[Database] Failed to delete refresh token");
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
    const { refreshTokens } = await import("../../drizzle/schema");
    await db.delete(refreshTokens).where(eq(refreshTokens.userId, userId));
  } catch (error) {
    logger.error(
      { err: error },
      "[Database] Failed to delete refresh tokens for user"
    );
    throw new Error("Failed to invalidate sessions. Please try again.");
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
  user: typeof import("../../drizzle/schema").users.$inferSelect;
} | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const { refreshTokens, users } = await import("../../drizzle/schema");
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
    logger.error({ err: error }, "[Database] Failed to get refresh token");
    return null;
  }
}
