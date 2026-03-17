CREATE TYPE "public"."changelog_type" AS ENUM('new', 'improved', 'fix');--> statement-breakpoint
CREATE TYPE "public"."experiment_status" AS ENUM('draft', 'running', 'paused', 'completed');--> statement-breakpoint
CREATE TYPE "public"."priority" AS ENUM('low', 'medium', 'high', 'urgent');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('user', 'admin');--> statement-breakpoint
CREATE TYPE "public"."site_content_type" AS ENUM('text', 'image', 'html');--> statement-breakpoint
CREATE TYPE "public"."status" AS ENUM('new', 'read', 'replied', 'archived');--> statement-breakpoint
CREATE TYPE "public"."topic" AS ENUM('demo_request', 'pricing_question', 'partnership', 'support', 'feedback', 'other');--> statement-breakpoint
CREATE TABLE "blog_posts" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(255) NOT NULL,
	"title" varchar(500) NOT NULL,
	"excerpt" text NOT NULL,
	"category" varchar(100) NOT NULL,
	"author" varchar(255) DEFAULT 'Startup Anthology' NOT NULL,
	"content" text NOT NULL,
	"readTime" varchar(50) DEFAULT '5 min read' NOT NULL,
	"publishedAt" varchar(50) NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "blog_posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "changelog_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"version" varchar(20) NOT NULL,
	"title" varchar(255) NOT NULL,
	"date" varchar(50) NOT NULL,
	"type" "changelog_type" DEFAULT 'new' NOT NULL,
	"description" text NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_form_submissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"sessionId" varchar(255),
	"name" varchar(255) NOT NULL,
	"email" varchar(320) NOT NULL,
	"message" text NOT NULL,
	"topic" "topic" DEFAULT 'other' NOT NULL,
	"company" varchar(255),
	"phone" varchar(50),
	"leadScore" integer DEFAULT 0 NOT NULL,
	"priority" "priority" DEFAULT 'medium' NOT NULL,
	"status" "status" DEFAULT 'new' NOT NULL,
	"autoReplySent" boolean DEFAULT false NOT NULL,
	"slackNotified" boolean DEFAULT false NOT NULL,
	"calendarEventCreated" boolean DEFAULT false NOT NULL,
	"ownerNotified" boolean DEFAULT false NOT NULL,
	"experimentId" integer,
	"variantId" integer,
	"submittedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "experiment_assignments" (
	"id" serial PRIMARY KEY NOT NULL,
	"experimentId" integer NOT NULL,
	"variantId" integer NOT NULL,
	"sessionId" varchar(255) NOT NULL,
	"userId" varchar(255),
	"assignedAt" timestamp DEFAULT now() NOT NULL,
	"converted" boolean DEFAULT false NOT NULL,
	"convertedAt" timestamp
);
--> statement-breakpoint
CREATE TABLE "experiment_variants" (
	"id" serial PRIMARY KEY NOT NULL,
	"experimentId" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"config" text NOT NULL,
	"trafficWeight" integer DEFAULT 50 NOT NULL,
	"isControl" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "experiments" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text,
	"page" varchar(500) NOT NULL,
	"experiment_status" "experiment_status" DEFAULT 'draft' NOT NULL,
	"trafficAllocation" integer DEFAULT 100 NOT NULL,
	"startDate" timestamp,
	"endDate" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "newsletter_subscribers" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"source" varchar(100) DEFAULT 'blog' NOT NULL,
	"confirmedAt" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "newsletter_subscribers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "page_views" (
	"id" serial PRIMARY KEY NOT NULL,
	"sessionId" varchar(255) NOT NULL,
	"userId" varchar(255),
	"path" varchar(500) NOT NULL,
	"referrer" varchar(500),
	"userAgent" text,
	"experimentId" integer,
	"variantId" integer,
	"viewedAt" timestamp DEFAULT now() NOT NULL,
	"timeOnPage" integer
);
--> statement-breakpoint
CREATE TABLE "pdf_downloads" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(320) NOT NULL,
	"name" varchar(255),
	"company" varchar(255),
	"downloadedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_content" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar(255) NOT NULL,
	"type" "site_content_type" DEFAULT 'text' NOT NULL,
	"page" varchar(100) NOT NULL,
	"section" varchar(255),
	"value" text NOT NULL,
	"label" varchar(255) NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "site_content_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(320) NOT NULL,
	"passwordHash" text NOT NULL,
	"name" text,
	"role" "role" DEFAULT 'user' NOT NULL,
	"mfaSecret" text,
	"mfaEnabled" boolean DEFAULT false NOT NULL,
	"mfaVerifiedAt" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"lastSignedIn" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
