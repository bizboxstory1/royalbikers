import "server-only";
import { escapeHtml as e, sendEmail, teamEmails } from "@/lib/email";
import { SITE_URL } from "@/lib/site";

export type EnquiryMail = {
  id: string;
  name: string;
  email: string;
  phone: string;
  riders: number;
  tourName: string;
  dates: string;
  message: string;
  details: { label: string; value: string }[];
};

const site = () => SITE_URL;
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export const shell = (body: string) => `<!doctype html><html><body style="margin:0;background:#E4E7E5;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1C2226">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#1C2226;padding:20px 28px;font-size:20px;font-weight:bold;font-style:italic;color:#EF7F1A">Royal Bikers</td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.55">${body}</td></tr>
</table></td></tr></table></body></html>`;

export const table = (rows: [string, string][]) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:20px 0;border-top:1px solid #E4E7E5">${rows
    .map(([k, v]) => `<tr><td style="padding:10px 16px 10px 0;border-bottom:1px solid #E4E7E5;color:#66707a;font-size:14px;vertical-align:top;width:110px">${k}</td><td style="padding:10px 0;border-bottom:1px solid #E4E7E5;font-weight:bold">${e(v)}</td></tr>`)
    .join("")}</table>`;

export const lines = (rows: [string, string][]) => rows.map(([k, v]) => `${k}: ${v}`).join("\n");

/** Tells the team. Replying to this email answers the customer directly. */
export async function sendTeamAlert(q: EnquiryMail) {
  const rows: [string, string][] = [
    ["Tour", q.tourName],
    ["When", q.dates],
    ["Riders", String(q.riders)],
    ...q.details.map((d): [string, string] => [d.label, d.value]),
    ["Email", q.email],
    ...(q.phone ? ([["Phone", q.phone]] as [string, string][]) : []),
  ];
  const link = `${site()}/admin/enquiries`;
  await sendEmail({
    to: teamEmails(),
    replyTo: [q.email],
    subject: oneLine(`New enquiry: ${q.name}, ${q.tourName}`),
    html: shell(
      `<p style="margin:0;font-size:20px;font-weight:bold">New enquiry from ${e(q.name)}</p>${table(rows)}${
        q.message ? `<p style="margin:0 0 20px;white-space:pre-wrap">${e(q.message)}</p>` : ""
      }<p style="margin:0"><a href="${e(link)}" style="display:inline-block;background:#EF7F1A;color:#1C2226;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:99px">Open in admin</a></p><p style="margin:16px 0 0;font-size:14px;color:#66707a">Reply to this email to answer ${e(q.name)}.</p>`,
    ),
    text: `New enquiry from ${q.name}\n\n${lines(rows)}\n\n${q.message ? `${q.message}\n\n` : ""}${link}`,
  });
}

/** Confirms to the customer. Their message is not repeated, so the form can't be used to send text to strangers. */
export async function sendCustomerCopy(q: EnquiryMail) {
  const first = q.name.split(/\s+/)[0];
  const rows: [string, string][] = [
    ["Tour", q.tourName],
    ["When", q.dates],
    ["Riders", String(q.riders)],
  ];
  await sendEmail({
    to: [q.email],
    replyTo: teamEmails(),
    subject: "We have your enquiry",
    html: shell(
      `<p style="margin:0">Hi ${e(first)},</p><p>Thanks for getting in touch with Royal Bikers. We have your enquiry and someone from the team will reply soon.</p>${table(rows)}<p style="margin:0">If anything changes, just reply to this email.</p><p style="margin:20px 0 0">Ride safe,<br>The Royal Bikers team</p>`,
    ),
    text: `Hi ${first},\n\nThanks for getting in touch with Royal Bikers. We have your enquiry and someone from the team will reply soon.\n\n${lines(rows)}\n\nIf anything changes, just reply to this email.\n\nRide safe,\nThe Royal Bikers team`,
  });
}
