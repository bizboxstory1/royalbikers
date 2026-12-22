import "server-only";

/** A value from the environment, or null when it is missing or still a placeholder. */
const env = (name: string) => {
  const v = process.env[name]?.trim();
  return v && !/your_|example\.com/.test(v) ? v : null;
};

export const emailReady = () => Boolean(env("RESEND_API_KEY") && env("EMAIL_FROM"));
/** Where new enquiries go. Several addresses can be separated by commas. */
export const teamEmails = () => (env("ENQUIRY_EMAIL") ?? "").split(",").map((s) => s.trim()).filter(Boolean);

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Sends one email through Resend. Throws when it is not accepted. */
export async function sendEmail(mail: { to: string[]; subject: string; html: string; text: string; replyTo?: string[] }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env("EMAIL_FROM"), to: mail.to, subject: mail.subject, html: mail.html, text: mail.text, reply_to: mail.replyTo }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Email not accepted (${res.status}): ${(await res.text()).slice(0, 300)}`);
}
