/**
 * Imports the tours in old-site-tours.ts into MongoDB and Cloudinary, as drafts.
 *   node --experimental-strip-types scripts/import-old-tours.ts           check routes only, saves nothing
 *   node --experimental-strip-types scripts/import-old-tours.ts --save    import
 * A tour that already exists is left alone, so changes made in the admin panel are never overwritten.
 */
import nextEnv from "@next/env";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { tourSchema } from "../src/lib/tours/schema.ts";
import { thin, stats, stopIndexes, cumulative, mToFt } from "../src/lib/map/route.ts";
import { roadRoute, type RoadRoute } from "../src/lib/map/roads.ts";
import { addElevation } from "../src/lib/map/elevation.ts";
import { tours, type DayRow, type OldTour, type StopRow } from "./old-site-tours.ts";

nextEnv.loadEnvConfig(process.cwd());
const env = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Missing ${k} in .env.local`);
  return v;
};
const SAVE = process.argv.includes("--save");
const OLD = "https://royalbikers.com/wp-content/uploads";

async function roads(stops: StopRow[]) {
  const r = await roadRoute(stops.map((s) => ({ lat: s[1], lng: s[2] })));
  if (!r) throw new Error("No road route");
  return r;
}

/** Road distance of each day next to the distance on the old site, and stops that sit far from a road. */
function report(t: OldTour, r: RoadRoute) {
  const byDay = new Map<number, number>();
  r.legsKm.forEach((l, i) => byDay.set(t.stops[i + 1][3], (byDay.get(t.stops[i + 1][3]) ?? 0) + l));
  const legs = [...byDay].map(([d, km]) => `d${d} ${Math.round(km)}/${t.days[d - 1].km ?? "-"}`).join("  ");
  const off = r.snapM.flatMap((m, i) => (m > 700 ? [`${t.stops[i][0]} ${Math.round(m)}m from road`] : []));
  console.log(`${t.slug}: ${Math.round(r.km)} km by road, ${t.distanceKm} on old site\n  road/old  ${legs}${off.length ? `\n  ! ${off.join(", ")}` : ""}`);
}

async function photo(slug: string, path: string, alt: string) {
  const name = path.split("/").pop()!.replace(/\.\w+$/, "").replace(/-scaled$/, "");
  const folder = `${process.env.CLOUDINARY_FOLDER || "royalbikers"}/tours/${slug}`;
  const res = await cloudinary.uploader.upload(`${OLD}/${path}`, { folder, public_id: name, overwrite: false, unique_filename: false, resource_type: "image" });
  return { url: res.secure_url, publicId: res.public_id, alt, width: res.width, height: res.height };
}

const dayText = (d: DayRow) => (d.intro ? `<p>${d.intro}</p>` : "") + (d.points ? `<ul>${d.points.map(([h, x]) => `<li><strong>${h}</strong>: ${x}</li>`).join("")}</ul>` : "");
const money = (GBP: number | null) => ({ GBP, INR: null, USD: null, EUR: null });

async function build(t: OldTour, catIds: Map<string, string>) {
  const r = await roads(t.stops);
  const line = await addElevation(thin(r.line, 1500));
  const stops = t.stops.map(([name, lat, lng, day, kind, altitudeFt]) => ({ name, lat, lng, day, kind, altitudeFt: altitudeFt ?? null }));
  const at = stopIndexes(line, stops);
  stops.forEach((s, i) => (s.altitudeFt ??= mToFt(line[at[i]][2])));

  const gallery = await Promise.all(t.photos.map(([path, alt]) => photo(t.slug, path, alt)));
  const mapImage = await photo(t.slug, t.map, `Route map of the ${t.title} tour`);
  const last = t.days.length - 1;
  const optional = t.optionalPhotos ? " (optional)" : "";
  const deposit = t.deposit ?? "US$200";

  console.log(`${t.slug}: ${gallery.length} photos, route ${stats(line).distanceKm} km, ${Math.round(cumulative(line).length)} points`);
  return tourSchema.parse({
    title: t.title,
    slug: t.slug,
    status: "draft",
    order: t.order,
    destination: t.destination,
    categories: t.categories.map((c) => {
      const id = catIds.get(c);
      if (!id) throw new Error(`No category ${c}`);
      return id;
    }),
    summary: t.summary,
    overview: t.overview.map((p) => `<p>${p}</p>`).join(""),
    highlights: t.highlights,
    startPoint: t.start,
    endPoint: t.end,
    nights: t.nights,
    maxAltitudeFt: t.maxAltitudeFt,
    distanceKm: t.distanceKm,
    rideLevel: t.rideLevel,
    difficulty: t.difficulty,
    bestMonths: t.bestMonths,
    hero: gallery[0],
    gallery,
    mapImage,
    itinerary: t.days.map((d, i) => ({
      title: d.title,
      from: d.from,
      to: d.to,
      distanceKm: d.km ?? null,
      rideHours: d.h ?? null,
      highPoint: d.high?.[0] ?? "",
      altitudeFt: d.high?.[1] ?? null,
      description: dayText(d),
      overnight: d.night ?? "",
      stay: d.stay ?? "hotel",
      restDay: d.rest ?? false,
      meals: { b: i > 0, l: i > 0 && i < last, d: i < last },
    })),
    route: { stops, line, source: "auto" },
    prices: { rider: money(t.prices.rider), pillion: money(t.prices.pillion), seat: money(t.prices.seat), singleRoom: money(null), depositPercent: 25 },
    inclusions: [
      `All accommodation for ${t.nights} nights, twin sharing`,
      "Breakfast and dinner buffets (veg and non-veg) wherever possible",
      "Lunch, tea, coffee and refreshments on the way",
      "Mineral water throughout the ride",
      `${t.bike} motorcycle`,
      "Full maintenance of the motorcycle during the ride",
      "Fuel for the whole ride",
      t.medic,
      "Experienced guide leading the group",
      t.tickets ?? "Entry tickets to monasteries and monuments",
      "Road tax and green tax for the motorcycle",
      `Photographer and videographer with a drone${optional}`,
      `Personal photos and videos of your trip${optional}`,
      "Luggage van with spares, extra fuel, oil and your bags, so you ride light",
      "Support from experienced Royal Enfield technicians throughout",
      "Backup vehicle for family and friends (optional)",
      "All permits for restricted areas",
      "Ride T-shirts and memorabilia",
      ...(t.extraIncluded ?? []),
    ],
    exclusions: [
      "Damage to the motorcycle, property or people during the ride",
      "Personal expenses, tips and souvenirs",
      "GST at the applicable rate",
      "Costs from cancellations or changes due to unforeseen conditions",
      "Visas, flights, travel insurance and alcohol",
      `${deposit} refundable security deposit for the motorcycle`,
      "Anything not listed under Included",
    ],
    faqs: [
      { q: "Which motorcycle will I ride?", a: `A ${t.bike}. The bike, its fuel, road tax and maintenance during the ride are included in the price.` },
      { q: "Can my partner come without riding?", a: "Yes. They can ride as a pillion behind you, or travel in the support vehicle. Each option has its own price." },
      { q: "What isn't included?", a: `Flights, visas, travel insurance, GST, alcohol and personal expenses. There is also a ${deposit} refundable security deposit for the motorcycle.` },
      { q: "How much do I pay to book?", a: "25% of the price holds your seat. The balance is paid before the tour starts." },
    ],
    seo: { metaTitle: t.meta[0], metaDescription: t.meta[1], focusKeyword: t.meta[2], oldUrls: [`/upcoming-tours/${t.slug}/`] },
    departures: t.dates.map(([startDate, endDate]) => ({ startDate, endDate, totalSeats: t.seats, bookedSeats: 0, status: "open" })),
  });
}

function check(t: OldTour) {
  const bad: string[] = [];
  if (t.days.length !== t.nights + 1) bad.push(`${t.days.length} days for ${t.nights} nights`);
  for (const [s, e] of t.dates) {
    const n = (Date.parse(e) - Date.parse(s)) / 864e5;
    if (n !== t.nights) bad.push(`${s} to ${e} is ${n} nights`);
  }
  if (bad.length) console.log(`  ? ${t.slug}: ${bad.join("; ")}`);
}

async function main() {
  if (!SAVE) {
    for (const t of tours) {
      report(t, await roads(t.stops));
      check(t);
    }
    return;
  }
  cloudinary.config({ cloud_name: env("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME"), api_key: env("CLOUDINARY_API_KEY"), api_secret: env("CLOUDINARY_API_SECRET"), secure: true });
  await mongoose.connect(env("MONGODB_URI"), { dbName: process.env.MONGODB_DB || undefined });
  const db = mongoose.connection.db!;
  const catIds = new Map((await db.collection("categories").find().toArray()).map((c) => [String(c.slug), String(c._id)]));
  const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));

  let first = true;
  for (const t of tours.filter((x) => !only.length || only.includes(x.slug))) {
    if (await db.collection("tours").findOne({ slug: t.slug })) {
      console.log(`${t.slug}: already there, left alone`);
      continue;
    }
    if (!first) await new Promise((r) => setTimeout(r, 32000)); // the altitude service allows about 600 points a minute
    first = false;
    const { departures, categories, ...rest } = await build(t, catIds);
    const now = new Date();
    const { insertedId } = await db.collection("tours").insertOne({ ...rest, categories: categories.map((c) => new mongoose.Types.ObjectId(c)), createdAt: now, updatedAt: now });
    await db.collection("departures").insertMany(
      departures.map((d) => ({ tour: insertedId, startDate: new Date(d.startDate), endDate: new Date(d.endDate), totalSeats: d.totalSeats, bookedSeats: d.bookedSeats, status: d.status, note: d.note, tracking: { enabled: false }, createdAt: now, updatedAt: now })),
    );
    console.log(`  saved as draft ${insertedId} with ${departures.length} dates`);
  }
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
