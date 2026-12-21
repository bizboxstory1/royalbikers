import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const DepartureSchema = new Schema(
  {
    tour: { type: Schema.Types.ObjectId, ref: "Tour", required: true, index: true },
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true },
    totalSeats: { type: Number, default: 12 },
    bookedSeats: { type: Number, default: 0 },
    status: { type: String, enum: ["open", "guaranteed", "sold_out", "cancelled"], default: "open" },
    note: { type: String, default: "" },
    // live tracking, used later
    tracking: { enabled: { type: Boolean, default: false }, deviceId: String, code: String },
  },
  { timestamps: true },
);

export type DepartureDoc = InferSchemaType<typeof DepartureSchema>;
export const Departure: Model<DepartureDoc> = mongoose.models.Departure ?? mongoose.model("Departure", DepartureSchema);
