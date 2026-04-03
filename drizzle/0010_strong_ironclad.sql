CREATE TABLE "short_links" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(50) NOT NULL,
	"destination" text NOT NULL,
	"utmSource" varchar(255) NOT NULL,
	"utmMedium" varchar(255) NOT NULL,
	"utmCampaign" varchar(255) NOT NULL,
	"utmContent" varchar(255),
	"utmTerm" varchar(255),
	"clicks" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "short_links_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE INDEX "short_links_slug_idx" ON "short_links" USING btree ("slug");