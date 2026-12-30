import "server-only";
import { emailReady, escapeHtml as e, sendEmail, teamEmails } from "@/lib/email";
import { lines, shell, table } from "@/lib/enquiries/emails";
import { SITE_URL } from "@/lib/site";
import { familyCode } from "@/lib/tracking/data";
import { gatewayName } from "@/lib/payments/types";
import type { News } from "./core";
import { cash } from "./schema";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const button = (href: string, text: string) => `<p style="margin:0"><a href="${e(href)}" style="display:inline-block;background:#EF7F1A;color:#1C2226;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:99px">${text}</a></p>`;

/** Tells the customer and the team about a payment. Never throws: the booking is already saved. */
export async function sendBookingEmails({ booking: b, amount, first }: News) {
  if (!emailReady()) return;
  const left = Math.max(0, b.total - b.paid);
  const rows: [string, string][] = [
    ["Booking", b.ref],
    ["Tour", b.tourName],
    ["Dates", `${day(b.startDate)} to ${day(b.endDate)}`],
    ["Places", b.items.map((i) => `${i.qty} x ${i.label}`).join(", ")],
    ["Paid now", cash(amount, b.currency)],
    ["Left to pay", left ? cash(left, b.currency) : "Nothing, all paid"],
  ];
  const mark = b.test ? "[Test] " : "";
  const link = `${SITE_URL}/booking/${b.token}`;
  const code = await familyCode(String(b.departure)).catch(() => null);
  const map = code ? `${SITE_URL}/track/${code}` : "";
  const hello = first ? "Your place is booked. Here is what we have:" : "Thank you, we have your payment.";
  const jobs = [
    sendEmail({
      to: [b.email],
      replyTo: teamEmails(),
      subject: `${mark}${first ? "You're booked" : "Payment received"}: ${b.tourName} (${b.ref})`,
      html: shell(`<p style="margin:0">Hi ${e(b.name.split(/\s+/)[0])},</p><p>${hello}</p>${table(rows)}${button(link, left ? "See your booking or pay the rest" : "See your booking")}${map ? `<p style="margin:20px 0 0"><b>For your family:</b> during the tour they can follow the group on a live map. Forward them this link: <a href="${e(map)}">${e(map)}</a></p>` : ""}<p style="margin:20px 0 0">Keep this email: the button opens your own booking page. Questions? Just reply.</p><p style="margin:20px 0 0">Ride safe,<br>The Royal Bikers team</p>`),
      text: `Hi ${b.name.split(/\s+/)[0]},\n\n${hello}\n\n${lines(rows)}\n\nYour booking: ${link}\n\n${map ? `Live map for your family during the tour: ${map}\n\n` : ""}Ride safe,\nThe Royal Bikers team`,
    }),
  ];
  if (teamEmails().length) {
    const admin = `${SITE_URL}/admin/bookings/${b._id}`;
    const all: [string, string][] = [["Name", b.name], ["Email", b.email], ["Phone", b.phone], ...rows, ["Paid with", gatewayName(b.payments.at(-1)?.gateway ?? "")]];
    const warn = b.overbooked ? "This date is now over its seat limit. Two people paid at the same time." : "";
    jobs.push(
      sendEmail({
        to: teamEmails(),
        replyTo: [b.email],
        subject: `${mark}${first ? "New booking" : "Payment"}: ${b.name.replace(/\s+/g, " ")}, ${b.tourName}`,
        html: shell(`<p style="margin:0;font-size:20px;font-weight:bold">${first ? "New booking" : "Payment received"}</p>${warn ? `<p style="color:#B42318;font-weight:bold">${warn}</p>` : ""}${table(all)}${button(admin, "Open in admin")}`),
        text: `${warn ? `${warn}\n\n` : ""}${lines(all)}\n\n${admin}`,
      }),
    );
  }
  for (const r of await Promise.allSettled(jobs)) if (r.status === "rejected") console.error("Booking email failed:", r.reason);
}
