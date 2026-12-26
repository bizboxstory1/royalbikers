import mongoose, { Schema, type Model } from "mongoose";

/* One line per email address that has signed in or started a booking. Bookings stay in their own
   collection and are matched by email, so nothing here has to be kept in step with them. */
const CustomerSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String, default: "" },
    phone: { type: String, default: "" },
    lastSignIn: { type: Date, default: null },
  },
  { timestamps: true },
);
CustomerSchema.index({ createdAt: -1 });

export type CustomerDoc = { _id: mongoose.Types.ObjectId; email: string; name: string; phone: string; lastSignIn: Date | null; createdAt: Date; updatedAt: Date };
if (process.env.NODE_ENV === "development" && mongoose.models.Customer) mongoose.deleteModel("Customer");
export const Customer: Model<CustomerDoc> = mongoose.models.Customer ?? mongoose.model<CustomerDoc>("Customer", CustomerSchema);
