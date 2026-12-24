import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { faceThumb, thumb } from "@/lib/images";
import type { TourImage } from "@/lib/tours/schema";
import { BlogPost, type BlogPostDoc } from "@/models/BlogPost";
import { TeamMember } from "@/models/TeamMember";
import { authorOf, plain, postSchema, readMinutes, type AuthorOption, type Post, type PostCard } from "./schema";

const NEWEST = { date: -1, createdAt: -1 } as const;
type Doc = BlogPostDoc & { _id: unknown };

function toPost(d: Doc, team: AuthorOption[]): Post {
  const raw = JSON.parse(JSON.stringify(d));
  const input = postSchema.parse({ ...raw, schema: raw.schemaOptions });
  return { ...input, id: String(d._id), by: authorOf(input, team), updatedAt: raw.updatedAt };
}

async function authors(): Promise<AuthorOption[]> {
  await connectDB();
  const docs = await TeamMember.find().sort({ order: 1, createdAt: 1 }).lean();
  return docs.map((d) => ({ id: String(d._id), name: d.name, role: d.role, about: d.about, photo: faceThumb((d.photo as TourImage | null)?.url ?? "", 200), person: true }));
}

/* ---------- website ---------- */

const card = (p: Post): PostCard => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  excerpt: p.excerpt || `${plain(p.body).slice(0, 150)}…`,
  image: p.cover ? thumb(p.cover.url, 1000) : "",
  alt: p.cover?.alt ?? "",
  category: p.category,
  date: p.date,
  by: p.by.name,
  minutes: readMinutes(p.body),
});

export async function getPostCards(): Promise<PostCard[]> {
  "use cache";
  cacheTag("blog", "team");
  cacheLife("hours");
  const team = await authors();
  const docs = await BlogPost.find({ status: "published" }).sort(NEWEST).lean();
  return docs.map((d) => card(toPost(d, team)));
}

/** The post, or the new address when it has moved. */
export async function getPublishedPost(slug: string): Promise<{ post: Post } | { moved: string } | null> {
  "use cache";
  cacheTag("blog", "team");
  cacheLife("hours");
  const team = await authors();
  const d = await BlogPost.findOne({ slug, status: "published" }).lean();
  if (d) return { post: toPost(d, team) };
  const moved = await BlogPost.findOne({ oldSlugs: slug, status: "published" }).select("slug").lean();
  return moved ? { moved: moved.slug } : null;
}

/* ---------- admin (call requireAdmin first) ---------- */

export const adminAuthors = authors;

export async function adminListPosts() {
  const team = await authors();
  const docs = await BlogPost.find().sort(NEWEST).lean();
  return docs.map((d) => {
    const p = toPost(d, team);
    return { ...card(p), status: p.status, faqs: p.faqs.length };
  });
}

export async function adminGetPost(id: string): Promise<Post | null> {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  const team = await authors();
  const d = await BlogPost.findById(id).lean();
  return d && toPost(d, team);
}
