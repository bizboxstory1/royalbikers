import { z } from "zod";

/* One shape for tours, used by the admin form, the save action and the database. */

export const CURRENCIES = ["GBP", "INR", "USD", "EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const DESTINATIONS = [
  { key: "ladakh", name: "Ladakh" },
  { key: "spiti", name: "Spiti" },
  { key: "nepal", name: "Nepal" },
  { key: "bhutan", name: "Bhutan" },
  { key: "northeast", name: "North-East India" },
  { key: "rajasthan", name: "Rajasthan" },
  { key: "kerala", name: "Kerala" },
] as const;
/** Places without tours for now (Dec 2026). Visitors are not offered them; the admin still lists them. Empty this list to bring them back. */
export const PAUSED_PLACES: readonly string[] = ["nepal", "bhutan"];

export const DIFFICULTY = ["easy", "moderate", "challenging", "expert"] as const;
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const text = (max = 400) => z.string().trim().max(max).default("");
const num = z.coerce.number().min(0).nullable().default(null);

export const imageSchema = z.object({
  url: z.string().url(),
  publicId: z.string().default(""),
  alt: text(200),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});
export type TourImage = z.infer<typeof imageSchema>;

const money = z.object({
  GBP: num,
  INR: num,
  USD: num,
  EUR: num,
});
export type Money = z.infer<typeof money>;

export const daySchema = z.object({
  title: text(160),
  from: text(80),
  to: text(80),
  distanceKm: num,
  rideHours: num,
  highPoint: text(80), // e.g. "Khardung La"
  altitudeFt: num,
  description: text(8000), // HTML from the editor
  overnight: text(120),
  stay: z.enum(["hotel", "camp", "homestay", "none"]).default("hotel"),
  meals: z.object({ b: z.boolean().default(false), l: z.boolean().default(false), d: z.boolean().default(false) }).default({ b: false, l: false, d: false }),
  restDay: z.boolean().default(false),
  photos: z.array(imageSchema).default([]),
});
export type TourDay = z.infer<typeof daySchema>;

export const stopSchema = z.object({
  name: text(80),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  day: z.coerce.number().int().min(1).max(60),
  kind: z.enum(["stop", "pass", "lake", "sight"]).default("stop"),
  altitudeFt: num,
});
export type RouteStop = z.infer<typeof stopSchema>;

export const departureSchema = z.object({
  _id: z.string().optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a start date"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick an end date"),
  totalSeats: z.coerce.number().int().min(0).default(12),
  bookedSeats: z.coerce.number().int().min(0).default(0),
  /** paid on the website. Shown in the form, never saved from it */
  onlineSeats: z.coerce.number().int().default(0),
  status: z.enum(["open", "guaranteed", "sold_out", "cancelled"]).default("open"),
  note: text(160),
});
export type DepartureInput = z.infer<typeof departureSchema>;

export const tourSchema = z.object({
  title: z.string().trim().min(3, "Add a tour name").max(140),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  status: z.enum(["draft", "published"]).default("draft"),
  featured: z.boolean().default(false),
  order: z.coerce.number().int().default(0),
  destination: z.string().default("ladakh"),
  categories: z.array(z.string()).default([]),
  summary: text(400),
  overview: text(20000),
  highlights: z.array(z.string().trim().min(1).max(200)).default([]),

  startPoint: text(80),
  endPoint: text(80),
  nights: z.coerce.number().int().min(0).max(60).default(0),
  maxAltitudeFt: num,
  distanceKm: num,
  rideLevel: text(120),
  difficulty: z.enum(DIFFICULTY).default("challenging"),
  bestMonths: z.array(z.number().int().min(1).max(12)).default([]),
  groupMin: num,
  groupMax: num,

  hero: imageSchema.nullable().default(null),
  gallery: z.array(imageSchema).default([]),
  mapImage: imageSchema.nullable().default(null),

  itinerary: z.array(daySchema).default([]),

  route: z
    .object({
      stops: z.array(stopSchema).default([]),
      /** [lng, lat, elevation metres?] along the road */
      line: z.array(z.array(z.number()).min(2).max(3)).default([]),
      source: z.enum(["none", "auto", "gpx", "manual"]).default("none"),
    })
    .default({ stops: [], line: [], source: "none" }),

  prices: z
    .object({
      rider: money,
      pillion: money,
      seat: money, // seat in the support vehicle
      singleRoom: money,
      depositPercent: z.coerce.number().min(0).max(100).default(25),
    })
    .default({
      rider: { GBP: null, INR: null, USD: null, EUR: null },
      pillion: { GBP: null, INR: null, USD: null, EUR: null },
      seat: { GBP: null, INR: null, USD: null, EUR: null },
      singleRoom: { GBP: null, INR: null, USD: null, EUR: null },
      depositPercent: 25,
    }),

  inclusions: z.array(z.string().trim().min(1).max(300)).default([]),
  exclusions: z.array(z.string().trim().min(1).max(300)).default([]),
  faqs: z.array(z.object({ q: z.string().trim().min(1).max(200), a: z.string().trim().min(1).max(2000) })).default([]),

  seo: z
    .object({
      metaTitle: text(120),
      metaDescription: text(320),
      focusKeyword: text(80),
      ogImage: imageSchema.nullable().default(null),
      canonical: text(300),
      noindex: z.boolean().default(false),
      oldUrls: z.array(z.string().trim().max(300)).default([]),
    })
    .default({ metaTitle: "", metaDescription: "", focusKeyword: "", ogImage: null, canonical: "", noindex: false, oldUrls: [] }),

  departures: z.array(departureSchema).default([]),
});

export type TourInput = z.infer<typeof tourSchema>;

export const emptyTour = (): TourInput => tourSchema.parse({ title: "New tour", slug: "new-tour" });

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
