import mongoose, { Schema, type Model } from "mongoose";
import type { GatewayKey } from "@/lib/payments/types";
import type { Currency } from "@/lib/tours/schema";

/* Money is kept in pence, paise or cents. Names, dates and prices are copied in when the
   booking is made, so later tour edits never change what a customer agreed to. */
const BookingSchema = new Schema(
  {
    ref: { type: String, required: true, unique: true },
    token: { type: String, required: true, unique: true }, // secret part of the customer's link
    status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending", index: true },
    test: { type: Boolean, default: false },
    tour: { type: Schema.Types.ObjectId, ref: "Tour" },
    tourSlug: String,
    tourName: String,
    departure: { type: Schema.Types.ObjectId, ref: "Departure", index: true },
    startDate: String,
    endDate: String,
    name: String,
    email: { type: String, index: true },
    phone: String,
    account: { type: String, default: "", index: true }, // who was signed in, when the booking has another email
    message: { type: String, default: "" },
    seats: Number,
    items: [new Schema({ key: String, label: String, qty: Number, each: Number }, { _id: false })],
    currency: String,
    total: Number,
    deposit: Number,
    paid: { type: Number, default: 0 },
    attempts: [new Schema({ gateway: String, ref: String, test: Boolean, amount: Number, currency: String, at: Date }, { _id: false })],
    payments: [new Schema({ gateway: String, ref: String, id: String, amount: Number, at: Date }, { _id: false })],
    seatsTaken: { type: Boolean, default: false },
    overbooked: { type: Boolean, default: false },
    notes: { type: String, default: "" },
    sender: { type: String, default: "" },
  },
  { timestamps: true },
);
BookingSchema.index({ "attempts.ref": 1 });
BookingSchema.index({ createdAt: -1 });

export type BookingDoc = {
  _id: mongoose.Types.ObjectId;
  ref: string;
  token: string;
  status: "pending" | "confirmed" | "cancelled";
  test: boolean;
  tour: mongoose.Types.ObjectId;
  tourSlug: string;
  tourName: string;
  departure: mongoose.Types.ObjectId;
  startDate: string;
  endDate: string;
  name: string;
  email: string;
  phone: string;
  account?: string;
  message: string;
  seats: number;
  items: { key: string; label: string; qty: number; each: number }[];
  currency: Currency;
  total: number;
  deposit: number;
  paid: number;
  attempts: { gateway: GatewayKey; ref: string; test: boolean; amount: number; currency: Currency; at: Date }[];
  payments: { gateway: GatewayKey; ref: string; id: string; amount: number; at: Date }[];
  seatsTaken: boolean;
  overbooked: boolean;
  notes: string;
  sender: string;
  createdAt: Date;
  updatedAt: Date;
};
// after an edit, the dev server must not keep using the old fields
if (process.env.NODE_ENV === "development" && mongoose.models.Booking) mongoose.deleteModel("Booking");
export const Booking: Model<BookingDoc> = mongoose.models.Booking ?? mongoose.model<BookingDoc>("Booking", BookingSchema);
