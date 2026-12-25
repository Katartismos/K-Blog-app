/**
 * ARCHIVED — Transactional Email Helper (Resend REST API)
 *
 * Deferred until a custom sending domain is registered on Resend.
 * Uncomment this module and wire it back into `lib/auth.ts` when enabling
 * Better Auth email/password verification in production.
 */

/*
export interface SendVerificationEmailParams {
  to: string;
  name?: string | null;
  url: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendVerificationEmail({
  to,
  name,
  url,
}: SendVerificationEmailParams): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "K-Blog <onboarding@resend.dev>";
  const safeName = escapeHtml(name?.trim() || "Reader");
  const safeUrl = escapeHtml(url);

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `\n[K-Blog Email Verification - Dev Fallback]\nTo: ${to}\nVerify URL: ${url}\n`,
      );
      return;
    }
    throw new Error(
      "RESEND_API_KEY is not configured; unable to send verification email.",
    );
  }

  const subject = "Verify your K-Blog email address";
  const text = [
    `Hi ${name?.trim() || "Reader"},`,
    "",
    "Please verify your email address to activate your K-Blog account and publish posts:",
    url,
    "",
    "If you did not create this account, you can safely ignore this email.",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#f3f1ed;font-family:Arial,sans-serif;color:#1c1917;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #e7e5e4;overflow:hidden;">
      <tr>
        <td style="padding:28px 32px;">
          <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#1c1917;">Verify your email address</h1>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#44403c;">Hi ${safeName},</p>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#44403c;">Click the button below to verify your email address and activate your K-Blog account.</p>
          <p style="margin:0 0 24px;">
            <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;background-color:#b45309;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;border-radius:10px;">Verify email</a>
          </p>
          <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#78716c;">Or copy and paste this link into your browser:</p>
          <p style="margin:0 0 24px;font-size:12px;line-height:1.5;word-break:break-all;color:#b45309;">${safeUrl}</p>
          <p style="margin:0;font-size:12px;line-height:1.5;color:#a8a29e;">If you did not create a K-Blog account, you can safely ignore this email.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    const details = await res.text().catch(() => "");
    throw new Error(
      `Failed to send verification email via Resend (${res.status}): ${details}`,
    );
  }
}
*/
export {};
