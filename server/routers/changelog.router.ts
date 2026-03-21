import { publicProcedure, adminProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";

export const changelogRouter = router({
  list: publicProcedure.query(async () => {
    const { getDb } = await import("../db");
    const db = await getDb();
    if (!db) return [];
    const { changelogEntries } = await import("../../drizzle/schema");
    const rows = await db
      .select()
      .from(changelogEntries)
      .where(eq(changelogEntries.published, true))
      .orderBy(desc(changelogEntries.createdAt));
    return rows;
  }),

  listAll: adminProcedure.query(async () => {
    const { getDb } = await import("../db");
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    const { changelogEntries } = await import("../../drizzle/schema");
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
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { changelogEntries } = await import("../../drizzle/schema");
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
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { changelogEntries } = await import("../../drizzle/schema");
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
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { changelogEntries } = await import("../../drizzle/schema");
      await db
        .delete(changelogEntries)
        .where(eq(changelogEntries.id, input.id));
      return { success: true };
    }),
});
