import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { connectDB } from "@/lib/db";
import { daySegments, km, thin, type Pt, type Stop } from "@/lib/map/route";
import { adminGetTour, listPublishedTours, type TourRecord } from "@/lib/tours/data";
import { Departure } from "@/models/Departure";
import { TrackPoint } from "@/models/TrackPoint";
import type { LiveTour, LiveView, SampleDay } from "./types";

const DAY = 864e5;
const INDIA = 5.5 * 36e5; // days change at midnight in India
const indiaDay = (t: number) => Math.floor((t + INDIA) / DAY);
const iso = (d: Date) => new Date(d).toISOString().slice(0, 10);
/** Letters and numbers only: a link ending in "_" or "-" can break in a chat app. */
export const newSecret = (bytes: number) => randomBytes(bytes).toString("base64url").replace(/[-_]/g, () => String.fromCharCode(97 + randomInt(26)));

/** The secret part of the family's link. Made the first time somebody needs it. */
export async function familyCode(departure: string): Promise<string | null> {
  if (!/^[a-f0-9]{24}$/.test(departure)) return null;
  await connectDB();
  await Departure.updateOne({ _id: departure, "tracking.code": { $in: [null, ""] } }, { $set: { "tracking.code": newSecret(12) } });
  return (await Departure.findById(departure).select("tracking").lean())?.tracking?.code ?? null;
}

/* ---------- from the guide's phone ---------- */

export type PhonePoint = { id: string; lat: number; lng: number; at: number; alt: number | null; kmh: number | null; accuracy: number | null; battery: number | null };

/** False when no departure has this phone. A point that isn't wanted is dropped, so the phone doesn't send it again. */
export async function savePoint(p: PhonePoint): Promise<boolean> {
  if (!/^[\w-]{16,40}$/.test(p.id)) return false;
  await connectDB();
  const d = await Departure.findOne({ "tracking.deviceId": p.id }).select("tracking endDate status").lean();
  if (!d) return false;
  const now = Date.now();
  const place = Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180 && (p.lat !== 0 || p.lng !== 0);
  const wanted = d.tracking?.enabled && d.status !== "cancelled" && now < +new Date(d.endDate) + 3 * DAY;
  const intime = p.at <= now + 10 * 60e3 && p.at >= +new Date(d.tracking?.since ?? now) - 60e3;
  if (!place || !wanted || !intime || (p.accuracy ?? 0) > 500) return true;
  const at = new Date(p.at);
  await TrackPoint.updateOne({ departure: d._id, at }, { $setOnInsert: { lat: p.lat, lng: p.lng, alt: p.alt, kmh: p.kmh, battery: p.battery } }, { upsert: true });
  return true;
}

/* ---------- for the family ---------- */

const near = (stops: Stop[], lat: number, lng: number) => {
  let best = { name: "", d: 25 };
  for (const s of stops) {
    const d = km([lng, lat], [s.lng, s.lat]);
    if (d < best.d) best = { name: s.name, d };
  }
  return best.name;
};

const tourPart = (t: TourRecord, start: string, end: string, sample = false): LiveTour => ({
  name: t.title,
  slug: t.slug,
  start,
  end,
  sample,
  days: t.itinerary.map((d) => ({ title: d.title, from: d.from, to: d.to, km: d.distanceKm ?? null, overnight: d.overnight })),
  line: t.route?.line ?? [],
  stops: t.route?.stops ?? [],
});

async function byCode(code: string) {
  if (!/^[\w-]{16}$/.test(code)) return null;
  await connectDB();
  const d = await Departure.findOne({ "tracking.code": code }).lean();
  const t = d && (await adminGetTour(String(d.tour)));
  return d && t ? { d, t } : null;
}

