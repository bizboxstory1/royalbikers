import { z } from "zod";

/* About, FAQs and policy pages. The addresses are the ones from the old website, so old links keep working. */

export const PAGES = [
  { slug: "about", name: "About us", kind: "about" },
  { slug: "faqs", name: "FAQs", kind: "faqs" },
  { slug: "terms-conditions", name: "Terms and conditions", kind: "text" },
  { slug: "refund-policy", name: "Refund policy", kind: "text" },
  { slug: "payment-default-and-cancellation-policy", name: "Payment policy", kind: "text" },
  { slug: "privacy-policy", name: "Privacy policy", kind: "text" },
] as const;
export type PageSlug = (typeof PAGES)[number]["slug"];
export type PageKind = (typeof PAGES)[number]["kind"];
export const pageInfo = (slug: string) => PAGES.find((p) => p.slug === slug);

const text = (max: number) => z.string().trim().max(max, `Use up to ${max} characters.`).default("");

export const pageSchema = z.object({
  title: z.string().trim().min(2, "Add a title.").max(120, "Use up to 120 characters."),
  intro: text(500),
  body: z.string().max(200_000, "This page is too long.").default(""),
  /** the About page keeps its milestones here: group is the date, q the title, a the text */
  faqs: z
    .array(z.object({ group: text(80), q: z.string().trim().min(1, "Fill this in.").max(300), a: z.string().trim().min(1, "Fill this in.").max(3000) }))
    .max(150)
    .default([]),
  metaTitle: text(120),
  metaDescription: text(320),
});
export type PageInput = z.infer<typeof pageSchema>;
export type InfoPage = PageInput & { slug: PageSlug; updated: string };
