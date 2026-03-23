import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { ENV } from "./env";
import { logger } from "./logger";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function getSecretKey() {
  return new TextEncoder().encode(ENV.cookieSecret);
}

export type SessionPayload = {
  userId: number;
  email: string;
};

/**
 * Create a JWT session token for a user
 */
export async function createSessionToken(
  userId: number,
  email: string,
  options: { expiresInMs?: number } = {}
): Promise<string> {
  const issuedAt = Date.now();
  const expiresInMs = options.expiresInMs ?? SEVEN_DAYS_MS;
  const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1000);

  return new SignJWT({ userId, email })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(expirationSeconds)
    .sign(getSecretKey());
}

/**
 * Verify a JWT session token and return the payload
 */
export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });

    const { userId, email } = payload as Record<string, unknown>;

    if (typeof userId !== "number" || typeof email !== "string" || !email) {
      logger.warn("[Auth] Session payload missing required fields");
      return null;
    }

    return { userId, email };
  } catch (error) {
    logger.warn({ err: error }, "[Auth] Session verification failed");
    return null;
  }
}

/**
 * Generate a refresh token, store its SHA-256 hash in the DB, and return the raw hex token.
 * The raw token is set as a cookie; only the hash is stored server-side.
 */
export async function generateRefreshToken(userId: number): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + THIRTY_DAYS_MS);

  const { insertRefreshToken } = await import("../db");
  await insertRefreshToken(userId, tokenHash, expiresAt);

  return rawToken;
}
