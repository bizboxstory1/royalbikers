import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const DepartureSchema = new Schema(
  {
    tour: { type: Schema.Types.ObjectId, ref: "Tour", required: true, index: true },
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true },
    totalSeats: { type: Number, default: 12 },
    bookedSeats: { type: Number, default: 0 }, // typed in by the team
    onlineSeats: { type: Number, default: 0 }, // paid on the website; only bookings change this
    status: { type: String, enum: ["open", "guaranteed", "sold_out", "cancelled"], default: "open" },
    note: { type: String, default: "" },
    // live tracking: `deviceId` is the secret in the guide's phone, `code` the one in the family's link
    tracking: { enabled: { type: Boolean, default: false }, since: Date, deviceId: String, code: String },
  },
  { timestamps: true },
);

export type DepartureDoc = InferSchemaType<typeof DepartureSchema>;
// after an edit, the dev server must not keep using the old fields
if (process.env.NODE_ENV === "development" && mongoose.models.Departure) mongoose.deleteModel("Departure");
export const Departure: Model<DepartureDoc> = mongoose.models.Departure ?? mongoose.model("Departure", DepartureSchema);
