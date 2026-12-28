import mongoose, { Schema, type Model } from "mongoose";
import type { Contact } from "@/lib/contact/schema";

/** One line: the contact details shown on the website. */
const SiteContactSchema = new Schema({ key: { type: String, required: true, unique: true }, details: { type: Schema.Types.Mixed, default: {} }, updatedBy: { type: String, default: "" } }, { timestamps: true });

export type SiteContactDoc = { key: string; details: Partial<Contact>; updatedBy: string };
export const SiteContact: Model<SiteContactDoc> = mongoose.models.SiteContact ?? mongoose.model<SiteContactDoc>("SiteContact", SiteContactSchema);
