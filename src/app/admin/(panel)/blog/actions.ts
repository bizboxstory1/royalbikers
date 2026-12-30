"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { postSchema } from "@/lib/blog/schema";
import { connectDB } from "@/lib/db";
import { deleteUnusedPictures } from "@/lib/media";
import { BlogPost } from "@/models/BlogPost";

export type SavePostResult = { ok: true; id: string } | { ok: false; error: string; fields: Record<string, string> };

export async function savePost(id: string | null, input: unknown): Promise<SavePostResult> {
  await requireAdmin();
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[i.path.join(".")] ??= i.message;
    return { ok: false, error: "Not saved yet. Fix these first:", fields };
  }
  const { schema: schemaOptions, ...rest } = parsed.data;
  const data = { ...rest, schemaOptions };
  const taken = { ok: false as const, error: "Not saved yet. Fix these first:", fields: { slug: "Another post already uses this address." } };

  await connectDB();
  if (id !== null && !/^[a-f0-9]{24}$/.test(id)) throw new Error("Invalid id");
  if (await BlogPost.exists({ slug: data.slug, ...(id && { _id: { $ne: id } }) })) return taken;
  let savedId = id;
  try {
    if (id === null) {
      savedId = String((await BlogPost.create(data))._id);
    } else {
      const before = await BlogPost.findById(id).lean();
      if (!before) return { ok: false, error: "This post was deleted.", fields: {} };
      // a published address that changes keeps working
      const old = new Set(before.oldSlugs);
      if (before.status === "published" && before.slug !== data.slug) old.add(before.slug);
      old.delete(data.slug);
      await BlogPost.updateOne({ _id: id }, { $set: { ...data, oldSlugs: [...old] } });
      deleteUnusedPictures(before, data);
    }
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return taken;
    throw e;
  }
  updateTag("blog");
  return { ok: true, id: savedId! };
}

export async function deletePost(id: string) {
  await requireAdmin();
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/.test(id)) throw new Error("Invalid id");
  await connectDB();
  deleteUnusedPictures(await BlogPost.findOneAndDelete({ _id: id }).lean());
  updateTag("blog");
}
