import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { SitePage } from "@/models/SitePage";
import { pageSchema, type InfoPage, type PageSlug } from "./schema";

export async function getInfoPage(slug: PageSlug): Promise<InfoPage | null> {
  "use cache";
  cacheTag("pages");
  cacheLife("hours");
  return readInfoPage(slug);
}

/** Always fresh, for the admin. */
export async function readInfoPage(slug: PageSlug): Promise<InfoPage | null> {
  await connectDB();
  const d = await SitePage.findOne({ slug }).lean();
  return d && { ...pageSchema.parse(JSON.parse(JSON.stringify(d))), slug, updated: d.updatedAt.toISOString().slice(0, 10) };
}
