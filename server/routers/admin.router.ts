import { adminProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { eq } from "drizzle-orm";

export const adminRouter = router({
  /** List all content items */
  listContent: adminProcedure.query(async () => {
    const { getDb } = await import("../db");
    const db = await getDb();
    if (!db) return [];
    try {
      const { siteContent } = await import("../../drizzle/schema");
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
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      const { siteContent } = await import("../../drizzle/schema");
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
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      const { siteContent } = await import("../../drizzle/schema");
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
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      const { siteContent } = await import("../../drizzle/schema");
      await db.delete(siteContent).where(eq(siteContent.id, input.id));
      return { success: true };
    }),
});
