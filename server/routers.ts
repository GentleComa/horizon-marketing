import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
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
          email: z.string().email("Please enter a valid email address"),
          name: z.string().optional(),
          company: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await recordPdfDownload({
          email: input.email,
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
