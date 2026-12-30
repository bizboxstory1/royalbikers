import "server-only";
import { publicBooking } from "@/lib/bookings/data";
import { connectDB } from "@/lib/db";
import type { DepartureInput } from "@/lib/tours/schema";
import { Booking } from "@/models/Booking";
import { Departure } from "@/models/Departure";
import { Tour } from "@/models/Tour";

/* For the admin: call requireAdmin() first. */

const iso = (d: Date) => new Date(d).toISOString().slice(0, 10);
const today = () => new Date(new Date().toISOString().slice(0, 10));

type Row = { startDate: Date; endDate: Date; totalSeats?: number | null; bookedSeats?: number | null; onlineSeats?: number | null; status?: string | null; note?: string | null };
const view = (d: Row & { _id: unknown }) => {
  const total = d.totalSeats ?? 0;
  const offline = d.bookedSeats ?? 0;
  const online = d.onlineSeats ?? 0;
  return { id: String(d._id), start: iso(d.startDate), end: iso(d.endDate), total, offline, online, taken: offline + online, left: Math.max(0, total - offline - online), status: (d.status ?? "open") as DepartureInput["status"], note: d.note ?? "" };
};

export async function tourOptions() {
  await connectDB();
  const tours = await Tour.find().select("title nights status").sort({ order: 1, title: 1 }).lean();
  return tours.map((t) => ({ id: String(t._id), name: t.title, nights: t.nights ?? 0, live: t.status === "published" }));
}
export type TourOption = Awaited<ReturnType<typeof tourOptions>>[number];

const PAGE_SIZE = 25;

export async function adminDepartures({ tour, past, page }: { tour: string; past: boolean; page: number }) {
  const tours = await tourOptions();
  const now = today();
  const mine = tours.some((t) => t.id === tour) ? { tour } : {};
  const [upcoming, finished] = await Promise.all([
    Departure.countDocuments({ ...mine, endDate: { $gte: now } }),
    Departure.countDocuments({ ...mine, endDate: { $lt: now } }),
  ]);
  const pages = Math.max(1, Math.ceil((past ? finished : upcoming) / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pages);
  const docs = await Departure.find({ ...mine, endDate: past ? { $lt: now } : { $gte: now } })
    .sort({ startDate: past ? -1 : 1, _id: 1 })
    .skip((current - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .lean();
  return { tours, upcoming, finished, page: current, pages, items: docs.map((d) => ({ ...view(d), tour: tours.find((t) => t.id === String(d.tour))?.name ?? "Deleted tour" })) };
}

export async function adminDeparture(id: string) {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  const tours = await tourOptions();
  const d = await Departure.findById(id).lean();
  if (!d) return null;
  const bookings = await Booking.find({ departure: d._id }).sort({ createdAt: 1 }).lean();
  return {
    ...view(d),
    tourId: String(d.tour),
    tour: tours.find((t) => t.id === String(d.tour))?.name ?? "Deleted tour",
    bookings: bookings.map((b) => ({ ...publicBooking(b), id: String(b._id), seats: b.seats, message: b.message, overbooked: b.overbooked })),
  };
}

/** Dates that can be tracked: running, coming up, or finished in the last three days. */
export async function trackingDates() {
  const tours = await tourOptions();
  const docs = await Departure.find({ endDate: { $gte: new Date(+today() - 3 * 864e5) }, status: { $ne: "cancelled" } }).select("tour startDate endDate tracking.enabled").sort({ startDate: 1, _id: 1 }).lean();
  return docs.map((d) => ({ id: String(d._id), tour: tours.find((t) => t.id === String(d.tour))?.name ?? "Deleted tour", start: iso(d.startDate), end: iso(d.endDate), on: Boolean(d.tracking?.enabled) }));
}
