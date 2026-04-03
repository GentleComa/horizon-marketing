import { z } from "zod";
import { adminProcedure, router } from "../_core/trpc";
import { createShortLink, listShortLinks, deleteShortLink } from "../db";

const slugSchema = z
  .string()
  .min(1)
  .max(50)
  .regex(/^[a-z0-9-]+$/, {
    message: "Slug must be lowercase letters, numbers, and hyphens only",
  });

const destinationSchema = z
  .string()
  .url()
  .refine(
    val =>
      val.startsWith("https://startupanthology.com") ||
      val.startsWith("https://horizon.startupanthology.com"),
    { message: "Destination must be on startupanthology.com" }
  );

export const linksRouter = router({
  list: adminProcedure.query(async () => {
    return await listShortLinks();
  }),

  create: adminProcedure
    .input(
      z.object({
        slug: slugSchema,
        destination: destinationSchema,
        utmSource: z.string().min(1).max(255),
        utmMedium: z.string().min(1).max(255),
        utmCampaign: z.string().min(1).max(255),
        utmContent: z.string().max(255).optional(),
        utmTerm: z.string().max(255).optional(),
      })
    )
    .mutation(async ({ input }) => {
      return await createShortLink(input);
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      await deleteShortLink(input.id);
      return { success: true };
    }),
});
