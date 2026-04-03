import { publicProcedure, adminProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import axios from "axios";
import { logger } from "../_core/logger";
import {
  getAllPdfDownloads,
  getAllContactSubmissions,
  listExperiments,
  createExperiment,
  toggleExperimentStatus,
  deleteExperiment,
  recordPageView,
  updatePageViewTime,
  recordContactFormSubmission,
  getPageViewStats,
  getPageViewsTimeSeries,
  getTopPages,
  getTrafficSources,
  getCampaignStats,
} from "../db";
import { ENV } from "../_core/env";

const daysInput = z.object({ days: z.number().min(1).max(365).default(30) });

function sinceDate(days: number): Date {
  return new Date(Date.now() - days * 86_400_000);
}

export const analyticsRouter = router({
  /** Get all PDF downloads for admin analytics */
  pdfDownloads: adminProcedure.query(async () => {
    return await getAllPdfDownloads();
  }),

  /** Get all contact form submissions for admin analytics */
  contactSubmissions: adminProcedure.query(async () => {
    return await getAllContactSubmissions();
  }),

  /** List all experiments with variants and stats */
  listExperiments: adminProcedure.query(async () => {
    return await listExperiments();
  }),

  /** KPI stats: total views, unique visitors, avg time on page */
  pageViewStats: adminProcedure.input(daysInput).query(async ({ input }) => {
    return await getPageViewStats(sinceDate(input.days));
  }),

  /** Daily page view counts for the time-series chart */
  pageViewsTimeSeries: adminProcedure
    .input(daysInput)
    .query(async ({ input }) => {
      return await getPageViewsTimeSeries(sinceDate(input.days));
    }),

  /** Top pages by view count */
  topPages: adminProcedure.input(daysInput).query(async ({ input }) => {
    return await getTopPages(sinceDate(input.days));
  }),

  /** Traffic sources breakdown */
  trafficSources: adminProcedure.input(daysInput).query(async ({ input }) => {
    return await getTrafficSources(sinceDate(input.days));
  }),

  /** Campaign performance (UTM-tagged visits only) */
  campaigns: adminProcedure.input(daysInput).query(async ({ input }) => {
    return await getCampaignStats(sinceDate(input.days));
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
        utmSource: z.string().max(255).optional(),
        utmMedium: z.string().max(255).optional(),
        utmCampaign: z.string().max(255).optional(),
        utmContent: z.string().max(255).optional(),
        utmTerm: z.string().max(255).optional(),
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
        utmSource: input.utmSource,
        utmMedium: input.utmMedium,
        utmCampaign: input.utmCampaign,
        utmContent: input.utmContent,
        utmTerm: input.utmTerm,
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
          logger.error(
            { errorCodes: verifyResponse.data["error-codes"] },
            "[hCaptcha] Verification failed"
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
        const { runContactAutomations } = await import("../contactAutomation");
        runContactAutomations({
          id: submissionId,
          name: input.name,
          email: input.email,
          message: input.message,
          topic: input.topic,
          company: input.company,
          phone: input.phone,
        }).catch(err =>
          logger.error({ err }, "[Automation] Background automation error")
        );
      }

      return { success: true };
    }),
});
