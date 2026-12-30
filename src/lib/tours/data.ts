import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { Tour } from "@/models/Tour";
import { Category } from "@/models/Category";
import { Departure } from "@/models/Departure";
import { tourSchema, type TourInput } from "./schema";
import { monthsText, type CardCategory, type TourCardData, type ChooserTour } from "./cards";
import type { AvailabilityTour, Ride } from "./availability";
import { thumb } from "@/lib/images";
import { fillPrices } from "@/lib/money";
import { getRates } from "@/lib/rates";

export type TourRecord = TourInput & { id: string; updatedAt: string };
export type CategoryRecord = { id: string; name: string; slug: string; description: string; order: number };
export type PublicDeparture = { id: string; startDate: string; endDate: string; seatsLeft: number; status: string; note: string };

const seatsLeft = (d: { totalSeats?: number | null; bookedSeats?: number | null; onlineSeats?: number | null }) => (d.totalSeats ?? 0) - (d.bookedSeats ?? 0) - (d.onlineSeats ?? 0);
const day = (d: Date | string) => new Date(d).toISOString().slice(0, 10);

/** The same tour with a price in every currency, for the public pages. The admin keeps seeing only what was typed in. */
export async function withAllPrices<T extends { prices: TourInput["prices"] }>(t: T): Promise<T> {
  const r = await getRates();
  const p = t.prices;
  return { ...t, prices: { ...p, rider: fillPrices(p.rider, r), pillion: fillPrices(p.pillion, r), seat: fillPrices(p.seat, r), singleRoom: fillPrices(p.singleRoom, r) } };
}

/* Mongo document → plain, validated object that is safe to pass to the browser */
function toRecord(doc: Record<string, unknown>, departures: unknown[] = []): TourRecord {
  const plain = JSON.parse(JSON.stringify(doc));
  const parsed = tourSchema.parse({
    ...plain,
    categories: (plain.categories ?? []).map(String),
    departures: (departures as Record<string, unknown>[]).map((d) => ({
      _id: String(d._id),
      startDate: day(d.startDate as Date),
      endDate: day(d.endDate as Date),
      totalSeats: d.totalSeats,
      bookedSeats: d.bookedSeats,
      onlineSeats: d.onlineSeats ?? 0,
      status: d.status,
      note: d.note ?? "",
    })),
  });
  return { ...parsed, id: String(plain._id), updatedAt: plain.updatedAt ?? "" };
}

/* ---------- public, cached (cleared from the admin on save) ---------- */

export async function getPublishedTour(slug: string): Promise<TourRecord | null> {
  "use cache";
  cacheTag("tours", `tour-${slug}`);
  cacheLife("hours"); // admin saves clear it at once; hourly refresh drops dates that have passed
  await connectDB();
  const doc = await Tour.findOne({ slug, status: "published" }).lean();
  if (!doc) return null;
  const deps = await Departure.find({ tour: doc._id, status: { $ne: "cancelled" }, startDate: { $gte: new Date(Date.now() - 864e5) } })
    .sort({ startDate: 1 })
    .lean();
  return withAllPrices(toRecord(doc as unknown as Record<string, unknown>, deps));
}

export async function listPublishedTours(): Promise<TourRecord[]> {
  "use cache";
  cacheTag("tours");
  cacheLife("days"); // prices follow the daily exchange rates
  await connectDB();
  const docs = await Tour.find({ status: "published" }).sort({ order: 1, createdAt: 1 }).lean();
  return Promise.all(docs.map((d) => withAllPrices(toRecord(d as unknown as Record<string, unknown>))));
}

/** Published tours with their open dates, trimmed to what the cards show. */
export async function getTourCards(): Promise<{ tours: TourCardData[]; categories: CardCategory[] }> {
  "use cache";
  cacheTag("tours", "categories");
  cacheLife("hours"); // drops dates that have passed
  const [tours, cats] = await Promise.all([listPublishedTours(), listCategories()]);
  const deps = await Departure.find({ status: { $in: ["open", "guaranteed"] }, startDate: { $gte: new Date() } }).sort({ startDate: 1 }).lean();
  return {
    tours: tours.map((t) => ({
      slug: t.slug,
      href: `/tours/${t.slug}`,
      name: t.title,
      dest: t.destination,
      nights: t.nights,
      places: [...new Set(t.itinerary.map((d) => d.to))].filter((p) => p && p !== t.startPoint && p !== t.endPoint).slice(0, 5).join(", "),
      image: t.hero ? thumb(t.hero.url, 900) : t.gallery[0] ? thumb(t.gallery[0].url, 900) : "",
      from: t.startPoint,
      to: t.endPoint || t.startPoint,
      rideLevel: t.rideLevel,
      altFt: t.maxAltitudeFt,
      distanceKm: t.distanceKm,
      bestMonths: monthsText(t.bestMonths, true),
      prices: t.prices.rider,
      categories: cats.filter((c) => t.categories.includes(c.id)).map((c) => c.slug),
      departures: deps
        .filter((d) => String(d.tour) === t.id && seatsLeft(d) > 0)
        .map((d) => ({ start: day(d.startDate), seatsLeft: seatsLeft(d) })),
    })),
    categories: cats.map((c) => ({ key: c.slug, name: c.name, about: c.description })),
  };
}

