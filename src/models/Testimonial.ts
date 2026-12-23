import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const TestimonialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    from: { type: String, default: "" },
    quote: { type: String, required: true, trim: true },
    /** id of the tour they rode, when known: the quote then also shows on that tour's page */
    tour: { type: Schema.Types.ObjectId, ref: "Tour", default: null, index: true },
    photo: { type: Schema.Types.Mixed, default: null },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type TestimonialDoc = InferSchemaType<typeof TestimonialSchema>;
export const Testimonial: Model<TestimonialDoc> = mongoose.models.Testimonial ?? mongoose.model("Testimonial", TestimonialSchema);
