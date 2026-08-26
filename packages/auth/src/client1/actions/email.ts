import nodemailer from "nodemailer";
import { config } from "@paprflare/core/client1";

/**
 * SMTP transport singleton — same hot-reload-safe pattern as the
 * Prisma client, so Next.js dev mode doesn't spawn a new transport
 * (and new TCP connection pool) on every file save.
 */
const globalForMailer = globalThis as unknown as {
  mailer: nodemailer.Transporter | undefined;
};

export const mailer =
  globalForMailer.mailer ??
  nodemailer.createTransport({
    host: config.env.smtp.host,
    port: config.env.smtp.port,
    secure: config.env.smtp.port === 465, // true for 465, false for 587/25 (STARTTLS)
    auth: {
      user: config.env.smtp.user,
      pass: config.env.smtp.password,
    },
  });

if (process.env.NODE_ENV !== "production") globalForMailer.mailer = mailer;

const FROM_ADDRESS = config.env.smtp.fromAddress;

// ============================================================
// VERIFICATION EMAIL (used by Better Auth's emailVerification hook)
// ============================================================

export async function sendVerificationEmail(params: {
  to: string;
  verifyUrl: string;
}) {
  await mailer.sendMail({
    from: FROM_ADDRESS,
    to: params.to,
    subject: "Verify your email",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Verify your email</h2>
        <p>Click the button below to verify your email address.</p>
        <a href="${params.verifyUrl}"
           style="display:inline-block;padding:12px 24px;background:#111;color:#fff;
                  text-decoration:none;border-radius:6px;margin:16px 0;">
          Verify email
        </a>
        <p style="color:#666;font-size:13px;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

// ============================================================
// PASSWORD RESET EMAIL (wire up if/when you enable it)
// ============================================================

export async function sendPasswordResetEmail(params: {
  to: string;
  resetUrl: string;
}) {
  await mailer.sendMail({
    from: FROM_ADDRESS,
    to: params.to,
    subject: "Reset your password",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Reset your password</h2>
        <p>Click the button below to choose a new password. This link expires shortly.</p>
        <a href="${params.resetUrl}"
           style="display:inline-block;padding:12px 24px;background:#111;color:#fff;
                  text-decoration:none;border-radius:6px;margin:16px 0;">
          Reset password
        </a>
        <p style="color:#666;font-size:13px;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

// ============================================================
// ARTISAN APPLICATION EMAILS
// ============================================================

export async function sendArtisanApplicationReceivedEmail(params: {
  to: string;
  name: string;
}) {
  await mailer.sendMail({
    from: FROM_ADDRESS,
    to: params.to,
    subject: "We received your artisan application",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Thanks for applying, ${params.name}</h2>
        <p>We've received your application to become an artisan on our store.
           Our team will review it and get back to you shortly.</p>
      </div>
    `,
  });
}

export async function sendArtisanApplicationApprovedEmail(params: {
  to: string;
  name: string;
}) {
  await mailer.sendMail({
    from: FROM_ADDRESS,
    to: params.to,
    subject: "Your artisan application was approved",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Congratulations, ${params.name}!</h2>
        <p>Your artisan application has been approved. You can now sign in
           and start listing products.</p>
      </div>
    `,
  });
}

export async function sendArtisanApplicationRejectedEmail(params: {
  to: string;
  name: string;
  reason?: string;
}) {
  await mailer.sendMail({
    from: FROM_ADDRESS,
    to: params.to,
    subject: "Update on your artisan application",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Hi ${params.name},</h2>
        <p>Thanks for your interest in becoming an artisan with us.
           After review, we're not able to approve your application at this time.</p>
        ${params.reason ? `<p><strong>Reason:</strong> ${params.reason}</p>` : ""}
      </div>
    `,
  });
}
