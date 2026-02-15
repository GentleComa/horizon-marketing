import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import axios from "axios";
import { recordPdfDownload, recordPageView, updatePageViewTime, recordContactFormSubmission } from "./db";
import { METHODOLOGY_PDF_URL } from "../shared/const";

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

  analytics: router({
    trackPageView: publicProcedure
      .input(
        z.object({
          sessionId: z.string(),
          path: z.string(),
          referrer: z.string().optional(),
          userAgent: z.string().optional(),
          experimentId: z.number().optional(),
          variantId: z.number().optional(),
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
          pageViewId: z.number(),
          timeOnPage: z.number(),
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
          name: z.string().max(255),
          email: z.string().email().max(320),
          message: z.string().max(5000),
          experimentId: z.number().optional(),
          variantId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await recordContactFormSubmission({
          sessionId: input.sessionId,
          name: input.name,
          email: input.email,
          message: input.message,
          experimentId: input.experimentId,
          variantId: input.variantId,
        });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