/** The facts the "which tour is right for me" page compares. */
export async function getChooserTours(): Promise<ChooserTour[]> {
  "use cache";
  cacheTag("tours");
  cacheLife("days");
  return (await listPublishedTours()).map((t) => ({
    slug: t.slug,
    name: t.title,
    dest: t.destination,
    image: t.hero ? thumb(t.hero.url, 900) : t.gallery[0] ? thumb(t.gallery[0].url, 900) : "",
    nights: t.nights,
    distanceKm: t.distanceKm,
    altFt: t.maxAltitudeFt,
    rideLevel: t.rideLevel,
    difficulty: t.difficulty,
    months: t.bestMonths,
    monthsText: monthsText(t.bestMonths, true),
    prices: t.prices.rider,
  }));
}

/** Every coming start date of the published tours, full ones included, for the availability page. */
export async function getAvailability(): Promise<{ today: string; tours: AvailabilityTour[]; rides: Ride[] }> {
  "use cache";
  cacheTag("tours");
  cacheLife("hours"); // drops dates that have passed
  const tours = await listPublishedTours();
  const today = day(new Date());
  await connectDB();
  const deps = await Departure.find({ status: { $ne: "cancelled" }, startDate: { $gte: new Date(today) } }).sort({ startDate: 1 }).lean();
  const slugs = new Map(tours.map((t) => [t.id, t.slug]));
  return {
    today,
    tours: tours.map((t) => ({
      slug: t.slug,
      name: t.title,
      image: t.hero ? thumb(t.hero.url, 480) : t.gallery[0] ? thumb(t.gallery[0].url, 480) : "",
      nights: t.nights,
      from: t.startPoint,
      to: t.endPoint || t.startPoint,
      prices: t.prices.rider,
    })),
    rides: deps.flatMap((d) => {
      const tour = slugs.get(String(d.tour));
      if (!tour) return [];
      const left = d.status === "sold_out" ? 0 : Math.max(0, seatsLeft(d));
      return [{ id: String(d._id), tour, start: day(d.startDate), end: day(d.endDate), seatsLeft: left, guaranteed: d.status === "guaranteed" }];
    }),
  };
}

export async function listPublishedSlugs(): Promise<string[]> {
  try {
    return (await listPublishedTours()).map((t) => t.slug);
  } catch {
    return [];
  }
}

export async function listCategoriesCached(): Promise<CategoryRecord[]> {
  "use cache";
  cacheTag("categories");
  cacheLife("max");
  return listCategories();
}

/* ---------- admin, always fresh ---------- */

export async function listCategories(): Promise<CategoryRecord[]> {
  await connectDB();
  const docs = await Category.find().sort({ order: 1, name: 1 }).lean();
  return docs.map((c) => ({ id: String(c._id), name: c.name, slug: c.slug, description: c.description ?? "", order: c.order ?? 0 }));
}

export async function adminListTours(page: number) {
  await connectDB();
  const size = 20;
  const pages = Math.max(1, Math.ceil((await Tour.countDocuments()) / size));
  const current = Math.min(Math.max(1, page), pages);
  const [docs, counts] = await Promise.all([
    Tour.find().sort({ order: 1, createdAt: 1, _id: 1 }).skip((current - 1) * size).limit(size).select("title slug status featured destination nights hero updatedAt").lean(),
    Departure.aggregate<{ _id: unknown; n: number }>([{ $match: { startDate: { $gte: new Date() } } }, { $group: { _id: "$tour", n: { $sum: 1 } } }]),
  ]);
  const upcoming = new Map(counts.map((c) => [String(c._id), c.n]));
  const items = docs.map((d) => ({
    id: String(d._id),
    title: d.title,
    slug: d.slug,
    status: d.status,
    featured: Boolean(d.featured),
    destination: d.destination ?? "",
    nights: d.nights ?? 0,
    hero: d.hero?.url ?? "",
    updatedAt: d.updatedAt ? new Date(d.updatedAt).toISOString() : "",
    upcoming: upcoming.get(String(d._id)) ?? 0,
  }));
  return { items, page: current, pages };
}

export async function adminGetTour(id: string): Promise<TourRecord | null> {
  await connectDB();
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  const doc = await Tour.findById(id).lean();
  if (!doc) return null;
  const deps = await Departure.find({ tour: doc._id }).sort({ startDate: 1 }).lean();
  return toRecord(doc as unknown as Record<string, unknown>, deps);
}

/** Old website links → new tour pages, from each tour's SEO "old links". */
export const normalizePath = (p: string) => {
  try {
    p = new URL(p, "https://x").pathname;
  } catch {}
  return p.toLowerCase().replace(/\/+$/, "") || "/";
};

export async function getRedirects(): Promise<Record<string, string>> {
  "use cache";
  cacheTag("tours");
  cacheLife("max");
  await connectDB();
  const docs = await Tour.find({ status: "published", "seo.oldUrls.0": { $exists: true } }).select("slug seo.oldUrls").lean();
  const map: Record<string, string> = {};
  for (const d of docs) for (const u of d.seo?.oldUrls ?? []) map[normalizePath(u)] = `/tours/${d.slug}`;
  return map;
}
