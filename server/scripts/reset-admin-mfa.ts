/**
 * One-off recovery script: reset MFA for a specific admin user.
 *
 * Usage:
 *   DATABASE_URL=<url> ADMIN_EMAIL=<email> npx tsx server/scripts/reset-admin-mfa.ts
 *
 * Effect: sets mfaEnabled=false, mfaSecret=null, mfaVerifiedAt=null for the given user.
 * After running, the user can log in with email/password and re-setup MFA through the admin panel.
 */

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { users } from "../../drizzle/schema";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL is not set");
    process.exit(1);
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.error("ERROR: ADMIN_EMAIL is not set");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql);

  const [user] = await db
    .select({ id: users.id, email: users.email, mfaEnabled: users.mfaEnabled })
    .from(users)
    .where(eq(users.email, adminEmail.toLowerCase().trim()));

  if (!user) {
    console.error(`ERROR: No user found with email "${adminEmail}"`);
    process.exit(1);
  }

  await db
    .update(users)
    .set({
      mfaEnabled: false,
      mfaSecret: null,
      mfaVerifiedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  console.log("MFA reset complete.");
  console.log(`  User ID: ${user.id}`);
  console.log(`  Email:   ${user.email}`);
  console.log(`  mfaEnabled:    false`);
  console.log(`  mfaSecret:     null`);
  console.log(`  mfaVerifiedAt: null`);
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
