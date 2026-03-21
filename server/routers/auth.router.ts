import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "../_core/cookies";
import { publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import {
  getUserByEmail,
  upsertUser,
  saveResetToken,
  clearResetToken,
  updatePasswordHash,
  deleteRefreshToken,
  deleteAllRefreshTokensForUser,
  getRefreshToken,
} from "../db";
import { createSessionToken, generateRefreshToken } from "../_core/auth";
import { ENV } from "../_core/env";
import { sendPasswordResetEmail } from "../_core/email";
import crypto from "crypto";

export const authRouter = router({
  me: publicProcedure.query(opts => {
    if (!opts.ctx.user) return null;
    // Don't send sensitive fields to the client
    const {
      passwordHash,
      mfaSecret,
      resetToken,
      resetTokenExpiresAt,
      ...safeUser
    } = opts.ctx.user;
    return safeUser;
  }),
  logout: publicProcedure.mutation(async ({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });

    // Revoke the refresh token if present
    const rawRefreshToken = ctx.req.cookies?.["refresh_token"];
    if (rawRefreshToken) {
      try {
        const tokenHash = crypto
          .createHash("sha256")
          .update(rawRefreshToken)
          .digest("hex");
        await deleteRefreshToken(tokenHash);
      } catch {
        // Non-fatal: continue logout even if revocation fails
      }
      ctx.res.clearCookie("refresh_token", { ...cookieOptions, maxAge: 0 });
    }

    return {
      success: true,
    } as const;
  }),
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email().max(320),
        password: z.string().min(8).max(128),
        name: z.string().max(255).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const existing = await getUserByEmail(input.email.toLowerCase().trim());
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "An account with this email already exists",
        });
      }

      const passwordHash = await bcrypt.hash(input.password, 12);
      const role =
        ENV.adminEmail &&
        input.email.toLowerCase() === ENV.adminEmail.toLowerCase()
          ? ("admin" as const)
          : ("user" as const);

      const { id } = await upsertUser({
        email: input.email.toLowerCase().trim(),
        passwordHash,
        name: input.name || null,
        role,
        lastSignedIn: new Date(),
      });

      const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
      const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;
      const sessionToken = await createSessionToken(id, input.email);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: SEVEN_DAYS_MS,
      });

      const rawRefreshToken = await generateRefreshToken(id);
      ctx.res.cookie("refresh_token", rawRefreshToken, {
        ...cookieOptions,
        maxAge: THIRTY_DAYS_SECONDS * 1000,
      });

      return { success: true };
    }),
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email().max(320),
        password: z.string().min(1).max(128),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const user = await getUserByEmail(input.email.toLowerCase().trim());
      if (!user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password",
        });
      }

      const valid = await bcrypt.compare(input.password, user.passwordHash);
      if (!valid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid email or password",
        });
      }

      const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
      const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;
      const sessionToken = await createSessionToken(user.id, user.email);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: SEVEN_DAYS_MS,
      });

      const rawRefreshToken = await generateRefreshToken(user.id);
      ctx.res.cookie("refresh_token", rawRefreshToken, {
        ...cookieOptions,
        maxAge: THIRTY_DAYS_SECONDS * 1000,
      });

      return { success: true };
    }),
  forgotPassword: publicProcedure
    .input(z.object({ email: z.string().email().max(320) }))
    .mutation(async ({ input }) => {
      const user = await getUserByEmail(input.email.toLowerCase().trim());
      // Always return success to prevent email enumeration
      if (!user) return { success: true };

      const token = crypto.randomBytes(32).toString("hex");
      const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await saveResetToken(user.id, hashedToken, expiresAt);

      const resetUrl = `${ENV.siteUrl}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;
      await sendPasswordResetEmail(user.email, resetUrl);

      return { success: true };
    }),
  resetPassword: publicProcedure
    .input(
      z.object({
        email: z.string().email().max(320),
        token: z.string().min(1),
        password: z.string().min(8).max(128),
      })
    )
    .mutation(async ({ input }) => {
      const user = await getUserByEmail(input.email.toLowerCase().trim());
      if (!user || !user.resetToken || !user.resetTokenExpiresAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid or expired reset link",
        });
      }

      if (new Date() > user.resetTokenExpiresAt) {
        await clearResetToken(user.id);
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Reset link has expired. Please request a new one.",
        });
      }

      const hashedToken = crypto
        .createHash("sha256")
        .update(input.token)
        .digest("hex");
      if (hashedToken !== user.resetToken) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid or expired reset link",
        });
      }

      const passwordHash = await bcrypt.hash(input.password, 12);
      await updatePasswordHash(user.id, passwordHash);
      await clearResetToken(user.id);

      // Invalidate all existing sessions for this user
      await deleteAllRefreshTokensForUser(user.id);

      return { success: true };
    }),

  /** Refresh the access token using a valid refresh token cookie */
  refresh: publicProcedure.mutation(async ({ ctx }) => {
    const rawRefreshToken = ctx.req.cookies?.["refresh_token"];
    if (!rawRefreshToken) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "No refresh token provided",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(rawRefreshToken)
      .digest("hex");

    const tokenRow = await getRefreshToken(tokenHash);
    if (!tokenRow || tokenRow.expiresAt < new Date()) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Refresh token is invalid or expired",
      });
    }

    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    const newSessionToken = await createSessionToken(
      tokenRow.user.id,
      tokenRow.user.email
    );
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.cookie(COOKIE_NAME, newSessionToken, {
      ...cookieOptions,
      maxAge: SEVEN_DAYS_MS,
    });

    return { success: true };
  }),
});
