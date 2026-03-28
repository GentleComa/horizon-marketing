import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import { eq } from "drizzle-orm";

export const siteContentRouter = router({
  getByPage: publicProcedure
    .input(z.object({ page: z.string().min(1).max(100) }))
    .query(async ({ input }) => {
      const { getDb } = await import("../db");
      const db = await getDb();
      if (!db) return {} as Record<string, string>;
      try {
        const { siteContent } = await import("../../drizzle/schema");
        const rows = await db
          .select({ key: siteContent.key, value: siteContent.value })
          .from(siteContent)
          .where(eq(siteContent.page, input.page));
        return rows.reduce<Record<string, string>>((acc, row) => {
          acc[row.key] = row.value;
          return acc;
        }, {});
      } catch {
        return {} as Record<string, string>;
      }
    }),
});
