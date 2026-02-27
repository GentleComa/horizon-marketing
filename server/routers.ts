import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import axios from "axios";
import {
  recordPdfDownload, recordPageView, updatePageViewTime, recordContactFormSubmission,
  getAllUsers, updateUserRole, saveMfaSecret, enableMfa, disableMfa,
  updateMfaVerifiedAt, getUserById,
  getAllPdfDownloads, getAllContactSubmissions, getAllPageViews,
  listExperiments, createExperiment, toggleExperimentStatus, deleteExperiment,
} from "./db";
import { METHODOLOGY_PDF_URL } from "../shared/const";
import { eq } from "drizzle-orm";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  pdf: router({
    requestDownload: publicProcedure
      .input(
        z.object({
          email: z.string()
            .email("Please enter a valid email address")
            .max(320, "Email address is too long")
            .refine(
              (email) => {
                // Block common disposable email domains
                const disposableDomains = [
                  'tempmail.com',
                  '10minutemail.com',
                  'guerrillamail.com',
                  'mailinator.com',
                  'throwaway.email',
                  'temp-mail.org',
                ];
                const domain = email.split('@')[1]?.toLowerCase();
                return !disposableDomains.includes(domain);
              },
              { message: "Please use a valid business or personal email" }
            ),
          name: z.string()
            .max(255, "Name is too long")
            .regex(/^[a-zA-Z\s'-]+$/, "Name contains invalid characters")
            .optional()
            .transform(val => val?.trim()),
          company: z.string()
            .max(255, "Company name is too long")
            .optional()
            .transform(val => val?.trim()),
          captchaToken: z.string().min(1, "CAPTCHA verification is required"),
        })
      )
      .mutation(async ({ input }) => {
        // Verify hCaptcha token
        try {
          const verifyResponse = await axios.post(
            'https://hcaptcha.com/siteverify',
            new URLSearchParams({
              secret: process.env.HCAPTCHA_SECRET_KEY!,
              response: input.captchaToken,
            }),
            {
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
              },
            }
          );

          if (!verifyResponse.data.success) {
            throw new TRPCError({
              code: 'BAD_REQUEST',
              message: 'CAPTCHA verification failed. Please try again.',
            });
          }
        } catch (error) {
          if (error instanceof TRPCError) {
            throw error;
          }
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to verify CAPTCHA. Please try again.',
          });
        }

        // Record download
        await recordPdfDownload({
          email: input.email.toLowerCase().trim(),
          name: input.name,
          company: input.company,
        });
        
        return {
          success: true,
          downloadUrl: METHODOLOGY_PDF_URL,
        };
      }),
  }),

  // ─── MFA ───
  mfa: router({
    /** Get MFA status for the current user */
    status: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      return {
        mfaEnabled: user.mfaEnabled === 1,
        mfaVerifiedAt: user.mfaVerifiedAt,
      };
    }),

    /** Generate a new TOTP secret and QR code for enrollment */
    setup: protectedProcedure.mutation(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      // Generate a new TOTP secret
      const totp = new OTPAuth.TOTP({
        issuer: "Horizon Admin",
        label: user.email || user.name || user.openId,
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: new OTPAuth.Secret({ size: 20 }),
      });

      // Save the secret to the database (not yet enabled)
      await saveMfaSecret(user.id, totp.secret.base32);

      // Generate QR code as data URL
      const otpauthUrl = totp.toString();
      const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

      return {
        secret: totp.secret.base32,
        qrCode: qrCodeDataUrl,
        otpauthUrl,
      };
    }),

    /** Verify a TOTP code and enable MFA */
    verify: protectedProcedure
      .input(z.object({ code: z.string().length(6, "Code must be 6 digits") }))
      .mutation(async ({ ctx, input }) => {
        const user = await getUserById(ctx.user.id);
        if (!user || !user.mfaSecret) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "MFA not set up. Please start setup first." });
        }

        const totp = new OTPAuth.TOTP({
          issuer: "Horizon Admin",
          label: user.email || user.name || user.openId,
          algorithm: "SHA1",
          digits: 6,
          period: 30,
          secret: OTPAuth.Secret.fromBase32(user.mfaSecret),
        });

        const delta = totp.validate({ token: input.code, window: 1 });
        if (delta === null) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid verification code. Please try again." });
        }

        // Enable MFA
        await enableMfa(user.id);
        return { success: true };
      }),

    /** Verify MFA code for admin dashboard access (session gate) */
    verifySession: protectedProcedure
      .input(z.object({ code: z.string().length(6, "Code must be 6 digits") }))
      .mutation(async ({ ctx, input }) => {
        const user = await getUserById(ctx.user.id);
        if (!user || !user.mfaSecret || user.mfaEnabled !== 1) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "MFA is not enabled for this account." });
        }

        const totp = new OTPAuth.TOTP({
          issuer: "Horizon Admin",
          label: user.email || user.name || user.openId,
          algorithm: "SHA1",
          digits: 6,
          period: 30,
          secret: OTPAuth.Secret.fromBase32(user.mfaSecret),
        });

        const delta = totp.validate({ token: input.code, window: 1 });
        if (delta === null) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid verification code." });
        }

        // Update verified timestamp
        await updateMfaVerifiedAt(user.id);
        return { success: true, verifiedAt: new Date() };
      }),

    /** Disable MFA (requires current TOTP code for security) */
    disable: protectedProcedure
      .input(z.object({ code: z.string().length(6, "Code must be 6 digits") }))
      .mutation(async ({ ctx, input }) => {
        const user = await getUserById(ctx.user.id);
        if (!user || !user.mfaSecret || user.mfaEnabled !== 1) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "MFA is not enabled." });
        }

        const totp = new OTPAuth.TOTP({
          issuer: "Horizon Admin",
          label: user.email || user.name || user.openId,
          algorithm: "SHA1",
          digits: 6,
          period: 30,
          secret: OTPAuth.Secret.fromBase32(user.mfaSecret),
        });

        const delta = totp.validate({ token: input.code, window: 1 });
        if (delta === null) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid code. MFA not disabled." });
        }

        await disableMfa(user.id);
        return { success: true };
      }),
  }),

  // ─── ADMIN USER MANAGEMENT & CONTENT ───
  admin: router({
    /** List all users */
    listUsers: adminProcedure.query(async () => {
      return await getAllUsers();
    }),

    /** Promote a user to admin */
    promoteUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (input.userId === ctx.user.id) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot modify your own role." });
        }
        await updateUserRole(input.userId, "admin");
        return { success: true };
      }),

    /** Demote an admin to regular user */
    demoteUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (input.userId === ctx.user.id) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot demote yourself." });
        }
        await updateUserRole(input.userId, "user");
        // Also disable MFA when demoting
        await disableMfa(input.userId);
        return { success: true };
      }),

    /** List all content items */
    listContent: adminProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return [];
      try {
        const { siteContent } = await import("../drizzle/schema");
        return await db.select().from(siteContent);
      } catch {
        return [];
      }
    }),

    /** Create a content item */
    createContent: adminProcedure
      .input(z.object({
        key: z.string().min(1).max(255),
        type: z.enum(["text", "image", "html"]),
        page: z.string().min(1).max(100),
        section: z.string().max(255),
        value: z.string(),
        label: z.string().min(1).max(255),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
        const { siteContent } = await import("../drizzle/schema");
        const [result] = await db.insert(siteContent).values({
          key: input.key,
          type: input.type,
          page: input.page,
          section: input.section,
          value: input.value,
          label: input.label,
        });
        return { id: result.insertId };
      }),

    /** Update a content item */
    updateContent: adminProcedure
      .input(z.object({
        id: z.number(),
        value: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
        const { siteContent } = await import("../drizzle/schema");
        await db.update(siteContent).set({ value: input.value }).where(eq(siteContent.id, input.id));
        return { success: true };
      }),

    /** Delete a content item */
    deleteContent: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
        const { siteContent } = await import("../drizzle/schema");
        await db.delete(siteContent).where(eq(siteContent.id, input.id));
        return { success: true };
      }),
  }),

  analytics: router({
    /** Get all PDF downloads for admin analytics */
    pdfDownloads: adminProcedure.query(async () => {
      return await getAllPdfDownloads();
    }),

    /** Get all contact form submissions for admin analytics */
    contactSubmissions: adminProcedure.query(async () => {
      return await getAllContactSubmissions();
    }),

    /** Get all page views for admin analytics */
    pageViews: adminProcedure.query(async () => {
      return await getAllPageViews();
    }),

    /** List all experiments with variants and stats */
    listExperiments: adminProcedure.query(async () => {
      return await listExperiments();
    }),

    /** Create a new A/B experiment */
    createExperiment: adminProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        page: z.string().min(1).max(500),
        variantAName: z.string().min(1).max(255),
        variantBName: z.string().min(1).max(255),
      }))
      .mutation(async ({ input }) => {
        return await createExperiment(input);
      }),

    /** Toggle experiment status */
    toggleExperiment: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["active", "paused", "running", "completed"]),
      }))
      .mutation(async ({ input }) => {
        return await toggleExperimentStatus(input.id, input.status);
      }),

    /** Delete an experiment */
    deleteExperiment: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await deleteExperiment(input.id);
      }),

    trackPageView: publicProcedure
      .input(
        z.object({
          sessionId: z.string().max(128),
          path: z.string().max(2048),
          referrer: z.string().max(2048).optional(),
          userAgent: z.string().max(512).optional(),
          experimentId: z.number().int().positive().optional(),
          variantId: z.number().int().positive().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await recordPageView({
          sessionId: input.sessionId,
          userId: ctx.user?.openId,
          path: input.path,
          referrer: input.referrer,
          userAgent: input.userAgent,
          experimentId: input.experimentId,
          variantId: input.variantId,
        });
        
        return {
          success: true,
          pageViewId: result?.[0]?.insertId || 0,
        };
      }),

    updateTimeOnPage: publicProcedure
      .input(
        z.object({
          pageViewId: z.number().int().positive(),
          timeOnPage: z.number().min(0).max(86400), // max 24 hours in seconds
        })
      )
      .mutation(async ({ input }) => {
        await updatePageViewTime(input.pageViewId, input.timeOnPage);
        return { success: true };
      }),

    submitContactForm: publicProcedure
      .input(
        z.object({
          sessionId: z.string().optional(),
          name: z.string().min(1, "Name is required").max(255),
          email: z.string().email("Please enter a valid email").max(320),
          message: z.string().min(1, "Message is required").max(5000),
          topic: z.enum(["demo_request", "pricing_question", "contractor_construction", "partnership", "support", "feedback", "other"]).default("other"),
          company: z.string().max(255).optional(),
          phone: z.string().max(50).optional(),
          captchaToken: z.string().min(1, "CAPTCHA verification is required"),
          experimentId: z.number().optional(),
          variantId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Verify hCaptcha token
        try {
          const verifyResponse = await axios.post(
            'https://hcaptcha.com/siteverify',
            new URLSearchParams({
              secret: process.env.HCAPTCHA_SECRET_KEY!,
              response: input.captchaToken,
            }),
            {
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            }
          );
          if (!verifyResponse.data.success) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: 'CAPTCHA verification failed. Please try again.' });
          }
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to verify CAPTCHA.' });
        }

        // Record submission
        const result = await recordContactFormSubmission({
          sessionId: input.sessionId,
          name: input.name,
          email: input.email,
          message: input.message,
          topic: input.topic,
          company: input.company,
          phone: input.phone,
          experimentId: input.experimentId,
          variantId: input.variantId,
        });

        // Run automations asynchronously (don't block the response)
        const submissionId = (result as any)?.[0]?.insertId;
        if (submissionId) {
          const { runContactAutomations } = await import("./contactAutomation");
          runContactAutomations({
            id: submissionId,
            name: input.name,
            email: input.email,
            message: input.message,
            topic: input.topic,
            company: input.company,
            phone: input.phone,
          }).catch(err => console.error("[Automation] Background automation error:", err));
        }

        return { success: true };
      }),
  }),

  changelog: router({
    // Public: list published entries
    list: publicProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return [];
      const { changelogEntries } = await import("../drizzle/schema");
      const rows = await db
        .select()
        .from(changelogEntries)
        .where(eq(changelogEntries.published, 1))
        .orderBy(changelogEntries.createdAt);
      return rows;
    }),

    // Admin: list all entries (including drafts)
    listAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { changelogEntries } = await import("../drizzle/schema");
      const rows = await db
        .select()
        .from(changelogEntries)
        .orderBy(changelogEntries.createdAt);
      return rows;
    }),

    // Admin: create entry
    create: protectedProcedure
      .input(z.object({
        version: z.string().min(1).max(20),
        title: z.string().min(1).max(255),
        date: z.string().min(1).max(50),
        type: z.enum(["new", "improved", "fix"]),
        description: z.string().min(1),
        published: z.number().int().min(0).max(1).default(1),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { changelogEntries } = await import("../drizzle/schema");
        await db.insert(changelogEntries).values(input);
        return { success: true };
      }),

    // Admin: update entry
    update: protectedProcedure
      .input(z.object({
        id: z.number().int(),
        version: z.string().min(1).max(20).optional(),
        title: z.string().min(1).max(255).optional(),
        date: z.string().min(1).max(50).optional(),
        type: z.enum(["new", "improved", "fix"]).optional(),
        description: z.string().min(1).optional(),
        published: z.number().int().min(0).max(1).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { changelogEntries } = await import("../drizzle/schema");
        const { id, ...data } = input;
        await db.update(changelogEntries).set(data).where(eq(changelogEntries.id, id));
        return { success: true };
      }),

    // Admin: delete entry
    delete: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { changelogEntries } = await import("../drizzle/schema");
        await db.delete(changelogEntries).where(eq(changelogEntries.id, input.id));
        return { success: true };
      }),
  }),

  blog: router({
    // Public: list published posts (index page)
    list: publicProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return [];
      const { blogPosts } = await import("../drizzle/schema");
      const { desc } = await import("drizzle-orm");
      const rows = await db
        .select({
          id: blogPosts.id,
          slug: blogPosts.slug,
          title: blogPosts.title,
          excerpt: blogPosts.excerpt,
          category: blogPosts.category,
          author: blogPosts.author,
          readTime: blogPosts.readTime,
          publishedAt: blogPosts.publishedAt,
        })
        .from(blogPosts)
        .where(eq(blogPosts.published, 1))
        .orderBy(desc(blogPosts.createdAt));
      return rows;
    }),

    // Public: get single post by slug
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string().min(1).max(255) }))
      .query(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) return null;
        const { blogPosts } = await import("../drizzle/schema");
        const rows = await db
          .select()
          .from(blogPosts)
          .where(eq(blogPosts.slug, input.slug))
          .limit(1);
        const post = rows[0];
        if (!post || post.published !== 1) return null;
        return post;
      }),

    // Public: get related posts (same category, exclude current slug)
    getRelated: publicProcedure
      .input(z.object({ slug: z.string(), category: z.string(), limit: z.number().int().min(1).max(5).default(3) }))
      .query(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) return [];
        const { blogPosts } = await import("../drizzle/schema");
        const { ne, desc } = await import("drizzle-orm");
        const rows = await db
          .select({
            id: blogPosts.id,
            slug: blogPosts.slug,
            title: blogPosts.title,
            excerpt: blogPosts.excerpt,
            category: blogPosts.category,
            readTime: blogPosts.readTime,
            publishedAt: blogPosts.publishedAt,
          })
          .from(blogPosts)
          .where(eq(blogPosts.published, 1))
          .orderBy(desc(blogPosts.createdAt))
          .limit(20);
        return rows
          .filter(p => p.category === input.category && p.slug !== input.slug)
          .slice(0, input.limit);
      }),

    // Admin: list all posts (including drafts)
    listAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { blogPosts } = await import("../drizzle/schema");
      const { desc } = await import("drizzle-orm");
      const rows = await db
        .select()
        .from(blogPosts)
        .orderBy(desc(blogPosts.createdAt));
      return rows;
    }),

    // Admin: create post
    create: protectedProcedure
      .input(z.object({
        slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
        title: z.string().min(1).max(500),
        excerpt: z.string().min(1).max(1000),
        category: z.string().min(1).max(100),
        author: z.string().max(255).default("Startup Anthology"),
        content: z.string().min(1),
        readTime: z.string().max(50).default("5 min read"),
        publishedAt: z.string().min(1).max(50),
        published: z.number().int().min(0).max(1).default(1),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { blogPosts } = await import("../drizzle/schema");
        await db.insert(blogPosts).values(input);
        return { success: true };
      }),

    // Admin: update post
    update: protectedProcedure
      .input(z.object({
        id: z.number().int(),
        slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/).optional(),
        title: z.string().min(1).max(500).optional(),
        excerpt: z.string().min(1).max(1000).optional(),
        category: z.string().min(1).max(100).optional(),
        author: z.string().max(255).optional(),
        content: z.string().min(1).optional(),
        readTime: z.string().max(50).optional(),
        publishedAt: z.string().min(1).max(50).optional(),
        published: z.number().int().min(0).max(1).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { blogPosts } = await import("../drizzle/schema");
        const { id, ...data } = input;
        await db.update(blogPosts).set(data).where(eq(blogPosts.id, id));
        return { success: true };
      }),

    // Admin: delete post
    delete: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { blogPosts } = await import("../drizzle/schema");
        await db.delete(blogPosts).where(eq(blogPosts.id, input.id));
        return { success: true };
      }),
  }),

  newsletter: router({
    listSubscribers: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
        const { newsletterSubscribers } = await import("../drizzle/schema");
        const rows = await db
          .select()
          .from(newsletterSubscribers)
          .orderBy(newsletterSubscribers.createdAt);
        return rows;
      }),

    subscribe: publicProcedure
      .input(z.object({
        email: z.string().email("Please enter a valid email address"),
        source: z.string().default("blog"),
      }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

        const { newsletterSubscribers } = await import("../drizzle/schema");

        // Check if already subscribed
        const existing = await db
          .select()
          .from(newsletterSubscribers)
          .where(eq(newsletterSubscribers.email, input.email.toLowerCase().trim()))
          .limit(1);

        if (existing.length > 0) {
          // Already subscribed — return success silently (no info leak)
          return { success: true, alreadySubscribed: true };
        }

        await db.insert(newsletterSubscribers).values({
          email: input.email.toLowerCase().trim(),
          source: input.source,
        });

        // Notify owner of new subscriber
        const { notifyOwner } = await import("./_core/notification");
        await notifyOwner({
          title: "New Newsletter Subscriber",
          content: `${input.email} subscribed via ${input.source}.`,
        }).catch(() => {});

        return { success: true, alreadySubscribed: false };
      }),
  }),
});

export type AppRouter = typeof appRouter;
