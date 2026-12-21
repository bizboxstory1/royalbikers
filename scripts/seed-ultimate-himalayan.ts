/**
 * Imports "Ultimate Himalayan Adventure" from the old royalbikers.com into MongoDB and Cloudinary.
 * Safe to run again: it updates the same tour and re-uses uploaded photos.
 *   node --experimental-strip-types scripts/seed-ultimate-himalayan.ts
 */
import nextEnv from "@next/env";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { tourSchema, type RouteStop, type TourDay } from "../src/lib/tours/schema.ts";
import { thin, stats, stopIndexes, mToFt } from "../src/lib/map/route.ts";
import { addElevation } from "../src/lib/map/elevation.ts";

nextEnv.loadEnvConfig(process.cwd());
const env = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Missing ${k} in .env.local`);
  return v;
};

const OLD = "https://royalbikers.com/wp-content/uploads";
const SLUG = "ultimate-himalayan-adventure";

/* ---------- photos ---------- */
cloudinary.config({ cloud_name: env("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME"), api_key: env("CLOUDINARY_API_KEY"), api_secret: env("CLOUDINARY_API_SECRET"), secure: true });
const folder = `${process.env.CLOUDINARY_FOLDER || "royalbikers"}/tours/${SLUG}`;

async function upload(path: string, alt: string) {
  const name = path.split("/").pop()!.replace(/\.\w+$/, "").replace(/-scaled$/, "");
  const res = await cloudinary.uploader.upload(`${OLD}/${path}`, { folder, public_id: name, overwrite: false, unique_filename: false, resource_type: "image" });
  return { url: res.secure_url, publicId: res.public_id, alt, width: res.width, height: res.height };
}

const galleryFiles: [string, string][] = [
  ["2023/11/DSC07724-scaled.jpg", "Riders on an open road below snow peaks in Ladakh"],
  ["2023/11/DSC08256-scaled.jpg", "Royal Enfield Himalayan parked on the shore of Pangong Tso"],
  ["2023/11/DSC07975-scaled.jpg", "Himalayan at the Umling La sign, the world's highest motorable road"],
  ["2023/11/DSC07050-scaled.jpg", "Himalayan beside a Ladakh milestone under a blue sky"],
  ["2023/11/DSC01660-scaled.jpg", "Rider coming through prayer flags on a mountain pass"],
  ["2023/11/DSC01598-scaled.jpg", "Rider crossing the high desert of Ladakh"],
  ["2023/11/DSC07228-scaled.jpg", "Helmet on a Himalayan at a pass sign"],
  ["2023/11/DSC07382-scaled.jpg", "Himalayan on the sand dunes of Nubra Valley"],
  ["2023/11/DSC07797-scaled.jpg", "Ladakh landscape on the Ultimate Himalayan Adventure"],
  ["2023/11/DSC07890-scaled.jpg", "Rider beside his motorcycle above a Ladakh valley"],
  ["2023/11/DSC08063-scaled.jpg", "On the road to Hanle"],
  ["2023/11/DSC08195.jpg", "Riders on the Changthang plateau"],
  ["2023/11/DSC08283-scaled.jpg", "Group ride along a high-altitude lake"],
  ["2023/11/DSC08385-ed-scaled.jpg", "Evening light over the mountains of Ladakh"],
  ["2023/11/F4-scaled.jpg", "Royal Bikers group on the road"],
  ["2023/11/IMG_1277-1-scaled.jpg", "Ladakh ride moment"],
  ["2023/11/DSC01591-scaled.jpg", "Rider on a gravel stretch in Ladakh"],
];

/* ---------- route ---------- */
type Want = { name: string; q: string; day: number; kind: RouteStop["kind"]; altitudeFt?: number; fallback: [number, number] };
const wanted: Want[] = [
  { name: "Leh", q: "Leh", day: 1, kind: "stop", fallback: [34.1642, 77.5848] },
  { name: "Khardung La", q: "Khardung La", day: 3, kind: "pass", altitudeFt: 17582, fallback: [34.2787, 77.6047] },
  { name: "Hunder, Nubra Valley", q: "Hunder", day: 3, kind: "stop", fallback: [34.5846, 77.4797] },
  { name: "Pangong Tso", q: "Spangmik", day: 4, kind: "lake", altitudeFt: 14270, fallback: [33.9578, 78.4407] },
  { name: "Tsaga La", q: "Tsaga La", day: 5, kind: "pass", altitudeFt: 15200, fallback: [33.2316, 78.8467] },
  { name: "Hanle", q: "Hanle", day: 5, kind: "stop", fallback: [32.7794, 78.9772] },
  { name: "Umling La", q: "Umling La", day: 6, kind: "pass", altitudeFt: 19024, fallback: [32.6943, 79.2878] },
  { name: "Hanle", q: "Hanle", day: 6, kind: "stop", fallback: [32.7794, 78.9772] },
  { name: "Tso Moriri", q: "Korzok", day: 7, kind: "lake", altitudeFt: 14800, fallback: [32.9667, 78.2667] },
  { name: "Tso Kar", q: "Thukje", day: 8, kind: "lake", fallback: [33.3167, 77.9833] },
  { name: "Tanglang La", q: "Taglang La", day: 9, kind: "pass", altitudeFt: 17480, fallback: [33.5075, 77.7697] },
  { name: "Leh", q: "Leh", day: 9, kind: "stop", fallback: [34.1642, 77.5848] },
];

async function geocode(w: Want): Promise<[number, number]> {
  try {
    const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(w.q)}&limit=5&lang=en&lat=${w.fallback[0]}&lon=${w.fallback[1]}`);
    const f = ((await r.json()).features ?? []) as { geometry: { coordinates: [number, number] } }[];
    // only trust a result close to where we expect it
    const near = f.find((x) => Math.abs(x.geometry.coordinates[1] - w.fallback[0]) < 0.35 && Math.abs(x.geometry.coordinates[0] - w.fallback[1]) < 0.35);
    if (near) return [near.geometry.coordinates[1], near.geometry.coordinates[0]];
  } catch {}
  return w.fallback;
}

