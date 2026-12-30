import { business } from "@/lib/business";
import { getContact } from "@/lib/contact/data";
import { ukAddress } from "@/lib/contact/schema";
import { publicContent } from "@/lib/pages/public";
import { SITE_URL as SITE } from "@/lib/site";

/** A short guide to the website for AI assistants. It follows the tours, posts and contact details in the admin. */
export async function GET() {
  const [{ tours, posts }, c] = await Promise.all([publicContent(), getContact()]);
  const link = (title: string, path: string, about: string) => `- [${title}](${SITE}${path})${about ? `: ${about.replace(/\s+/g, " ").trim()}` : ""}`;
  const text = [
    "# Royal Bikers",
    `> Royal Bikers runs guided Royal Enfield motorcycle tours in India, Nepal and Bhutan. It was founded in ${business.founded} by ${business.founders[0]}, with co-founder ${business.founders[1]}. Tours are run by ${business.legalName}, New Delhi, with a UK base in ${c.ukCity}.`,
    "## Tours\n" + tours.map((t) => link(`${t.title}, ${t.nights} nights`, `/tours/${t.slug}`, t.about)).join("\n"),
    "## Plan a ride\n" + [link("All tours", "/tours", "every tour with its dates and prices"), link("Check a date", "/availability", "seats left on each departure"), link("Which tour is right for me", "/which-motorcycle-tour-is-right-for-me", "every tour compared by difficulty, altitude, distance, season and price"), link("Customise my tour", "/customise-my-tours", "private tours on your own dates and route"), link("FAQs", "/faqs", "licence, visa, insurance, altitude, seasons, meals and group size"), link("About us", "/about", ""), link("Contact", "/contact", "")].join("\n"),
    "## Ride guides\n" + posts.map((p) => link(p.title, `/blog/${p.slug}`, p.about)).join("\n"),
    "## Policies\n" + [link("Terms and conditions", "/terms-conditions", ""), link("Refund policy", "/refund-policy", "")].join("\n"),
    "## Contact\n" + [c.ukPhone && `- UK: ${c.ukPhone}, ${ukAddress(c)}`, c.indiaPhone && `- India: ${c.indiaPhone}, ${c.indiaAddress}`, `- Email: ${c.email}`].filter(Boolean).join("\n"),
  ];
  return new Response(text.join("\n\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
