import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  /** TOTP MFA secret (encrypted, base32-encoded). Null if MFA not set up. */
  mfaSecret: text("mfaSecret"),
  /** Whether MFA is enabled for this user */
  mfaEnabled: int("mfaEnabled").default(0).notNull(), // 0 or 1
  /** Timestamp of last successful MFA verification in current session */
  mfaVerifiedAt: timestamp("mfaVerifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * PDF downloads tracking table
 * Tracks who downloads the methodology PDF for lead generation
 */
export const pdfDownloads = mysqlTable("pdf_downloads", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  name: varchar("name", { length: 255 }),
  company: varchar("company", { length: 255 }),
  downloadedAt: timestamp("downloadedAt").defaultNow().notNull(),
});

export type PdfDownload = typeof pdfDownloads.$inferSelect;
export type InsertPdfDownload = typeof pdfDownloads.$inferInsert;

/**
 * Contact form submissions tracking table
 * Tracks contact form submissions with lead scoring and automation status
 */
export const contactFormSubmissions = mysqlTable("contact_form_submissions", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: varchar("sessionId", { length: 255 }),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  message: text("message").notNull(),
  topic: mysqlEnum("topic", ["demo_request", "pricing_question", "partnership", "support", "feedback", "other"]).default("other").notNull(),
  company: varchar("company", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  /** Lead score 0-100 based on domain, topic, and content analysis */
  leadScore: int("leadScore").default(0).notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high", "urgent"]).default("medium").notNull(),
  status: mysqlEnum("status", ["new", "read", "replied", "archived"]).default("new").notNull(),
  /** Automation tracking */
  autoReplySent: int("autoReplySent").default(0).notNull(), // 0 or 1
  slackNotified: int("slackNotified").default(0).notNull(), // 0 or 1
  calendarEventCreated: int("calendarEventCreated").default(0).notNull(), // 0 or 1
  ownerNotified: int("ownerNotified").default(0).notNull(), // 0 or 1
  experimentId: int("experimentId"),
  variantId: int("variantId"),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
});

export type ContactFormSubmission = typeof contactFormSubmissions.$inferSelect;
export type InsertContactFormSubmission = typeof contactFormSubmissions.$inferInsert;

/**
 * Page views tracking table
 * Tracks every page view with session and experiment information
 */
export const pageViews = mysqlTable("page_views", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: varchar("sessionId", { length: 255 }).notNull(),
  userId: varchar("userId", { length: 255 }),
  path: varchar("path", { length: 500 }).notNull(),
  referrer: varchar("referrer", { length: 500 }),
  userAgent: text("userAgent"),
  experimentId: int("experimentId"),
  variantId: int("variantId"),
  viewedAt: timestamp("viewedAt").defaultNow().notNull(),
  timeOnPage: int("timeOnPage"), // seconds
});

export type PageView = typeof pageViews.$inferSelect;
export type InsertPageView = typeof pageViews.$inferInsert;

/**
 * A/B testing experiments table
 * Defines experiments running on the site
 */
export const experiments = mysqlTable("experiments", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  page: varchar("page", { length: 500 }).notNull(),
  status: mysqlEnum("status", ["draft", "running", "paused", "completed"]).default("draft").notNull(),
  trafficAllocation: int("trafficAllocation").default(100).notNull(), // 0-100 percentage
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Experiment = typeof experiments.$inferSelect;
export type InsertExperiment = typeof experiments.$inferInsert;

/**
 * A/B testing experiment variants table
 * Defines the variations within each experiment
 */
export const experimentVariants = mysqlTable("experiment_variants", {
  id: int("id").autoincrement().primaryKey(),
  experimentId: int("experimentId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  config: text("config").notNull(), // JSON string
  trafficWeight: int("trafficWeight").default(50).notNull(), // 0-100 percentage
  isControl: int("isControl").default(0).notNull(), // 0 or 1 (boolean)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ExperimentVariant = typeof experimentVariants.$inferSelect;
export type InsertExperimentVariant = typeof experimentVariants.$inferInsert;

/**
 * A/B testing experiment assignments table
 * Tracks which users/sessions are assigned to which variants
 */
export const experimentAssignments = mysqlTable("experiment_assignments", {
  id: int("id").autoincrement().primaryKey(),
  experimentId: int("experimentId").notNull(),
  variantId: int("variantId").notNull(),
  sessionId: varchar("sessionId", { length: 255 }).notNull(),
  userId: varchar("userId", { length: 255 }),
  assignedAt: timestamp("assignedAt").defaultNow().notNull(),
  converted: int("converted").default(0).notNull(), // 0 or 1 (boolean)
  convertedAt: timestamp("convertedAt"),
});

export type ExperimentAssignment = typeof experimentAssignments.$inferSelect;
export type InsertExperimentAssignment = typeof experimentAssignments.$inferInsert;

/**
 * Site content management table
 * Allows admins to update website text, images, and features from the dashboard
 */
export const siteContent = mysqlTable("site_content", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  type: mysqlEnum("type", ["text", "image", "html"]).default("text").notNull(),
  page: varchar("page", { length: 100 }).notNull(),
  section: varchar("section", { length: 255 }),
  value: text("value").notNull(),
  label: varchar("label", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SiteContent = typeof siteContent.$inferSelect;
export type InsertSiteContent = typeof siteContent.$inferInsert;
/**
 * Newsletter subscribers table
 * Stores email addresses from the blog subscribe form
 */
export const newsletterSubscribers = mysqlTable("newsletter_subscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  source: varchar("source", { length: 100 }).default("blog").notNull(),
  confirmedAt: timestamp("confirmedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;

/**
 * Changelog entries table
 * Powers the What's New page — managed from the admin dashboard
 */
export const changelogEntries = mysqlTable("changelog_entries", {
  id: int("id").autoincrement().primaryKey(),
  version: varchar("version", { length: 20 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  date: varchar("date", { length: 50 }).notNull(), // e.g. "February 27, 2026"
  type: mysqlEnum("type", ["new", "improved", "fix"]).default("new").notNull(),
  description: text("description").notNull(),
  published: int("published").default(1).notNull(), // 0 = draft, 1 = published
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ChangelogEntry = typeof changelogEntries.$inferSelect;
export type InsertChangelogEntry = typeof changelogEntries.$inferInsert;

/**
 * Blog posts table
 * Stores all blog articles — managed from the admin dashboard
 * Replaces the hardcoded ARTICLES array in BlogPost.tsx
 */
export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 500 }).notNull(),
  excerpt: text("excerpt").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  author: varchar("author", { length: 255 }).default("Startup Anthology").notNull(),
  content: text("content").notNull(),
  readTime: varchar("readTime", { length: 50 }).default("5 min read").notNull(),
  publishedAt: varchar("publishedAt", { length: 50 }).notNull(), // e.g. "February 24, 2026"
  published: int("published").default(1).notNull(), // 0 = draft, 1 = published
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;
