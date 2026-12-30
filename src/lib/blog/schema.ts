import { z } from "zod";
import { imageSchema } from "@/lib/tours/schema";

/* Blog posts: shared by the admin editor, the save action and the website. */

const text = (max: number) => z.string().trim().max(max, `Use up to ${max} characters.`).default("");

/** Reads pasted JSON-LD, with or without its <script> tag. Returns null when it isn't valid. */
export function parseCustomSchema(raw: string): object[] | null {
  const json = raw.replace(/^\s*<script[^>]*>/i, "").replace(/<\/script>\s*$/i, "").trim();
  if (!json) return [];
  try {
    const v: unknown = JSON.parse(json);
    const list = Array.isArray(v) ? v : [v];
    return list.length && list.every((x) => x && typeof x === "object" && !Array.isArray(x) && ("@type" in x || "@graph" in x)) ? (list as object[]) : null;
  } catch {
    return null;
  }
}

export const postSchema = z.object({
  title: z.string().trim().min(3, "Add a title.").max(180, "Use up to 180 characters."),
  slug: z
    .string()
    .trim()
    .min(2, "Add a page address.")
    .max(120)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use small letters, numbers and single hyphens."),
  status: z.enum(["draft", "published"]).default("draft"),
  /** shown on the post and in the article schema */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date."),
  excerpt: text(400),
  cover: imageSchema.nullable().default(null),
  body: z.string().max(300_000, "This post is too long.").default(""),
  category: text(60),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  /** tour slugs shown at the end of the post */
  tours: z.array(z.string().max(120)).max(3, "Pick up to 3 tours.").default([]),
  author: z
    .object({
      /** team member id. Empty: use the name below, or "Royal Bikers" when that is empty too. */
      member: z.string().regex(/^[a-f0-9]{24}$/).or(z.literal("")).default(""),
      name: text(80),
      role: text(100),
      about: text(400),
    })
    .prefault({}),
  faqs: z
    .array(z.object({ q: z.string().trim().min(1, "Add the question.").max(300), a: z.string().trim().min(1, "Add the answer.").max(3000) }))
    .max(40)
    .default([]),
  seo: z
    .object({
      metaTitle: text(120),
      metaDescription: text(320),
      focusKeyword: text(100),
      keywords: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
      ogImage: imageSchema.nullable().default(null),
      canonical: z.url("Paste the full address, starting with https://").or(z.literal("")).default(""),
      noindex: z.boolean().default(false),
    })
    .prefault({}),
  schema: z
    .object({
      article: z.enum(["BlogPosting", "Article", "NewsArticle", "none"]).default("BlogPosting"),
      faq: z.boolean().default(true),
      breadcrumb: z.boolean().default(true),
      business: z.boolean().default(true),
      custom: z
        .string()
        .max(20_000)
        .refine((s) => parseCustomSchema(s) !== null, "This isn't valid schema JSON. Check for a missing comma, quote or @type.")
        .default(""),
    })
    .prefault({}),
});

export type PostInput = z.infer<typeof postSchema>;
export type Author = { name: string; role: string; about: string; photo: string; person: boolean };
export type AuthorOption = { id: string } & Author;

/** A post ready to show, with its author looked up. */
export type Post = PostInput & { id: string; by: Author; updatedAt: string };
export type PostCard = { id: string; slug: string; title: string; excerpt: string; image: string; alt: string; category: string; date: string; by: string; minutes: number; tours: string[] };

export const HOUSE_AUTHOR: Author = { name: "Royal Bikers", role: "", about: "Guided Royal Enfield motorcycle tours in India, Nepal and Bhutan since 2013.", photo: "", person: false };

export function authorOf(p: Pick<PostInput, "author">, team: AuthorOption[]): Author {
  const m = p.author.member ? team.find((t) => t.id === p.author.member) : undefined;
  if (m) return m;
  return p.author.name ? { name: p.author.name, role: p.author.role, about: p.author.about, photo: "", person: true } : HOUSE_AUTHOR;
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", "#39": "'" };
export const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (_, e) => entities[e])
    .replace(/\s+/g, " ")
    .trim();
export const wordCount = (html: string) => plain(html).split(" ").filter(Boolean).length;
export const readMinutes = (html: string) => Math.max(1, Math.round(wordCount(html) / 220));

const short = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, "")}…`);
export const metaTitle = (p: PostInput) => p.seo.metaTitle || `${p.title} | Royal Bikers`;
export const metaDescription = (p: PostInput) => p.seo.metaDescription || p.excerpt || short(plain(p.body), 158);

export const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
