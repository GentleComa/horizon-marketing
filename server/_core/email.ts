import { Resend } from "resend";
import { logger } from "./logger";

let _resend: Resend | null = null;

function getResend() {
  if (!_resend) {
    const key = process.env.RESEND_API_KEY;
    if (!key) {
      logger.warn("[Email] RESEND_API_KEY not set — emails will not be sent");
      return null;
    }
    _resend = new Resend(key);
  }
  return _resend;
}

const FROM_ADDRESS = "Horizon <noreply@startupanthology.com>";

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const resend = getResend();
  if (!resend) {
    logger.info({ to, resetUrl }, "[Email] Would send password reset");
    return;
  }

  await resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject: "Reset your password",
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
        <h2 style="margin: 0 0 16px;">Reset your password</h2>
        <p style="color: #555; line-height: 1.6;">
          We received a request to reset the password for your Horizon account. Click the button below to choose a new password.
        </p>
        <a href="${resetUrl}" style="display: inline-block; margin: 24px 0; padding: 12px 32px; background: #18181b; color: #fff; text-decoration: none; border-radius: 6px; font-weight: 500;">
          Reset Password
        </a>
        <p style="color: #888; font-size: 14px; line-height: 1.6;">
          This link expires in 1 hour. If you didn't request a password reset, you can ignore this email.
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;" />
        <p style="color: #aaa; font-size: 12px;">Horizon by Startup Anthology</p>
      </div>
    `,
  });
}
