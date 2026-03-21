import { publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import axios from "axios";
import { recordPdfDownload } from "../db";
import { ENV } from "../_core/env";
import { METHODOLOGY_PDF_URL } from "../../shared/const";

export const pdfRouter = router({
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
});
