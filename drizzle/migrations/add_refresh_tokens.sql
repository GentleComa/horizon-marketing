-- Migration: add_refresh_tokens
-- Adds the refresh_tokens table for JWT revocation strategy.
-- Run this migration before deploying the refresh token feature.

CREATE TABLE IF NOT EXISTS "refresh_tokens" (
  "id"         SERIAL PRIMARY KEY,
  "userId"     INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "tokenHash"  TEXT NOT NULL,
  "createdAt"  TIMESTAMP NOT NULL DEFAULT NOW(),
  "expiresAt"  TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS "refresh_tokens_token_hash_idx"
  ON "refresh_tokens" ("tokenHash");
