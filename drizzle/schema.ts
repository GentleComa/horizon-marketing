import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

// ─── Enums ───
export const roleEnum = pgEnum("role", ["user", "admin"]);
export const topicEnum = pgEnum("topic", [
  "demo_request",
  "pricing_question",
  "contractor_construction",
  "partnership",
  "support",
  "feedback",
  "other",
]);
export const priorityEnum = pgEnum("priority", [
  "low",
  "medium",
  "high",
  "urgent",
]);
export const statusEnum = pgEnum("status", [
  "new",
  "read",
  "replied",
  "archived",
]);
export const experimentStatusEnum = pgEnum("experiment_status", [
  "draft",
  "running",
  "paused",
  "completed",
]);
export const siteContentTypeEnum = pgEnum("site_content_type", [
  "text",
  "image",
  "html",
]);
export const changelogTypeEnum = pgEnum("changelog_type", [
  "new",
  "improved",
  "fix",
]);
export const blogStatusEnum = pgEnum("blog_status", [
  "draft",
  "published",
  "scheduled",
]);

/**
 * Core user table backing auth flow.
 */
export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    /** Email address — unique identifier for auth */
    email: varchar("email", { length: 320 }).notNull().unique(),
    /** Bcrypt password hash */
    passwordHash: text("passwordHash").notNull(),
    name: text("name"),
    role: roleEnum("role").default("user").notNull(),
    /** AES-256-GCM encrypted; use encryptSecret/decryptSecret from server/lib/crypto.ts */
    mfaSecret: text("mfaSecret"),
    /** Whether MFA is enabled for this user */
    mfaEnabled: boolean("mfaEnabled").default(false).notNull(),
    /** Timestamp of last successful MFA verification in current session */
    mfaVerifiedAt: timestamp("mfaVerifiedAt"),
    /** Password reset token (hashed) */
    resetToken: text("resetToken"),
    /** Password reset token expiry */
    resetTokenExpiresAt: timestamp("resetTokenExpiresAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
    lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  },
  table => [index("users_reset_token_idx").on(table.resetToken)]
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * PDF downloads tracking table
 */
export const pdfDownloads = pgTable("pdf_downloads", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  name: varchar("name", { length: 255 }),
  company: varchar("company", { length: 255 }),
  downloadedAt: timestamp("downloadedAt").defaultNow().notNull(),
});

export type PdfDownload = typeof pdfDownloads.$inferSelect;
export type InsertPdfDownload = typeof pdfDownloads.$inferInsert;

/**
 * Contact form submissions tracking table
 */
export const contactFormSubmissions = pgTable(
  "contact_form_submissions",
  {
    id: serial("id").primaryKey(),
    sessionId: varchar("sessionId", { length: 255 }),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    message: text("message").notNull(),
    topic: topicEnum("topic").default("other").notNull(),
    company: varchar("company", { length: 255 }),
    phone: varchar("phone", { length: 50 }),
    leadScore: integer("leadScore").default(0).notNull(),
    priority: priorityEnum("priority").default("medium").notNull(),
    status: statusEnum("status").default("new").notNull(),
    autoReplySent: boolean("autoReplySent").default(false).notNull(),
    slackNotified: boolean("slackNotified").default(false).notNull(),
    calendarEventCreated: boolean("calendarEventCreated")
      .default(false)
      .notNull(),
    ownerNotified: boolean("ownerNotified").default(false).notNull(),
    fiestaNotified: boolean("fiestaNotified").default(false).notNull(),
    experimentId: integer("experimentId"),
    variantId: integer("variantId"),
    submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  },
  table => [
    index("contact_submissions_status_idx").on(table.status),
    index("contact_submissions_submitted_at_idx").on(table.submittedAt),
  ]
);

export type ContactFormSubmission = typeof contactFormSubmissions.$inferSelect;
export type InsertContactFormSubmission =
  typeof contactFormSubmissions.$inferInsert;

/**
 * Page views tracking table
 */
export const pageViews = pgTable(
  "page_views",
  {
    id: serial("id").primaryKey(),
    sessionId: varchar("sessionId", { length: 255 }).notNull(),
    userId: varchar("userId", { length: 255 }),
    path: varchar("path", { length: 500 }).notNull(),
    referrer: varchar("referrer", { length: 500 }),
    userAgent: text("userAgent"),
    experimentId: integer("experimentId"),
    variantId: integer("variantId"),
    utmSource: varchar("utmSource", { length: 255 }),
    utmMedium: varchar("utmMedium", { length: 255 }),
    utmCampaign: varchar("utmCampaign", { length: 255 }),
    utmContent: varchar("utmContent", { length: 255 }),
    utmTerm: varchar("utmTerm", { length: 255 }),
    viewedAt: timestamp("viewedAt").defaultNow().notNull(),
    timeOnPage: integer("timeOnPage"),
  },
  table => [
    index("page_views_session_id_idx").on(table.sessionId),
    index("page_views_viewed_at_idx").on(table.viewedAt),
    index("page_views_path_idx").on(table.path),
  ]
);

export type PageView = typeof pageViews.$inferSelect;
export type InsertPageView = typeof pageViews.$inferInsert;

/**
 * A/B testing experiments table
 */
