/**
 * One-time migration script: encrypt existing plaintext TOTP MFA secrets.
 *
 * Run ONCE manually before deploying B-T2-01:
 *   MFA_SECRET_ENCRYPTION_KEY=<hex> DATABASE_URL=<url> npx tsx server/scripts/encrypt-existing-mfa-secrets.ts
 *
 * Requirements:
 *   - MFA_SECRET_ENCRYPTION_KEY must be set (64-char hex, 32 bytes)
 *   - DATABASE_URL must be set
 *
 * Safety: already-encrypted values (detected by "iv:authTag:ciphertext" format) are skipped.
 */

import { eq, isNotNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { users } from "../../drizzle/schema";
import { encryptSecret, isEncryptedSecret } from "../lib/crypto";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL is not set");
    process.exit(1);
  }
  if (!process.env.MFA_SECRET_ENCRYPTION_KEY) {
    console.error("ERROR: MFA_SECRET_ENCRYPTION_KEY is not set");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql);

  console.log("Fetching users with MFA secrets...");
  const usersWithSecrets = await db
    .select({ id: users.id, email: users.email, mfaSecret: users.mfaSecret })
    .from(users)
    .where(isNotNull(users.mfaSecret));

  console.log(`Found ${usersWithSecrets.length} user(s) with MFA secrets.`);

  let encrypted = 0;
  let skipped = 0;
  let errors = 0;

  for (const user of usersWithSecrets) {
    const secret = user.mfaSecret!;
    if (isEncryptedSecret(secret)) {
      console.log(
        `  [SKIP] User ${user.id} (${user.email}) — already encrypted`
      );
      skipped++;
      continue;
    }

    try {
      const encryptedSecret = encryptSecret(secret);
      await db
        .update(users)
        .set({ mfaSecret: encryptedSecret, updatedAt: new Date() })
        .where(eq(users.id, user.id));
      console.log(`  [OK]   User ${user.id} (${user.email}) — encrypted`);
      encrypted++;
    } catch (err) {
      console.error(
        `  [ERR]  User ${user.id} (${user.email}) — failed: ${err}`
      );
      errors++;
    }
  }

  console.log("\nMigration complete.");
  console.log(`  Encrypted: ${encrypted}`);
  console.log(`  Skipped (already encrypted): ${skipped}`);
  console.log(`  Errors: ${errors}`);

  if (errors > 0) {
    console.error("\nSome secrets failed to encrypt. Review errors above.");
    process.exit(1);
  }
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
