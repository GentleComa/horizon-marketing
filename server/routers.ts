import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import {
  publicProcedure,
  protectedProcedure,
  adminProcedure,
  router,
} from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import axios from "axios";
import bcrypt from "bcryptjs";
import {
  recordPdfDownload,
  recordPageView,
  updatePageViewTime,
  recordContactFormSubmission,
  saveMfaSecret,
  enableMfa,
  disableMfa,
  updateMfaVerifiedAt,
  getUserById,
  getDecryptedMfaSecret,
  getUserByEmail,
  getAllPdfDownloads,
  getAllContactSubmissions,
  getAllPageViews,
  listExperiments,
  createExperiment,
  toggleExperimentStatus,
  deleteExperiment,
  upsertUser,
  saveResetToken,
  clearResetToken,
  updatePasswordHash,
  deleteRefreshToken,
  deleteAllRefreshTokensForUser,
  getRefreshToken,
  listPublishedBlogPosts,
  getBlogPostBySlug,
  getRelatedBlogPosts,
  listAllBlogPosts,
  getBlogPostById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from "./db";
import { createSessionToken, generateRefreshToken } from "./_core/auth";
import { ENV } from "./_core/env";
import { sendPasswordResetEmail } from "./_core/email";
import crypto from "crypto";
import { METHODOLOGY_PDF_URL } from "../shared/const";
import { eq, desc } from "drizzle-orm";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

function calcReadTime(html: string): string {
  const text = html.replace(/<[^>]+>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => {
      if (!opts.ctx.user) return null;
      // Don't send sensitive fields to the client
      const {
        passwordHash,
        mfaSecret,
        resetToken,
        resetTokenExpiresAt,
        ...safeUser
      } = opts.ctx.user;
      return safeUser;
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });

      // Revoke the refresh token if present
      const rawRefreshToken = ctx.req.cookies?.["refresh_token"];
      if (rawRefreshToken) {
        try {
          const tokenHash = crypto
            .createHash("sha256")
            .update(rawRefreshToken)
            .digest("hex");
          await deleteRefreshToken(tokenHash);
        } catch {
          // Non-fatal: continue logout even if revocation fails
        }
        ctx.res.clearCookie("refresh_token", { ...cookieOptions, maxAge: 0 });
      }

      return {
        success: true,
      } as const;
    }),
    register: publicProcedure
      .input(
        z.object({
          email: z.string().email().max(320),
          password: z.string().min(8).max(128),
          name: z.string().max(255).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const existing = await getUserByEmail(input.email.toLowerCase().trim());
        if (existing) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "An account with this email already exists",
          });
        }

        const passwordHash = await bcrypt.hash(input.password, 12);
        const role =
          ENV.adminEmail &&
          input.email.toLowerCase() === ENV.adminEmail.toLowerCase()
            ? ("admin" as const)
            : ("user" as const);

        const { id } = await upsertUser({
          email: input.email.toLowerCase().trim(),
          passwordHash,
          name: input.name || null,
          role,
          lastSignedIn: new Date(),
        });

        const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
        const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;
        const sessionToken = await createSessionToken(id, input.email);
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: SEVEN_DAYS_MS,
        });

        const rawRefreshToken = await generateRefreshToken(id);
        ctx.res.cookie("refresh_token", rawRefreshToken, {
          ...cookieOptions,
          maxAge: THIRTY_DAYS_SECONDS * 1000,
        });

        return { success: true };
      }),
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email().max(320),
          password: z.string().min(1).max(128),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const user = await getUserByEmail(input.email.toLowerCase().trim());
        if (!user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }

        const valid = await bcrypt.compare(input.password, user.passwordHash);
        if (!valid) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }

        const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
        const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;
        const sessionToken = await createSessionToken(user.id, user.email);
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: SEVEN_DAYS_MS,
        });

        const rawRefreshToken = await generateRefreshToken(user.id);
        ctx.res.cookie("refresh_token", rawRefreshToken, {
          ...cookieOptions,
          maxAge: THIRTY_DAYS_SECONDS * 1000,
        });

        return { success: true };
      }),
    forgotPassword: publicProcedure
      .input(z.object({ email: z.string().email().max(320) }))
      .mutation(async ({ input }) => {
        const user = await getUserByEmail(input.email.toLowerCase().trim());
        // Always return success to prevent email enumeration
        if (!user) return { success: true };

        const token = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto
          .createHash("sha256")
          .update(token)
          .digest("hex");
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        await saveResetToken(user.id, hashedToken, expiresAt);

        const resetUrl = `${ENV.siteUrl}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;
        await sendPasswordResetEmail(user.email, resetUrl);

        return { success: true };
      }),
    resetPassword: publicProcedure
      .input(
        z.object({
          email: z.string().email().max(320),
          token: z.string().min(1),
          password: z.string().min(8).max(128),
        })
      )
      .mutation(async ({ input }) => {
        const user = await getUserByEmail(input.email.toLowerCase().trim());
        if (!user || !user.resetToken || !user.resetTokenExpiresAt) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid or expired reset link",
          });
        }

        if (new Date() > user.resetTokenExpiresAt) {
          await clearResetToken(user.id);
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Reset link has expired. Please request a new one.",
          });
        }

        const hashedToken = crypto
          .createHash("sha256")
          .update(input.token)
          .digest("hex");
        if (hashedToken !== user.resetToken) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid or expired reset link",
          });
        }

        const passwordHash = await bcrypt.hash(input.password, 12);
        await updatePasswordHash(user.id, passwordHash);
        await clearResetToken(user.id);

        // Invalidate all existing sessions for this user
        await deleteAllRefreshTokensForUser(user.id);

        return { success: true };
      }),

    /** Refresh the access token using a valid refresh token cookie */
    refresh: publicProcedure.mutation(async ({ ctx }) => {
      const rawRefreshToken = ctx.req.cookies?.["refresh_token"];
      if (!rawRefreshToken) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "No refresh token provided",
        });
      }

      const tokenHash = crypto
        .createHash("sha256")
        .update(rawRefreshToken)
        .digest("hex");

      const tokenRow = await getRefreshToken(tokenHash);
      if (!tokenRow || tokenRow.expiresAt < new Date()) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Refresh token is invalid or expired",
        });
      }

      const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
      const newSessionToken = await createSessionToken(
        tokenRow.user.id,
        tokenRow.user.email
      );
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, newSessionToken, {
        ...cookieOptions,
        maxAge: SEVEN_DAYS_MS,
      });

      return { success: true };
    }),
  }),

  pdf: router({
    requestDownload: publicProcedure
      .input(
        z.object({
          email: z
            .string()
            .email("Please enter a valid email address")
            .max(320, "Email address is too long")
            .refine(
              email => {
                const disposableDomains = [
                  "tempmail.com",
                  "10minutemail.com",
                  "guerrillamail.com",
                  "mailinator.com",
                  "throwaway.email",
                  "temp-mail.org",
                ];
                const domain = email.split("@")[1]?.toLowerCase();
                return !disposableDomains.includes(domain);
              },
              { message: "Please use a valid business or personal email" }
            ),
          name: z
            .string()
            .max(255, "Name is too long")
            .regex(/^[a-zA-Z\s'-]+$/, "Name contains invalid characters")
            .optional()
            .transform(val => val?.trim()),
          company: z
            .string()
            .max(255, "Company name is too long")
            .optional()
            .transform(val => val?.trim()),
          captchaToken: z.string().min(1, "CAPTCHA verification is required"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const verifyResponse = await axios.post(
            "https://api.hcaptcha.com/siteverify",
            new URLSearchParams({
              secret: ENV.hcaptchaSecret,
              response: input.captchaToken,
            }),
            {
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
              },
            }
          );

          if (!verifyResponse.data.success) {
            console.error(
              "[hCaptcha] Verification failed:",
              verifyResponse.data["error-codes"]
            );
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "CAPTCHA verification failed. Please try again.",
            });
          }
        } catch (error) {
          if (error instanceof TRPCError) {
            throw error;
          }
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to verify CAPTCHA. Please try again.",
          });
        }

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
    status: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      if (!user)
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      return {
        mfaEnabled: user.mfaEnabled,
        mfaVerifiedAt: user.mfaVerifiedAt,
      };
    }),

    setup: protectedProcedure.mutation(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      if (!user)
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

      const totp = new OTPAuth.TOTP({
        issuer: "Horizon Admin",
        label: user.email || user.name || String(user.id),
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: new OTPAuth.Secret({ size: 20 }),
      });

      await saveMfaSecret(user.id, totp.secret.base32);

      const otpauthUrl = totp.toString();
      const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

      return {
        secret: totp.secret.base32,
        qrCode: qrCodeDataUrl,
        otpauthUrl,
      };
    }),

    verify: protectedProcedure
      .input(z.object({ code: z.string().length(6, "Code must be 6 digits") }))
      .mutation(async ({ ctx, input }) => {
        const user = await getUserById(ctx.user.id);
        if (!user) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "MFA not set up. Please start setup first.",
          });
        }

        const plainSecret = await getDecryptedMfaSecret(ctx.user.id);
        if (!plainSecret) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "MFA not set up. Please start setup first.",
          });
        }

        const totp = new OTPAuth.TOTP({
          issuer: "Horizon Admin",
          label: user.email || user.name || String(user.id),
          algorithm: "SHA1",
          digits: 6,
          period: 30,
          secret: OTPAuth.Secret.fromBase32(plainSecret),
        });

        const delta = totp.validate({ token: input.code, window: 1 });
        if (delta === null) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid verification code. Please try again.",
          });
        }

        await enableMfa(user.id);
        return { success: true };
      }),

    verifySession: protectedProcedure
      .input(z.object({ code: z.string().length(6, "Code must be 6 digits") }))
      .mutation(async ({ ctx, input }) => {
        const user = await getUserById(ctx.user.id);
        if (!user || !user.mfaEnabled) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "MFA is not enabled for this account.",
          });
        }

        const plainSecret = await getDecryptedMfaSecret(ctx.user.id);
        if (!plainSecret) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "MFA is not enabled for this account.",
          });
        }

        const totp = new OTPAuth.TOTP({
          issuer: "Horizon Admin",
          label: user.email || user.name || String(user.id),
          algorithm: "SHA1",
          digits: 6,
          period: 30,
          secret: OTPAuth.Secret.fromBase32(plainSecret),
        });

        const delta = totp.validate({ token: input.code, window: 1 });
        if (delta === null) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid verification code.",
          });
        }

        await updateMfaVerifiedAt(user.id);
        return { success: true, verifiedAt: new Date() };
      }),

    disable: protectedProcedure
      .input(z.object({ code: z.string().length(6, "Code must be 6 digits") }))
      .mutation(async ({ ctx, input }) => {
        const user = await getUserById(ctx.user.id);
        if (!user || !user.mfaEnabled) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "MFA is not enabled.",
          });
        }

        const plainSecret = await getDecryptedMfaSecret(ctx.user.id);
        if (!plainSecret) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "MFA is not enabled.",
          });
        }

        const totp = new OTPAuth.TOTP({
          issuer: "Horizon Admin",
          label: user.email || user.name || String(user.id),
          algorithm: "SHA1",
          digits: 6,
          period: 30,
          secret: OTPAuth.Secret.fromBase32(plainSecret),
        });

        const delta = totp.validate({ token: input.code, window: 1 });
        if (delta === null) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid code. MFA not disabled.",
          });
        }

        await disableMfa(user.id);
        return { success: true };
      }),
  }),

  // ─── ADMIN ───
  admin: router({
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
      .input(
        z.object({
          key: z.string().min(1).max(255),
          type: z.enum(["text", "image", "html"]),
          page: z.string().min(1).max(100),
          section: z.string().max(255),
          value: z.string(),
          label: z.string().min(1).max(255),
        })
      )
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db)
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database not available",
          });
        const { siteContent } = await import("../drizzle/schema");
        const [result] = await db
          .insert(siteContent)
          .values({
            key: input.key,
            type: input.type,
            page: input.page,
            section: input.section,
            value: input.value,
            label: input.label,
          })
          .returning({ id: siteContent.id });
        return { id: result.id };
      }),

    /** Update a content item */
    updateContent: adminProcedure
      .input(
        z.object({
          id: z.number(),
          value: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db)
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database not available",
          });
        const { siteContent } = await import("../drizzle/schema");
        await db
          .update(siteContent)
          .set({ value: input.value, updatedAt: new Date() })
          .where(eq(siteContent.id, input.id));
        return { success: true };
      }),

    /** Delete a content item */
    deleteContent: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db)
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database not available",
          });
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
      .input(
        z.object({
          name: z.string().min(1).max(255),
          page: z.string().min(1).max(500),
          variantAName: z.string().min(1).max(255),
          variantBName: z.string().min(1).max(255),
        })
      )
      .mutation(async ({ input }) => {
        return await createExperiment(input);
      }),

    /** Toggle experiment status */
    toggleExperiment: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["draft", "running", "paused", "completed"]),
        })
      )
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
          userId: ctx.user?.email ?? undefined,
          path: input.path,
          referrer: input.referrer,
          userAgent: input.userAgent,
          experimentId: input.experimentId,
          variantId: input.variantId,
        });

        return {
          success: true,
          pageViewId: result?.id || 0,
        };
      }),

    updateTimeOnPage: publicProcedure
      .input(
        z.object({
          pageViewId: z.number().int().positive(),
          timeOnPage: z.number().min(0).max(86400),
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
          topic: z
            .enum([
              "demo_request",
              "pricing_question",
              "contractor_construction",
              "partnership",
              "support",
              "feedback",
              "other",
            ])
            .default("other"),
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
            "https://api.hcaptcha.com/siteverify",
            new URLSearchParams({
              secret: ENV.hcaptchaSecret,
              response: input.captchaToken,
            }),
            {
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
            }
          );
          if (!verifyResponse.data.success) {
            console.error(
              "[hCaptcha] Verification failed:",
              verifyResponse.data["error-codes"]
            );
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "CAPTCHA verification failed. Please try again.",
            });
          }
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to verify CAPTCHA.",
          });
        }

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

        const submissionId = result?.id;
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
          }).catch(err =>
            console.error("[Automation] Background automation error:", err)
          );
        }

        return { success: true };
      }),
  }),

  changelog: router({
    list: publicProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return [];
      const { changelogEntries } = await import("../drizzle/schema");
      const rows = await db
        .select()
        .from(changelogEntries)
        .where(eq(changelogEntries.published, true))
        .orderBy(desc(changelogEntries.createdAt));
      return rows;
    }),

    listAll: adminProcedure.query(async () => {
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

    create: adminProcedure
      .input(
        z.object({
          version: z.string().min(1).max(20),
          title: z.string().min(1).max(255),
          date: z.string().min(1).max(50),
          type: z.enum(["new", "improved", "fix"]),
          description: z.string().min(1),
          published: z.boolean().default(true),
        })
      )
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { changelogEntries } = await import("../drizzle/schema");
        await db.insert(changelogEntries).values(input);
        return { success: true };
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number().int(),
          version: z.string().min(1).max(20).optional(),
          title: z.string().min(1).max(255).optional(),
          date: z.string().min(1).max(50).optional(),
          type: z.enum(["new", "improved", "fix"]).optional(),
          description: z.string().min(1).optional(),
          published: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { changelogEntries } = await import("../drizzle/schema");
        const { id, ...data } = input;
        await db
          .update(changelogEntries)
          .set({ ...data, updatedAt: new Date() })
          .where(eq(changelogEntries.id, id));
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { changelogEntries } = await import("../drizzle/schema");
        await db
          .delete(changelogEntries)
          .where(eq(changelogEntries.id, input.id));
        return { success: true };
      }),
  }),

  blog: router({
    list: publicProcedure.query(async () => {
      try {
        return await listPublishedBlogPosts();
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to load blog posts. Please try again.",
        });
      }
    }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string().min(1).max(255) }))
      .query(async ({ input }) => {
        try {
          return await getBlogPostBySlug(input.slug);
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to load blog post. Please try again.",
          });
        }
      }),

    getRelated: publicProcedure
      .input(
        z.object({
          slug: z.string().min(1).max(255),
          category: z.string().min(1).max(255),
          limit: z.number().int().min(1).max(5).default(3),
        })
      )
      .query(async ({ input }) => {
        try {
          return await getRelatedBlogPosts(
            input.slug,
            input.category,
            input.limit
          );
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to load related posts. Please try again.",
          });
        }
      }),

    listAll: adminProcedure.query(async () => {
      try {
        return await listAllBlogPosts();
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database error. Please try again later.",
        });
      }
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        try {
          const post = await getBlogPostById(input.id);
          if (!post) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Blog post not found.",
            });
          }
          return post;
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database error. Please try again later.",
          });
        }
      }),

    create: adminProcedure
      .input(
        z.object({
          // slug is auto-generated server-side from title if omitted/empty
          slug: z
            .string()
            .max(255)
            .regex(
              /^[a-z0-9-]*$/,
              "Slug must be lowercase letters, numbers, and hyphens only"
            )
            .optional(),
          title: z.string().min(1).max(500),
          subtitle: z.string().max(500).nullable().optional(),
          // excerpt and category are not required for drafts
          excerpt: z.string().max(1000).optional(),
          category: z.string().max(100).optional(),
          author: z.string().max(255).default("Startup Anthology"),
          content: z.string(),
          publishedAt: z.string().min(1).max(50).optional(),
          published: z.boolean().default(false),
          status: z.enum(["draft", "published", "scheduled"]).default("draft"),
          featuredImage: z.string().url().max(2048).nullable().optional(),
          metaTitle: z.string().max(255).nullable().optional(),
          metaDescription: z.string().max(500).nullable().optional(),
          targetKeyword: z.string().max(255).nullable().optional(),
          scheduledAt: z.date().nullable().optional(),
          publishedDate: z.date().nullable().optional(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const readTime = calcReadTime(input.content ?? "");
          const publishedAt =
            input.publishedAt ??
            new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            });
          const publishedDate =
            input.status === "published"
              ? (input.publishedDate ?? new Date())
              : (input.publishedDate ?? null);
          // Auto-generate slug from title if not provided
          const slug =
            input.slug?.trim() ||
            input.title
              .toLowerCase()
              .replace(/[^a-z0-9\s-]/g, "")
              .trim()
              .replace(/\s+/g, "-")
              .replace(/-+/g, "-")
              .slice(0, 200) ||
            `draft-${Date.now()}`;
          const result = await createBlogPost({
            slug,
            title: input.title,
            subtitle: input.subtitle ?? null,
            excerpt: input.excerpt ?? "",
            category: input.category ?? "",
            author: input.author,
            content: input.content,
            readTime,
            publishedAt,
            published: input.published,
            status: input.status,
            featuredImage: input.featuredImage ?? null,
            metaTitle: input.metaTitle ?? null,
            metaDescription: input.metaDescription ?? null,
            targetKeyword: input.targetKeyword ?? null,
            scheduledAt: input.scheduledAt ?? null,
            publishedDate,
          });
          return result;
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create post. Please try again.",
          });
        }
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number().int(),
          slug: z
            .string()
            .max(255)
            .regex(
              /^[a-z0-9-]*$/,
              "Slug must be lowercase letters, numbers, and hyphens only"
            )
            .optional(),
          title: z.string().min(1).max(500).optional(),
          subtitle: z.string().max(500).nullable().optional(),
          excerpt: z.string().max(1000).optional(),
          category: z.string().max(100).optional(),
          author: z.string().max(255).optional(),
          content: z.string().optional(),
          publishedAt: z.string().min(1).max(50).optional(),
          published: z.boolean().optional(),
          status: z.enum(["draft", "published", "scheduled"]).optional(),
          featuredImage: z.string().url().max(2048).nullable().optional(),
          metaTitle: z.string().max(255).nullable().optional(),
          metaDescription: z.string().max(500).nullable().optional(),
          targetKeyword: z.string().max(255).nullable().optional(),
          scheduledAt: z.date().nullable().optional(),
          publishedDate: z.date().nullable().optional(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const { id, content, status, publishedDate, ...rest } = input;
          const updateData: Parameters<typeof updateBlogPost>[1] = { ...rest };
          if (content !== undefined) {
            updateData.content = content;
            updateData.readTime = calcReadTime(content);
          }
          if (status !== undefined) {
            updateData.status = status;
            if (status === "published" && publishedDate === undefined) {
              updateData.publishedDate = new Date();
            } else {
              updateData.publishedDate = publishedDate ?? null;
            }
          } else if (publishedDate !== undefined) {
            updateData.publishedDate = publishedDate ?? null;
          }
          return await updateBlogPost(id, updateData);
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to update post. Please try again.",
          });
        }
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        try {
          return await deleteBlogPost(input.id);
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to delete post. Please try again.",
          });
        }
      }),
  }),

  newsletter: router({
    listSubscribers: adminProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      const { newsletterSubscribers } = await import("../drizzle/schema");
      const rows = await db
        .select()
        .from(newsletterSubscribers)
        .orderBy(newsletterSubscribers.createdAt);
      return rows;
    }),

    subscribe: publicProcedure
      .input(
        z.object({
          email: z.string().email("Please enter a valid email address"),
          source: z.string().default("blog"),
        })
      )
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db)
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database not available",
          });

        const { newsletterSubscribers } = await import("../drizzle/schema");

        const existing = await db
          .select()
          .from(newsletterSubscribers)
          .where(
            eq(newsletterSubscribers.email, input.email.toLowerCase().trim())
          )
          .limit(1);

        if (existing.length > 0) {
          return { success: true, alreadySubscribed: true };
        }

        await db.insert(newsletterSubscribers).values({
          email: input.email.toLowerCase().trim(),
          source: input.source,
        });

        return { success: true, alreadySubscribed: false };
      }),
  }),
});

export type AppRouter = typeof appRouter;
