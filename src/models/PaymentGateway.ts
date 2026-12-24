import mongoose, { Schema, type Model } from "mongoose";
import type { GatewayKey, Mode } from "@/lib/payments/types";
import type { Currency } from "@/lib/tours/schema";

// secret and webhook are encrypted, see lib/payments/crypto
const Keys = new Schema({ keyId: { type: String, default: "" }, secret: { type: String, default: "" }, webhook: { type: String, default: "" } }, { _id: false });
const GatewaySchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    enabled: { type: Boolean, default: false },
    mode: { type: String, enum: ["test", "live"], default: "test" },
    currencies: [String],
    test: { type: Keys, default: () => ({}) },
    live: { type: Keys, default: () => ({}) },
    updatedBy: { type: String, default: "" },
  },
  { timestamps: true },
);

type StoredKeys = { keyId: string; secret: string; webhook: string };
export type GatewayDoc = { key: GatewayKey; enabled: boolean; mode: Mode; currencies: Currency[]; test: StoredKeys; live: StoredKeys; updatedBy: string; updatedAt: Date };
// after an edit, the dev server must not keep using the old fields
if (process.env.NODE_ENV === "development" && mongoose.models.PaymentGateway) mongoose.deleteModel("PaymentGateway");
export const PaymentGateway: Model<GatewayDoc> = mongoose.models.PaymentGateway ?? mongoose.model<GatewayDoc>("PaymentGateway", GatewaySchema);
