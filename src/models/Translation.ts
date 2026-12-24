import mongoose, { Schema, type Model } from "mongoose";

/** One piece of English website text in one other language. Filled in automatically, once. */
const TranslationSchema = new Schema({ lang: { type: String, required: true }, key: { type: String, required: true }, text: { type: String, required: true } }, { timestamps: true });
TranslationSchema.index({ lang: 1, key: 1 }, { unique: true });

export type TranslationDoc = { lang: string; key: string; text: string };
export const Translation: Model<TranslationDoc> = mongoose.models.Translation ?? mongoose.model<TranslationDoc>("Translation", TranslationSchema);

/** The translation service's key, encrypted. */
const ServiceSchema = new Schema({ name: { type: String, required: true, unique: true }, secret: { type: String, default: "" }, updatedBy: { type: String, default: "" } }, { timestamps: true });
export type ServiceDoc = { name: string; secret: string; updatedBy: string };
export const ServiceKey: Model<ServiceDoc> = mongoose.models.ServiceKey ?? mongoose.model<ServiceDoc>("ServiceKey", ServiceSchema);
