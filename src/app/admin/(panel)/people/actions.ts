"use server";

import { refresh, updateTag } from "next/cache";
import type { Model } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { deleteUnusedPictures } from "@/lib/media";
import { memberSchema, testimonialSchema } from "@/lib/people/schema";
import { TeamMember } from "@/models/TeamMember";
import { Testimonial } from "@/models/Testimonial";

/* Team members and testimonials are managed the same way, so they share these actions. */

type Ordered = Model<{ order: number }>;
const kinds = {
  team: { model: TeamMember as unknown as Ordered, schema: memberSchema, tag: "team" },
  testimonials: { model: Testimonial as unknown as Ordered, schema: testimonialSchema, tag: "testimonials" },
} as const;
export type Kind = keyof typeof kinds;
export type SaveResult = { ok: true } | { ok: false; error: string; fields: Record<string, string> };

const validId = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{24}$/.test(id);

async function open(kind: Kind): Promise<{ model: Ordered; schema: typeof memberSchema | typeof testimonialSchema; tag: string }> {
  await requireAdmin();
  if (!Object.hasOwn(kinds, kind)) throw new Error("Unknown list");
  await connectDB();
  return kinds[kind];
}

function done(tag: string) {
  updateTag(tag);
  refresh();
}

export async function savePerson(kind: Kind, id: string | null, input: unknown): Promise<SaveResult> {
  const { model, schema, tag } = await open(kind);
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { ok: false, error: "Check the marked fields.", fields };
  }
  const data = "tour" in parsed.data ? { ...parsed.data, tour: parsed.data.tour || null } : parsed.data;
  if (id === null) {
    const last = await model.findOne().sort({ order: -1 }).select("order").lean();
    await model.create({ ...data, order: (last?.order ?? -1) + 1 });
  } else {
    if (!validId(id)) throw new Error("Invalid id");
    const before = await model.findOneAndUpdate({ _id: id }, { $set: data }, { new: false }).lean();
    if (!before) return { ok: false, error: "This entry was deleted. Reload the page.", fields: {} };
    deleteUnusedPictures(before, data);
  }
  done(tag);
  return { ok: true };
}

export async function setVisible(kind: Kind, id: string, visible: boolean) {
  const { model, tag } = await open(kind);
  if (!validId(id) || typeof visible !== "boolean") throw new Error("Invalid update");
  await model.updateOne({ _id: id }, { $set: { visible } });
  done(tag);
}

export async function reorder(kind: Kind, ids: string[]) {
  const { model, tag } = await open(kind);
  if (!Array.isArray(ids) || ids.length > 500 || !ids.every(validId)) throw new Error("Invalid order");
  if (!ids.length) return;
  await model.bulkWrite(ids.map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } })));
  done(tag);
}

export async function deletePerson(kind: Kind, id: string) {
  const { model, tag } = await open(kind);
  if (!validId(id)) throw new Error("Invalid id");
  deleteUnusedPictures(await model.findOneAndDelete({ _id: id }).lean());
  done(tag);
}
