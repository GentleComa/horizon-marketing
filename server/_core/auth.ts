import { SignJWT, jwtVerify } from "jose";
import { ENV } from "./env";

const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;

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
  const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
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
      console.warn("[Auth] Session payload missing required fields");
      return null;
    }

    return { userId, email };
  } catch (error) {
    console.warn("[Auth] Session verification failed", String(error));
    return null;
  }
}