/** /track/demo: a made-up bike on a real route, going over and over the same day. */
async function demo(): Promise<{ tour: LiveTour; live: LiveView } | null> {
  const t = (await listPublishedTours()).find((x) => (x.route?.line?.length ?? 0) > 100);
  if (!t) return null;
  const now = Date.now();
  const line = t.route.line as Pt[];
  const segs = [...daySegments(line, t.route.stops as Stop[])].filter(([, [a, b]]) => b - a > 20);
  const [day, [from, to]] = segs[Math.min(2, segs.length - 1)];
  const LAP = 20 * 60e3;
  const at = from + Math.max(1, Math.round((to - from) * ((now % LAP) / LAP)));
  const p = line[at];
  const start = iso(new Date(now + INDIA - (day - 1) * DAY));
  const end = iso(new Date(now + INDIA + (t.itinerary.length - day) * DAY));
  return {
    tour: tourPart(t, start, end, true),
    live: { state: "live", now, day, last: { lat: p[1], lng: p[0], at: now - 20e3, altM: p[2] ?? null, near: near(t.route.stops as Stop[], p[1], p[0]) }, earlier: line.slice(0, from + 1), today: line.slice(from, at + 1) },
  };
}

/** For the phone on the home page: one day of a real tour, with the road ridden that day. */
export async function sampleDay(): Promise<SampleDay | null> {
  const t = (await listPublishedTours()).find((x) => (x.route?.line?.length ?? 0) > 100);
  if (!t) return null;
  const line = t.route.line as Pt[];
  const stops = t.route.stops as Stop[];
  const segs = [...daySegments(line, stops)].filter(([day, [a, b]]) => b - a > 20 && t.itinerary[day - 1]);
  const [day, [from, to]] = segs.find(([n]) => n === 4) ?? segs[Math.min(1, segs.length - 1)] ?? [];
  if (!day || from === undefined || to === undefined) return null;
  const plan = t.itinerary[day - 1];
  const flat = (pts: Pt[], max: number) => thin(pts, max).map((p): Pt => [Number(p[0].toFixed(5)), Number(p[1].toFixed(5))]);
  return { name: t.title, day, total: t.itinerary.length, title: plan.title, km: plan.distanceKm ?? null, overnight: plan.overnight, route: flat(line, 700), earlier: flat(line.slice(0, from + 1), 300), today: flat(line.slice(from, to + 1), 300), stops };
}

export async function liveTour(code: string): Promise<{ tour: LiveTour; live: LiveView } | null> {
  if (code === "demo") return demo();
  const found = await byCode(code);
  if (!found) return null;
  const { d, t } = found;
  const now = Date.now();
  const today = indiaDay(now);
  const first = Math.floor(+new Date(d.startDate) / DAY);
  const lastDay = Math.floor(+new Date(d.endDate) / DAY);
  const tour = tourPart(t, iso(d.startDate), iso(d.endDate));
  const day = today >= first && today <= lastDay ? today - first + 1 : null;
  const empty = { now, day, last: null, earlier: [], today: [] };
  if (d.status === "cancelled") return { tour, live: { ...empty, day: null, state: "off" } };
  if (today > lastDay + 1) return { tour, live: { ...empty, state: "over" } };
  if (!d.tracking?.enabled) return { tour, live: { ...empty, state: today < first ? "before" : today > lastDay ? "over" : "off" } };

  const points = await TrackPoint.find({ departure: d._id }).sort({ at: 1 }).select("at lat lng alt -_id").lean();
  const last = points.at(-1);
  if (!last) return { tour, live: { ...empty, state: "waiting" } };
  // the last day with any riding counts as "today", so the blue line doesn't vanish at midnight
  const shown = indiaDay(+last.at);
  const cut = points.findIndex((p) => indiaDay(+p.at) === shown);
  const pts = points.map((p): Pt => [p.lng, p.lat]);
  return {
    tour,
    live: {
      ...empty,
      state: "live",
      last: { lat: last.lat, lng: last.lng, at: +last.at, altM: last.alt ?? null, near: near(tour.stops, last.lat, last.lng) },
      earlier: thin(pts.slice(0, cut + 1), 1200),
      today: thin(pts.slice(cut), 800),
    },
  };
}

/* ---------- admin: call requireAdmin() first ---------- */

export async function adminTracking(id: string) {
  const code = await familyCode(id);
  const d = await Departure.findById(id).select("tracking").lean();
  const last = await TrackPoint.findOne({ departure: id }).sort({ at: -1 }).lean();
  return {
    on: Boolean(d?.tracking?.enabled),
    key: d?.tracking?.deviceId ?? "",
    code: code ?? "",
    last: last ? { at: +last.at, lat: last.lat, lng: last.lng, battery: last.battery ?? null } : null,
  };
}
