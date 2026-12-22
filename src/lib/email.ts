import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

/** A value from the environment, or null when it is missing or still a placeholder. */
const env = (name: string) => {
  const v = process.env[name]?.trim();
  return v && !/your_|example\.com/.test(v) ? v : null;
};

export const emailReady = () => Boolean(env("SMTP_HOST") && env("SMTP_USER") && env("SMTP_PASS"));
/** Where new enquiries go. Several addresses can be separated by commas. */
export const teamEmails = () => (env("ENQUIRY_EMAIL") ?? "").split(",").map((s) => s.trim()).filter(Boolean);

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

let transport: Transporter | null = null;
function getTransport() {
  if (transport) return transport;
  const host = env("SMTP_HOST")!;
  const port = Number(env("SMTP_PORT")) || 465;
  transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // other ports start plain and switch to TLS
    requireTLS: port !== 465 && host !== "127.0.0.1", // never send the password unencrypted
    auth: { user: env("SMTP_USER")!, pass: env("SMTP_PASS")! },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });
  return transport;
}

/** Sends one email over SMTP. Throws when it is not accepted. */
export async function sendEmail(mail: { to: string[]; subject: string; html: string; text: string; replyTo?: string[] }) {
  await getTransport().sendMail({
    from: env("EMAIL_FROM") ?? { name: "Royal Bikers", address: env("SMTP_USER")! },
    to: mail.to,
    replyTo: mail.replyTo?.length ? mail.replyTo : undefined,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });
}