/* ---------- itinerary (from the old tour page) ---------- */
const meals = (b: boolean, l: boolean, d: boolean) => ({ b, l, d });
const li = (items: [string, string][]) => `<ul>${items.map(([h, t]) => `<li><strong>${h}</strong>: ${t}</li>`).join("")}</ul>`;
const days: Partial<TourDay>[] = [
  { title: "Arrival in Leh", from: "Leh", to: "Leh", restDay: true, overnight: "Leh", stay: "hotel", meals: meals(false, false, true), description: "<p>Arrive in Leh and rest. The town sits at about 11,500 ft, so today is for getting used to the altitude.</p><p>If you feel up to it in the evening, walk through Leh Market or up to Shanti Stupa for views across the Leh valley.</p>" },
  { title: "Leh local sightseeing", from: "Leh", to: "Leh", restDay: true, overnight: "Leh", stay: "hotel", meals: meals(true, true, true), description: li([["Leh Palace", "the old royal palace, with views over Leh town and Tibetan-style architecture"], ["Magnetic Hill", "the stretch of road where vehicles seem to roll uphill"], ["Sangam", "where the Indus and Zanskar rivers meet"], ["Gurudwara Pathar Sahib", "a quiet Sikh shrine with an old legend"]]) },
  { title: "Leh to Nubra Valley", from: "Leh", to: "Nubra Valley", distanceKm: 125, rideHours: 5, highPoint: "Khardung La", altitudeFt: 17582, overnight: "Nubra Valley", stay: "hotel", meals: meals(true, true, true), description: li([["Khardung La", "ride over one of the highest motorable passes in the world"], ["Maitreya Buddha", "the large Buddha statue looking out over the Nubra valley"], ["Hunder sand dunes", "a camel ride on the two-humped Bactrian camels"]]) },
  { title: "Nubra Valley to Pangong Tso", from: "Nubra Valley", to: "Pangong Tso", distanceKm: 200, rideHours: 8, highPoint: "Pangong Tso", altitudeFt: 14270, overnight: "Pangong lake campsite", stay: "camp", meals: meals(true, true, true), description: li([["Shyok river route", "a scenic and demanding ride along the Shyok river"], ["Pangong Tso", "the long blue lake that stretches from India into Tibet and changes colour through the day"]]) },
  { title: "Pangong Tso to Hanle", from: "Pangong Tso", to: "Hanle", distanceKm: 145, rideHours: 5, highPoint: "Tsaga La", altitudeFt: 15200, overnight: "Hanle", stay: "hotel", meals: meals(true, true, true), description: li([["Maan and Merak", "ride the southern shore of Pangong through traditional Ladakhi villages"], ["Hanle observatory", "one of the highest observatories in the world, with some of the clearest night skies you will ever see"], ["Hanle monastery", "an old monastery above the valley"]]) },
  { title: "Hanle to Umling La and back", from: "Hanle", to: "Hanle", distanceKm: 180, rideHours: 8, highPoint: "Umling La", altitudeFt: 19024, overnight: "Hanle", stay: "hotel", meals: meals(true, true, true), description: `<p>The big day. You also cross Nurbu La (17,328 ft) on the way.</p>${li([["Umling La", "ride up to 19,024 ft on the highest motorable road in the world, with huge views of the peaks around you"], ["Back to Hanle", "a well-earned rest after the ride"]])}` },
  { title: "Hanle to Tso Moriri", from: "Hanle", to: "Tso Moriri", distanceKm: 160, rideHours: 6, highPoint: "Tso Moriri", altitudeFt: 14800, overnight: "Tso Moriri lake campsite", stay: "camp", meals: meals(true, true, true), description: li([["Nomad country", "a remote road across open plains where you may meet Changpa herders"], ["Tso Moriri", "a high lake of deep blue water ringed by mountains, a great place for photos"], ["Korzok monastery", "beside the lake, a look into Ladakh's Buddhist culture"]]) },
  { title: "Tso Moriri to Tso Kar", from: "Tso Moriri", to: "Tso Kar", distanceKm: 90, rideHours: 5, highPoint: "Tso Kar", overnight: "Tso Kar", stay: "camp", meals: meals(true, true, true), description: li([["Changthang plateau", "a short ride across one of the most remote landscapes in Ladakh"], ["Tso Kar", "the “white lake”, edged with salt and marshes where migratory birds stop"]]) },
  { title: "Tso Kar to Leh", from: "Tso Kar", to: "Leh", distanceKm: 140, rideHours: 6, highPoint: "Tanglang La", altitudeFt: 17480, overnight: "Leh", stay: "hotel", meals: meals(true, true, true), description: li([["Tanglang La", "the second-highest motorable pass on the Manali–Leh road, with wide views"], ["Back in Leh", "relax, or spend the evening in the markets and cafés"]]) },
  { title: "Free day in Leh", from: "Leh", to: "Leh", restDay: true, overnight: "Leh", stay: "hotel", meals: meals(true, true, true), description: "<p>Rest, or see more of Leh: Shey Palace, Thiksey monastery and Hemis monastery are all close by.</p>" },
  { title: "Departure", from: "Leh", to: "", restDay: true, overnight: "", stay: "none", meals: meals(true, false, false), description: "<p>Leave Leh after breakfast with the memory of Ladakh's passes, lakes and roads.</p>" },
];

