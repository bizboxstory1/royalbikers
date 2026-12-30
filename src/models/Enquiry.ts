import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const EnquirySchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, index: true },
    phone: { type: String, default: "" },
    riders: { type: Number, default: 1 },
    tour: { type: String, default: "" }, // slug, "custom" or empty
    departure: { type: Schema.Types.ObjectId, ref: "Departure", default: null },
    // names and dates as they were when the enquiry came in, so later tour edits don't change them
    tourName: { type: String, default: "" },
    dates: { type: String, default: "" },
    message: { type: String, default: "" },
    // answers from the "Customise my tour" page
    details: { type: [{ _id: false, label: String, value: String }], default: [] },
    page: { type: String, default: "" },
    status: { type: String, enum: ["new", "contacted", "booked", "closed", "spam"], default: "new", index: true },
    notes: { type: String, default: "" },
    // email alert to the team
    alert: { type: String, enum: ["pending", "sent", "failed", "off"], default: "pending" },
    // scrambled address of the sender, only used to stop floods
    sender: { type: String, default: "" },
  },
  { timestamps: true },
);
EnquirySchema.index({ createdAt: -1 });
EnquirySchema.index({ sender: 1, createdAt: -1 });

export type EnquiryDoc = InferSchemaType<typeof EnquirySchema>;
export const Enquiry: Model<EnquiryDoc> = mongoose.models.Enquiry ?? mongoose.model("Enquiry", EnquirySchema);
