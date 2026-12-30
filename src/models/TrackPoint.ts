import mongoose, { Schema, type Model } from "mongoose";

/* Where a group was, sent by the guide's phone. MongoDB deletes each point by itself after 30 days. */
const TrackPointSchema = new Schema({
  departure: { type: Schema.Types.ObjectId, ref: "Departure", required: true },
  at: { type: Date, required: true, expires: 60 * 60 * 24 * 30 },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  alt: Number, // metres
  kmh: Number,
  battery: Number, // percent
});
// the phone sends a point again when it got no answer, so the same moment is saved once
TrackPointSchema.index({ departure: 1, at: 1 }, { unique: true });

export type TrackPointDoc = { _id: mongoose.Types.ObjectId; departure: mongoose.Types.ObjectId; at: Date; lat: number; lng: number; alt?: number | null; kmh?: number | null; battery?: number | null };
if (process.env.NODE_ENV === "development" && mongoose.models.TrackPoint) mongoose.deleteModel("TrackPoint");
export const TrackPoint: Model<TrackPointDoc> = mongoose.models.TrackPoint ?? mongoose.model<TrackPointDoc>("TrackPoint", TrackPointSchema);
