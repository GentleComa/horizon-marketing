import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16; // bytes
const AUTH_TAG_LENGTH = 16; // bytes

function getKey(): Buffer {
  const hex = process.env.MFA_SECRET_ENCRYPTION_KEY;
  if (!hex) {
    throw new Error(
      "MFA_SECRET_ENCRYPTION_KEY is not set. Generate with: openssl rand -hex 32"
    );
  }
  if (hex.length !== 64) {
    throw new Error(
      "MFA_SECRET_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)"
    );
  }
  return Buffer.from(hex, "hex");
}

/**
 * Encrypt a plaintext string using AES-256-GCM.
 * Returns a string in the format: iv:authTag:ciphertext (all hex-encoded).
 */
export function encryptSecret(plaintext: string): string {
  const key = getKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Decrypt a ciphertext string produced by encryptSecret.
 * Expects format: iv:authTag:ciphertext (all hex-encoded).
 * Throws if the key is missing, the format is invalid, or decryption fails.
 */
export function decryptSecret(ciphertext: string): string {
  const key = getKey();
  const parts = ciphertext.split(":");
  if (parts.length !== 3) {
    throw new Error(
      "Invalid encrypted secret format. Expected iv:authTag:ciphertext"
    );
  }
  const [ivHex, authTagHex, encryptedHex] = parts;
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const encrypted = Buffer.from(encryptedHex, "hex");

  try {
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, {
      authTagLength: AUTH_TAG_LENGTH,
    });
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    throw new Error("Failed to decrypt MFA secret. Key may be incorrect.");
  }
}

/**
 * Returns true if the value looks like an encrypted secret (iv:authTag:ciphertext format).
 * Used by migration scripts to skip already-encrypted values.
 */
export function isEncryptedSecret(value: string): boolean {
  const parts = value.split(":");
  // iv (32 hex chars) + authTag (32 hex chars) + ciphertext (any length)
  return (
    parts.length === 3 &&
    parts[0].length === 32 &&
    parts[1].length === 32 &&
    parts[2].length > 0
  );
}
