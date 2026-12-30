import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { BlogPost } from "@/models/BlogPost";
import { SitePage } from "@/models/SitePage";
import { Tour } from "@/models/Tour";

const day = (d: unknown) => (d ? new Date(d as string).toISOString().slice(0, 10) : undefined);

/** Tours, posts and written pages that search engines may list, with the day each was last changed. */
export async function publicContent() {
  "use cache";
  cacheTag("tours", "blog", "pages");
  cacheLife("hours");
  await connectDB();
  const live = { status: "published" as const, "seo.noindex": { $ne: true } };
  const [tours, posts, pages] = await Promise.all([
    Tour.find(live).sort({ order: 1, createdAt: 1 }).select("slug title summary nights updatedAt").lean(),
    BlogPost.find(live).sort({ date: -1, createdAt: -1 }).select("slug title excerpt updatedAt").lean(),
    SitePage.find().select("slug title updatedAt").lean(),
  ]);
  return {
    tours: tours.map((t) => ({ slug: t.slug, title: t.title, about: t.summary ?? "", nights: t.nights ?? 0, updated: day(t.updatedAt) })),
    posts: posts.map((p) => ({ slug: p.slug, title: p.title, about: p.excerpt ?? "", updated: day(p.updatedAt) })),
    pages: pages.map((p) => ({ slug: p.slug, title: p.title, updated: day(p.updatedAt) })),
  };
}
