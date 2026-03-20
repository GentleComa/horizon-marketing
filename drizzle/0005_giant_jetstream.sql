CREATE TYPE "public"."blog_status" AS ENUM('draft', 'published', 'scheduled');--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "status" "blog_status" DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "subtitle" text;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "featuredImage" text;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "metaTitle" varchar(255);--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "metaDescription" text;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "scheduledAt" timestamp;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD COLUMN "publishedDate" timestamp;--> statement-breakpoint
CREATE INDEX "blog_posts_status_idx" ON "blog_posts" USING btree ("status");