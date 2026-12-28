import { z } from "zod";
import { business } from "@/lib/business";

/* Phone, email, addresses and social pages. The team changes them in Admin, Settings, Contact details. */

const digits = (s: string) => s.replace(/\D/g, "");
const phone = z.string().trim().max(30).refine((s) => !s || (/^\+[\d\s()-]+$/.test(s) && digits(s).length >= 8 && digits(s).length <= 15), "Start with + and the country code, such as +44 or +91");
const line = (max: number) => z.string().trim().max(max, `Keep this under ${max} letters`);
const page = z
  .string()
  .trim()
  .max(300)
  .refine((s) => !s || (/^https:\/\/[^\s/]+\.[^\s/]+/.test(s) && URL.canParse(s)), "Paste the full link, starting with https://");

export const contactSchema = z.object({
  whatsapp: phone.refine(Boolean, "Add the WhatsApp number"),
  email: z.email("Check this email address").max(200),
  ukStreet: line(120),
  ukCity: line(60),
  ukPostcode: line(12),
  ukPhone: phone,
  indiaAddress: line(160),
  indiaPhone: phone,
  instagram: page,
  facebook: page,
  youtube: page,
  tripadvisor: page,
});
export type Contact = z.infer<typeof contactSchema>;
export type ContactField = keyof Contact;

/** Used until something is saved in the admin. */
export const DEFAULT_CONTACT: Contact = {
  whatsapp: business.phones.india,
  email: business.email,
  ukStreet: business.uk.street,
  ukCity: business.uk.city,
  ukPostcode: business.uk.postcode,
  ukPhone: business.phones.uk,
  indiaAddress: "Bikers Essentials Pvt Ltd, New Delhi",
  indiaPhone: business.phones.india,
  instagram: business.sameAs[0],
  facebook: business.sameAs[1],
  youtube: business.sameAs[2],
  tripadvisor: "",
};

export const waLink = (c: Pick<Contact, "whatsapp">) => `https://wa.me/${digits(c.whatsapp)}`;
export const telLink = (n: string) => `tel:+${digits(n)}`;
export const ukAddress = (c: Contact) => [c.ukStreet, [c.ukCity, c.ukPostcode].filter(Boolean).join(" ")].filter(Boolean).join(", ");
