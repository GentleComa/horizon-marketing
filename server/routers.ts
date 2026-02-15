import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import axios from "axios";
import { recordPdfDownload } from "./db";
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
});

export type AppRouter = typeof appRouter;
