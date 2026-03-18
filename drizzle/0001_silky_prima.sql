ALTER TYPE "public"."topic" ADD VALUE 'contractor_construction' BEFORE 'partnership';--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "resetToken" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "resetTokenExpiresAt" timestamp;