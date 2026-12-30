"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { pageInfo, pageSchema } from "@/lib/pages/schema";
import { SitePage } from "@/models/SitePage";

export type SavePageResult = { ok: true } | { ok: false; error: string; fields: Record<string, string> };

export async function savePage(slug: string, input: unknown): Promise<SavePageResult> {
  const { email } = await requireAdmin();
  if (!pageInfo(slug)) throw new Error("Unknown page");
  const parsed = pageSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[i.path.join(".")] ??= i.message;
    return { ok: false, error: "Not saved yet. Check the marked boxes.", fields };
  }
  await connectDB();
  await SitePage.updateOne({ slug }, { $set: { ...parsed.data, updatedBy: email } }, { upsert: true });
  updateTag("pages");
  return { ok: true };
}
