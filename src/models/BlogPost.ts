import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const BlogPostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    /** earlier addresses of a published post: they redirect to the current one */
    oldSlugs: { type: [String], default: [], index: true },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    date: { type: String, required: true },
    excerpt: { type: String, default: "" },
    cover: { type: Schema.Types.Mixed, default: null },
    body: { type: String, default: "" },
    category: { type: String, default: "" },
    tags: { type: [String], default: [] },
    tours: { type: [String], default: [] },
    author: { type: Schema.Types.Mixed, default: {} },
    faqs: { type: [{ _id: false, q: String, a: String }], default: [] },
    seo: { type: Schema.Types.Mixed, default: {} },
    // "schema" is a reserved name in mongoose
    schemaOptions: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false },
);

export type BlogPostDoc = InferSchemaType<typeof BlogPostSchema>;
export const BlogPost: Model<BlogPostDoc> = mongoose.models.BlogPost ?? mongoose.model("BlogPost", BlogPostSchema);
