"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { contactSchema, type ContactField } from "@/lib/contact/schema";
import { connectDB } from "@/lib/db";
import { SiteContact } from "@/models/SiteContact";

export type ContactResult = { ok: boolean; message: string; fields?: Partial<Record<ContactField, string>> };

export async function saveContact(input: unknown): Promise<ContactResult> {
  const { email } = await requireAdmin();
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    const fields: ContactResult["fields"] = {};
    for (const i of parsed.error.issues) fields[i.path[0] as ContactField] ??= i.message;
    return { ok: false, message: "Some boxes need attention.", fields };
  }
  await connectDB();
  await SiteContact.updateOne({ key: "contact" }, { details: parsed.data, updatedBy: email }, { upsert: true });
  updateTag("contact");
  return { ok: true, message: "Saved. The website now shows these details." };
}
