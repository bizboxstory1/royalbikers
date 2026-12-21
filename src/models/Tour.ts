import mongoose, { Schema, type Model } from "mongoose";
import type { TourInput } from "@/lib/tours/schema";

const Image = new Schema({ url: String, publicId: String, alt: String, width: Number, height: Number }, { _id: false });
const Money = new Schema({ GBP: Number, INR: Number, USD: Number, EUR: Number }, { _id: false });

const Day = new Schema(
  {
    title: String,
    from: String,
    to: String,
    distanceKm: Number,
    rideHours: Number,
    highPoint: String,
    altitudeFt: Number,
    description: String,
    overnight: String,
    stay: String,
    meals: { b: Boolean, l: Boolean, d: Boolean },
    restDay: Boolean,
    photos: [Image],
  },
  { _id: false },
);

const Stop = new Schema({ name: String, lat: Number, lng: Number, day: Number, kind: String, altitudeFt: Number }, { _id: false });

const TourSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    featured: Boolean,
    order: { type: Number, default: 0 },
    destination: String,
    categories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    summary: String,
    overview: String,
    highlights: [String],

    startPoint: String,
    endPoint: String,
    nights: Number,
    maxAltitudeFt: Number,
    distanceKm: Number,
    rideLevel: String,
    difficulty: String,
    bestMonths: [Number],
    groupMin: Number,
    groupMax: Number,

    hero: Image,
    gallery: [Image],
    mapImage: Image,

    itinerary: [Day],
    route: { stops: [Stop], line: { type: [[Number]], default: [] }, source: String },

    prices: { rider: Money, pillion: Money, seat: Money, singleRoom: Money, depositPercent: Number },

    inclusions: [String],
    exclusions: [String],
    faqs: [new Schema({ q: String, a: String }, { _id: false })],

    seo: {
      metaTitle: String,
      metaDescription: String,
      focusKeyword: String,
      ogImage: Image,
      canonical: String,
      noindex: Boolean,
      oldUrls: [String],
    },
  },
  { timestamps: true },
);

export type TourDoc = Omit<TourInput, "categories" | "departures"> & {
  _id: mongoose.Types.ObjectId;
  categories: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
};
export const Tour: Model<TourDoc> = mongoose.models.Tour ?? mongoose.model<TourDoc>("Tour", TourSchema);