export const experiments = pgTable(
  "experiments",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    page: varchar("page", { length: 500 }).notNull(),
    status: experimentStatusEnum("experiment_status")
      .default("draft")
      .notNull(),
    trafficAllocation: integer("trafficAllocation").default(100).notNull(),
    startDate: timestamp("startDate"),
    endDate: timestamp("endDate"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  table => [index("experiments_name_idx").on(table.name)]
);

export type Experiment = typeof experiments.$inferSelect;
export type InsertExperiment = typeof experiments.$inferInsert;

/**
 * A/B testing experiment variants table
 */
export const experimentVariants = pgTable(
  "experiment_variants",
  {
    id: serial("id").primaryKey(),
    experimentId: integer("experimentId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    config: text("config").notNull(),
    trafficWeight: integer("trafficWeight").default(50).notNull(),
    isControl: boolean("isControl").default(false).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [
    index("experiment_variants_experiment_id_idx").on(table.experimentId),
  ]
);

export type ExperimentVariant = typeof experimentVariants.$inferSelect;
export type InsertExperimentVariant = typeof experimentVariants.$inferInsert;

/**
 * A/B testing experiment assignments table
 */
export const experimentAssignments = pgTable(
  "experiment_assignments",
  {
    id: serial("id").primaryKey(),
    experimentId: integer("experimentId").notNull(),
    variantId: integer("variantId").notNull(),
    sessionId: varchar("sessionId", { length: 255 }).notNull(),
    userId: varchar("userId", { length: 255 }),
    assignedAt: timestamp("assignedAt").defaultNow().notNull(),
    converted: boolean("converted").default(false).notNull(),
    convertedAt: timestamp("convertedAt"),
  },
  table => [
    index("experiment_assignments_session_experiment_idx").on(
      table.sessionId,
      table.experimentId
    ),
  ]
);

export type ExperimentAssignment = typeof experimentAssignments.$inferSelect;
export type InsertExperimentAssignment =
  typeof experimentAssignments.$inferInsert;

/**
 * Site content management table
 */
export const siteContent = pgTable("site_content", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  type: siteContentTypeEnum("type").default("text").notNull(),
  page: varchar("page", { length: 100 }).notNull(),
  section: varchar("section", { length: 255 }),
  value: text("value").notNull(),
  label: varchar("label", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type SiteContent = typeof siteContent.$inferSelect;
export type InsertSiteContent = typeof siteContent.$inferInsert;

/**
 * Newsletter subscribers table
 */
export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  source: varchar("source", { length: 100 }).default("blog").notNull(),
  confirmedAt: timestamp("confirmedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber =
  typeof newsletterSubscribers.$inferInsert;

/**
 * Changelog entries table
 */
export const changelogEntries = pgTable("changelog_entries", {
  id: serial("id").primaryKey(),
  version: varchar("version", { length: 20 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  date: varchar("date", { length: 50 }).notNull(),
  type: changelogTypeEnum("type").default("new").notNull(),
  description: text("description").notNull(),
  published: boolean("published").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});
export type ChangelogEntry = typeof changelogEntries.$inferSelect;
export type InsertChangelogEntry = typeof changelogEntries.$inferInsert;

/**
 * Blog posts table
 */
export const blogPosts = pgTable(
  "blog_posts",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    title: varchar("title", { length: 500 }).notNull(),
    excerpt: text("excerpt").notNull(),
    category: varchar("category", { length: 100 }).notNull(),
    author: varchar("author", { length: 255 })
      .default("Startup Anthology")
      .notNull(),
    content: text("content").notNull(),
    readTime: varchar("readTime", { length: 50 })
      .default("5 min read")
      .notNull(),
    /** @deprecated Human-readable display string (e.g. "March 15, 2026"). Use `publishedDate` (timestamp) instead. Will be dropped in Phase 3. */
    publishedAt: varchar("publishedAt", { length: 50 }).notNull(),
    /** @deprecated Use `status` instead. Kept for backward compat; will be dropped in Phase 3. */
    published: boolean("published").default(true).notNull(),
    status: blogStatusEnum("status").default("draft").notNull(),
    subtitle: text("subtitle"),
    featuredImage: text("featuredImage"),
    metaTitle: varchar("metaTitle", { length: 255 }),
    metaDescription: text("metaDescription"),
    scheduledAt: timestamp("scheduledAt"),
    /** Timestamp version of publishedAt. Set when a post is published. Replaces publishedAt varchar. */
    publishedDate: timestamp("publishedDate"),
    /** Primary keyword this post is optimizing for. Used for internal SEO tracking. */
    targetKeyword: varchar("targetKeyword", { length: 255 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  table => [
    index("blog_posts_published_idx").on(table.published),
    index("blog_posts_status_idx").on(table.status),
    index("blog_posts_published_date_idx").on(table.publishedDate),
  ]
);

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

/**
 * Refresh tokens table for JWT revocation strategy
 */
export const refreshTokens = pgTable(
  "refresh_tokens",
  {
    id: serial("id").primaryKey(),
    userId: integer("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("tokenHash").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    expiresAt: timestamp("expiresAt").notNull(),
  },
  table => [
    index("refresh_tokens_token_hash_idx").on(table.tokenHash),
    index("refresh_tokens_user_id_idx").on(table.userId),
  ]
);

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type InsertRefreshToken = typeof refreshTokens.$inferInsert;

/**
 * UTM short links table for campaign tracking
 */
export const shortLinks = pgTable(
  "short_links",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 50 }).notNull().unique(),
    destination: text("destination").notNull(),
    utmSource: varchar("utmSource", { length: 255 }).notNull(),
    utmMedium: varchar("utmMedium", { length: 255 }).notNull(),
    utmCampaign: varchar("utmCampaign", { length: 255 }).notNull(),
    utmContent: varchar("utmContent", { length: 255 }),
    utmTerm: varchar("utmTerm", { length: 255 }),
    clicks: integer("clicks").default(0).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [index("short_links_slug_idx").on(table.slug)]
);

export type ShortLink = typeof shortLinks.$inferSelect;
export type InsertShortLink = typeof shortLinks.$inferInsert;
