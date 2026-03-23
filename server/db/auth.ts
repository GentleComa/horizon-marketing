import { eq } from "drizzle-orm";
import { users } from "../../drizzle/schema";
import { encryptSecret, decryptSecret } from "../lib/crypto";
import { getDb } from "./connection";
import { logger } from "../_core/logger";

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
    logger.warn("[Database] Cannot get user: database not available");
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
    logger.error({ err: error }, "[Database] getUserByEmail failed");
    throw new Error("Database error. Please try again later.");
  }
}

/**
 * Get user by ID
 */
export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) {
    logger.warn("[Database] Cannot get user: database not available");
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
 * Save MFA secret for a user
 */
export async function saveMfaSecret(userId: number, secret: string) {
  const db = await getDb();
  if (!db) {
    logger.warn("[Database] Cannot save MFA secret: database not available");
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
    logger.error({ err: error }, "[Database] Failed to save MFA secret");
    throw new Error("Failed to save MFA secret. Please try again.");
  }
}

/**
 * Enable MFA for a user after successful verification
 */
export async function enableMfa(userId: number) {
  const db = await getDb();
  if (!db) {
    logger.warn("[Database] Cannot enable MFA: database not available");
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
    logger.error({ err: error }, "[Database] Failed to enable MFA");
    throw error;
  }
}

/**
 * Disable MFA for a user
 */
export async function disableMfa(userId: number) {
  const db = await getDb();
  if (!db) {
    logger.warn("[Database] Cannot disable MFA: database not available");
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
    logger.error({ err: error }, "[Database] Failed to disable MFA");
    throw error;
  }
}

/**
 * Update MFA verified timestamp (for session-based MFA verification)
 */
export async function updateMfaVerifiedAt(userId: number) {
  const db = await getDb();
  if (!db) {
    logger.warn(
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
    logger.error(
      { err: error },
      "[Database] Failed to update MFA verified time"
    );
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
    logger.error({ err: error }, "[Database] Failed to decrypt MFA secret");
    throw new Error("Failed to read MFA secret. Please contact support.");
  }
}
