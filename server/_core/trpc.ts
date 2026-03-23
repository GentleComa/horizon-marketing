import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from "@shared/const";
import { initTRPC, TRPCError } from "@trpc/server";
import { ZodError } from "zod";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { logger } from "./logger";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    // Log unexpected errors for debugging. Skip routine auth rejections (UNAUTHORIZED /
    // FORBIDDEN) — those are expected and would pollute the logs.
    const isRoutineAuth =
      error.code === "UNAUTHORIZED" || error.code === "FORBIDDEN";
    if (!isRoutineAuth) {
      logger.error({ err: error.cause ?? error }, "[tRPC Error]");
    }

    // ZodError: return field-level validation messages so the client can display them
    if (error.cause instanceof ZodError) {
      return {
        ...shape,
        data: {
          ...shape.data,
          zodError: error.cause.flatten(),
        },
      };
    }

    // TRPCError: these are intentionally user-facing — return the message as-is
    if (error.cause instanceof TRPCError || error instanceof TRPCError) {
      return shape;
    }

    // All other errors: sanitize in production
    if (process.env.NODE_ENV === "production") {
      return {
        ...shape,
        message: "An unexpected error occurred",
        data: {
          ...shape.data,
          stack: undefined,
        },
      };
    }

    // Development: return the full error message
    return shape;
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

const MFA_GRACE_WINDOW_MS = 30 * 60 * 1000; // 30 minutes

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    // Server-side MFA grace window enforcement.
    // mfaVerifiedAt is the timestamp of the last successful MFA verification,
    // stored in the DB and loaded into ctx.user on every request.
    if (ctx.user.mfaEnabled) {
      const lastVerified = ctx.user.mfaVerifiedAt;
      if (
        !lastVerified ||
        Date.now() - lastVerified.getTime() > MFA_GRACE_WINDOW_MS
      ) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "MFA verification required",
        });
      }
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  })
);
