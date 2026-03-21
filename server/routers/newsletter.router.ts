import { publicProcedure, adminProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { eq } from "drizzle-orm";

export const newsletterRouter = router({
  listSubscribers: adminProcedure.query(async () => {
    const { getDb } = await import("../db");
    const db = await getDb();
    if (!db)
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    const { newsletterSubscribers } = await import("../../drizzle/schema");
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
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });

      const { newsletterSubscribers } = await import("../../drizzle/schema");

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
});
