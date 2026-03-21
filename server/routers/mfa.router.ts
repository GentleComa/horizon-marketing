import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  getUserById,
  getDecryptedMfaSecret,
  saveMfaSecret,
  enableMfa,
  disableMfa,
  updateMfaVerifiedAt,
} from "../db";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

export const mfaRouter = router({
  status: protectedProcedure.query(async ({ ctx }) => {
    const user = await getUserById(ctx.user.id);
    if (!user)
      throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
    return {
      mfaEnabled: user.mfaEnabled,
      mfaVerifiedAt: user.mfaVerifiedAt,
    };
  }),

  setup: protectedProcedure.mutation(async ({ ctx }) => {
    const user = await getUserById(ctx.user.id);
    if (!user)
      throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

    const totp = new OTPAuth.TOTP({
      issuer: "Horizon Admin",
      label: user.email || user.name || String(user.id),
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret: new OTPAuth.Secret({ size: 20 }),
    });

    await saveMfaSecret(user.id, totp.secret.base32);

    const otpauthUrl = totp.toString();
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    return {
      secret: totp.secret.base32,
      qrCode: qrCodeDataUrl,
      otpauthUrl,
    };
  }),

  verify: protectedProcedure
    .input(z.object({ code: z.string().length(6, "Code must be 6 digits") }))
    .mutation(async ({ ctx, input }) => {
      const user = await getUserById(ctx.user.id);
      if (!user) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "MFA not set up. Please start setup first.",
        });
      }

      const plainSecret = await getDecryptedMfaSecret(ctx.user.id);
      if (!plainSecret) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "MFA not set up. Please start setup first.",
        });
      }

      const totp = new OTPAuth.TOTP({
        issuer: "Horizon Admin",
        label: user.email || user.name || String(user.id),
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: OTPAuth.Secret.fromBase32(plainSecret),
      });

      const delta = totp.validate({ token: input.code, window: 1 });
      if (delta === null) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid verification code. Please try again.",
        });
      }

      await enableMfa(user.id);
      return { success: true };
    }),

  verifySession: protectedProcedure
    .input(z.object({ code: z.string().length(6, "Code must be 6 digits") }))
    .mutation(async ({ ctx, input }) => {
      const user = await getUserById(ctx.user.id);
      if (!user || !user.mfaEnabled) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "MFA is not enabled for this account.",
        });
      }

      const plainSecret = await getDecryptedMfaSecret(ctx.user.id);
      if (!plainSecret) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "MFA is not enabled for this account.",
        });
      }

      const totp = new OTPAuth.TOTP({
        issuer: "Horizon Admin",
        label: user.email || user.name || String(user.id),
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: OTPAuth.Secret.fromBase32(plainSecret),
      });

      const delta = totp.validate({ token: input.code, window: 1 });
      if (delta === null) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid verification code.",
        });
      }

      await updateMfaVerifiedAt(user.id);
      return { success: true, verifiedAt: new Date() };
    }),

  disable: protectedProcedure
    .input(z.object({ code: z.string().length(6, "Code must be 6 digits") }))
    .mutation(async ({ ctx, input }) => {
      const user = await getUserById(ctx.user.id);
      if (!user || !user.mfaEnabled) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "MFA is not enabled.",
        });
      }

      const plainSecret = await getDecryptedMfaSecret(ctx.user.id);
      if (!plainSecret) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "MFA is not enabled.",
        });
      }

      const totp = new OTPAuth.TOTP({
        issuer: "Horizon Admin",
        label: user.email || user.name || String(user.id),
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: OTPAuth.Secret.fromBase32(plainSecret),
      });

      const delta = totp.validate({ token: input.code, window: 1 });
      if (delta === null) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid code. MFA not disabled.",
        });
      }

      await disableMfa(user.id);
      return { success: true };
    }),
});
