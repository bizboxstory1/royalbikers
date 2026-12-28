import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { SiteContact } from "@/models/SiteContact";
import { DEFAULT_CONTACT, type Contact } from "./schema";

export async function getContact(): Promise<Contact> {
  "use cache";
  cacheTag("contact");
  cacheLife("hours");
  return readContact();
}

/** Always fresh, for the admin. */
export async function readContact(): Promise<Contact> {
  await connectDB();
  const saved = await SiteContact.findOne({ key: "contact" }).lean();
  return { ...DEFAULT_CONTACT, ...saved?.details };
}
