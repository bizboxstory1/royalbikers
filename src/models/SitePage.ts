import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

/** FAQs and policy pages. Which pages exist is set in src/lib/pages/schema.ts. */
const SitePageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    intro: { type: String, default: "" },
    body: { type: String, default: "" },
    faqs: { type: [{ _id: false, group: String, q: String, a: String }], default: [] },
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true },
);

export type SitePageDoc = InferSchemaType<typeof SitePageSchema>;
export const SitePage: Model<SitePageDoc> = mongoose.models.SitePage ?? mongoose.model("SitePage", SitePageSchema);