const departures: [string, string][] = [
  ["2027-05-27", "2027-06-06"],
  ["2027-06-28", "2027-07-08"],
  ["2027-07-23", "2027-08-02"],
  ["2027-09-17", "2027-09-27"],
  ["2027-09-27", "2027-10-07"],
  ["2028-05-28", "2028-06-08"],
  ["2028-06-23", "2028-07-03"],
  ["2028-07-06", "2028-07-16"],
  ["2028-07-31", "2028-08-10"],
  ["2028-08-11", "2028-08-21"],
];

const CATEGORIES = ["Off road", "Tarmac", "High altitude", "Winter rides", "Across the border"];
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  await mongoose.connect(env("MONGODB_URI"), { dbName: process.env.MONGODB_DB || undefined });
  const db = mongoose.connection.db!;
  const now = new Date();

  // categories
  const catIds: Record<string, mongoose.Types.ObjectId> = {};
  for (const [i, name] of CATEGORIES.entries()) {
    const slug = slugify(name);
    const doc = await db.collection("categories").findOneAndUpdate({ slug }, { $setOnInsert: { name, slug, description: "", order: i, createdAt: now }, $set: { updatedAt: now } }, { upsert: true, returnDocument: "after" });
    catIds[slug] = doc!._id as mongoose.Types.ObjectId;
  }
  console.log("categories ok");

  // photos
  const gallery = [];
  for (const [path, alt] of galleryFiles) {
    gallery.push(await upload(path, alt));
    process.stdout.write(".");
  }
  const mapImage = await upload("2024/08/Map-May-Leh.jpg", "Route map of the Ultimate Himalayan Adventure");
  console.log(`\n${gallery.length} photos ok`);

  // route
  const stops: RouteStop[] = [];
  for (const w of wanted) {
    const [lat, lng] = await geocode(w);
    stops.push({ name: w.name, lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)), day: w.day, kind: w.kind, altitudeFt: w.altitudeFt ?? null });
    console.log(`  ${w.name}: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  }
  const osrm = await fetch(`https://router.project-osrm.org/route/v1/driving/${stops.map((s) => `${s.lng},${s.lat}`).join(";")}?overview=full&geometries=geojson`).then((r) => r.json());
  if (osrm.code !== "Ok") throw new Error(`Routing failed: ${osrm.code}`);
  const line = await addElevation(thin(osrm.routes[0].geometry.coordinates, 1500));
  const idx = stopIndexes(line, stops);
  stops.forEach((s, i) => (s.altitudeFt ??= mToFt(line[idx[i]][2])));
  const st = stats(line);
  console.log(`route ok: ${line.length} points, ${st.distanceKm} km, max ${st.maxAltM} m`);

  const tour = tourSchema.parse({
    title: "Ultimate Himalayan Adventure",
    slug: SLUG,
    status: "published",
    featured: true,
    order: 1,
    destination: "ladakh",
    categories: [String(catIds["high-altitude"]), String(catIds["off-road"])],
    summary: "Ten nights on Ladakh's classic loop: Khardung La and Nubra, Pangong Tso, Hanle and Umling La at 19,024 ft, then Tso Moriri and Tso Kar back to Leh.",
    overview:
      "<p>Eleven days and ten nights through Ladakh's high country, on the loop our riders ask for most. You ride from Leh over Khardung La into the Nubra Valley, along the Shyok river to Pangong Tso, then south-east across the Changthang plateau to Hanle, where the road climbs to Umling La at 19,024 ft, the highest motorable road in the world.</p>" +
      "<p>From Hanle the route turns west through nomad grazing country to Tso Moriri and the salt lake of Tso Kar, then crosses Tanglang La back to Leh. Two easy days in Leh at the start help you adjust to the altitude, and the last full day is kept free to rest or visit Thiksey and Hemis monasteries.</p>" +
      "<p>You ride a Royal Enfield Himalayan 450, with fuel, permits and maintenance included. A guide leads the group, a medic travels with you throughout, Royal Enfield technicians and a luggage van follow behind, and a photographer films the ride with a drone.</p>",
    highlights: [
      "Ride Umling La at 19,024 ft, the world's highest motorable road",
      "Cross Khardung La into the Nubra Valley",
      "Sleep beside Pangong Tso and Tso Moriri",
      "Stargaze at Hanle, home to one of the world's highest observatories",
      "A medic, Royal Enfield mechanics and a luggage van with the group",
      "Drone photos and video of your ride",
    ],
    startPoint: "Leh",
    endPoint: "Leh",
    nights: 10,
    maxAltitudeFt: 19024,
    distanceKm: st.distanceKm,
    rideLevel: "Tarmac, off-road and no-road",
    difficulty: "challenging",
    bestMonths: [6, 7, 8, 9],
    hero: gallery[0],
    gallery,
    mapImage,
    itinerary: days,
    route: { stops, line, source: "auto" },
    prices: {
      rider: { GBP: 2900, INR: null, USD: null, EUR: null },
      pillion: { GBP: 2500, INR: null, USD: null, EUR: null },
      seat: { GBP: 2700, INR: null, USD: null, EUR: null },
      singleRoom: { GBP: null, INR: null, USD: null, EUR: null },
      depositPercent: 25,
    },
    inclusions: [
      "All accommodation for 10 nights, twin sharing",
      "Breakfast and dinner buffets (veg and non-veg) wherever possible",
      "Lunch, tea, coffee and refreshments on the way",
      "Mineral water throughout the ride",
      "Royal Enfield Himalayan 450 motorcycle",
      "Full maintenance of the motorcycle during the ride",
      "Fuel for the whole ride",
      "Medical kits for emergencies",
      "A medic with the group 24×7",
      "Experienced guide leading the group",
      "Entry tickets to monasteries and monuments",
      "Road tax and green tax for the motorcycle",
      "Photographer and videographer with a drone for the whole ride",
      "Personal photos and videos of your trip",
      "Luggage van with spares, extra fuel, oil and your bags, so you ride light",
      "Support from experienced Royal Enfield technicians throughout",
      "Backup vehicle for family and friends (optional)",
      "All permits for restricted areas",
      "Ride T-shirts and memorabilia",
    ],
    exclusions: [
      "Damage to the motorcycle, property or people during the ride",
      "Personal expenses, tips and souvenirs",
      "GST at the applicable rate",
      "Costs from cancellations or changes due to unforeseen conditions",
      "Visas, flights, travel insurance and alcohol",
      "£200 refundable security deposit for the motorcycle",
      "Anything not listed under Included",
    ],
    faqs: [
      { q: "Which motorcycle will I ride?", a: "A Royal Enfield Himalayan 450. The bike, its fuel, road tax and maintenance during the ride are included in the price." },
      { q: "Can my partner come without riding?", a: "Yes. They can ride as a pillion behind you, or travel in the support vehicle. Each option has its own price." },
      { q: "Is there medical support on the ride?", a: "Yes. A medic travels with the group 24 hours a day, with medical kits for emergencies." },
      { q: "What isn't included?", a: "Flights, visas, travel insurance, GST, alcohol and personal expenses. There is also a £200 refundable security deposit for the motorcycle." },
      { q: "How much do I pay to book?", a: "25% of the price holds your seat. The balance is paid before the tour starts." },
    ],
    seo: {
      metaTitle: "Leh Ladakh Motorcycle Trip | 10-Night Himalayan Adventure",
      metaDescription: "10-night Leh Ladakh motorcycle trip covering Nubra Valley, Pangong Tso, Hanle and Tso Moriri. Guided Royal Enfield ride with mechanic support.",
      focusKeyword: "leh ladakh motorcycle trip",
      ogImage: null,
      canonical: "",
      noindex: false,
      oldUrls: ["/upcoming-tours/ultimate-himalayan-adventure/"],
    },
    departures: departures.map(([s, e]) => ({ startDate: s, endDate: e, totalSeats: 9, bookedSeats: 0, status: "open" })),
  });

  const { departures: deps, categories, ...rest } = tour;
  const saved = await db.collection("tours").findOneAndUpdate(
    { slug: SLUG },
    { $set: { ...rest, categories: categories.map((c) => new mongoose.Types.ObjectId(c)), updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true, returnDocument: "after" },
  );
  await db.collection("departures").deleteMany({ tour: saved!._id });
  await db.collection("departures").insertMany(
    deps.map((d) => ({ tour: saved!._id, startDate: new Date(d.startDate), endDate: new Date(d.endDate), totalSeats: d.totalSeats, bookedSeats: d.bookedSeats, status: d.status, note: d.note, tracking: { enabled: false }, createdAt: now, updatedAt: now })),
  );
  console.log(`tour saved: ${saved!._id} with ${deps.length} dates`);
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
