import { publicProcedure, adminProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  listPublishedBlogPosts,
  getBlogPostBySlug,
  getRelatedBlogPosts,
  listAllBlogPosts,
  getBlogPostById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from "../db";

function calcReadTime(html: string): string {
  const text = html.replace(/<[^>]+>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export const blogRouter = router({
  list: publicProcedure.query(async () => {
    try {
      return await listPublishedBlogPosts();
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to load blog posts. Please try again.",
      });
    }
  }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string().min(1).max(255) }))
    .query(async ({ input }) => {
      try {
        return await getBlogPostBySlug(input.slug);
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to load blog post. Please try again.",
        });
      }
    }),

  getRelated: publicProcedure
    .input(
      z.object({
        slug: z.string().min(1).max(255),
        category: z.string().min(1).max(255),
        limit: z.number().int().min(1).max(5).default(3),
      })
    )
    .query(async ({ input }) => {
      try {
        return await getRelatedBlogPosts(
          input.slug,
          input.category,
          input.limit
        );
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to load related posts. Please try again.",
        });
      }
    }),

  listAll: adminProcedure.query(async () => {
    try {
      return await listAllBlogPosts();
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database error. Please try again later.",
      });
    }
  }),

  getById: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ input }) => {
      try {
        const post = await getBlogPostById(input.id);
        if (!post) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Blog post not found.",
          });
        }
        return post;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database error. Please try again later.",
        });
      }
    }),

  create: adminProcedure
    .input(
      z.object({
        // slug is auto-generated server-side from title if omitted/empty
        slug: z
          .string()
          .max(255)
          .regex(
            /^[a-z0-9-]*$/,
            "Slug must be lowercase letters, numbers, and hyphens only"
          )
          .optional(),
        title: z.string().min(1).max(500),
        subtitle: z.string().max(500).nullable().optional(),
        // excerpt and category are not required for drafts
        excerpt: z.string().max(1000).optional(),
        category: z.string().max(100).optional(),
        author: z.string().max(255).default("Startup Anthology"),
        content: z.string(),
        publishedAt: z.string().min(1).max(50).optional(),
        published: z.boolean().default(false),
        status: z.enum(["draft", "published", "scheduled"]).default("draft"),
        featuredImage: z.string().url().max(2048).nullable().optional(),
        metaTitle: z.string().max(255).nullable().optional(),
        metaDescription: z.string().max(500).nullable().optional(),
        targetKeyword: z.string().max(255).nullable().optional(),
        scheduledAt: z.date().nullable().optional(),
        publishedDate: z.date().nullable().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const readTime = calcReadTime(input.content ?? "");
        const publishedAt =
          input.publishedAt ??
          new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });
        const publishedDate =
          input.status === "published"
            ? (input.publishedDate ?? new Date())
            : (input.publishedDate ?? null);
        // Auto-generate slug from title if not provided
        const slug =
          input.slug?.trim() ||
          input.title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-")
            .slice(0, 200) ||
          `draft-${Date.now()}`;
        const result = await createBlogPost({
          slug,
          title: input.title,
          subtitle: input.subtitle ?? null,
          excerpt: input.excerpt ?? "",
          category: input.category ?? "",
          author: input.author,
          content: input.content,
          readTime,
          publishedAt,
          published: input.published,
          status: input.status,
          featuredImage: input.featuredImage ?? null,
          metaTitle: input.metaTitle ?? null,
          metaDescription: input.metaDescription ?? null,
          targetKeyword: input.targetKeyword ?? null,
          scheduledAt: input.scheduledAt ?? null,
          publishedDate,
        });
        return result;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create post. Please try again.",
        });
      }
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number().int(),
        slug: z
          .string()
          .max(255)
          .regex(
            /^[a-z0-9-]*$/,
            "Slug must be lowercase letters, numbers, and hyphens only"
          )
          .optional(),
        title: z.string().min(1).max(500).optional(),
        subtitle: z.string().max(500).nullable().optional(),
        excerpt: z.string().max(1000).optional(),
        category: z.string().max(100).optional(),
        author: z.string().max(255).optional(),
        content: z.string().optional(),
        publishedAt: z.string().min(1).max(50).optional(),
        published: z.boolean().optional(),
        status: z.enum(["draft", "published", "scheduled"]).optional(),
        featuredImage: z.string().url().max(2048).nullable().optional(),
        metaTitle: z.string().max(255).nullable().optional(),
        metaDescription: z.string().max(500).nullable().optional(),
        targetKeyword: z.string().max(255).nullable().optional(),
        scheduledAt: z.date().nullable().optional(),
        publishedDate: z.date().nullable().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { id, content, status, publishedDate, ...rest } = input;
        const updateData: Parameters<typeof updateBlogPost>[1] = { ...rest };
        if (content !== undefined) {
          updateData.content = content;
          updateData.readTime = calcReadTime(content);
        }
        if (status !== undefined) {
          updateData.status = status;
          if (status === "published" && publishedDate === undefined) {
            updateData.publishedDate = new Date();
          } else {
            updateData.publishedDate = publishedDate ?? null;
          }
        } else if (publishedDate !== undefined) {
          updateData.publishedDate = publishedDate ?? null;
        }
        return await updateBlogPost(id, updateData);
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update post. Please try again.",
        });
      }
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input }) => {
      try {
        return await deleteBlogPost(input.id);
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete post. Please try again.",
        });
      }
    }),
});
