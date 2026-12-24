import "server-only";
import { connectDB } from "@/lib/db";
import { thumb } from "@/lib/images";
import { gatewayName } from "@/lib/payments/types";
import { adminGetTour, withAllPrices } from "@/lib/tours/data";
import type { Currency } from "@/lib/tours/schema";
import { Booking, type BookingDoc } from "@/models/Booking";
import { Departure } from "@/models/Departure";
import type { Prices } from "./schema";

const iso = (d: Date) => new Date(d).toISOString().slice(0, 10);

export type Bookable = { id: string; tourId: string; slug: string; title: string; image: string; start: string; end: string; nights: number; seatsLeft: number; prices: Prices; depositPercent: number };

/** One departure with today's real seats and prices, straight from the database. */
export async function getBookable(id: string): Promise<Bookable | null> {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  await connectDB();
  const d = await Departure.findById(id).lean();
  if (!d || d.status === "cancelled" || new Date(d.startDate).getTime() <= Date.now()) return null;
  const found = await adminGetTour(String(d.tour));
  if (!found || found.status !== "published") return null;
  const t = await withAllPrices(found);
  const { depositPercent, ...prices } = t.prices;
  const image = t.hero ?? t.gallery[0];
  return {
    id,
    tourId: t.id,
    slug: t.slug,
    title: t.title,
    image: image ? thumb(image.url, 900) : "",
    start: iso(d.startDate),
    end: iso(d.endDate),
    nights: t.nights,
    seatsLeft: d.status === "sold_out" ? 0 : Math.max(0, d.totalSeats - d.bookedSeats - (d.onlineSeats ?? 0)),
    prices,
    depositPercent,
  };
}

export async function bookingByToken(token: string): Promise<BookingDoc | null> {
  if (!/^[\w-]{32}$/.test(token)) return null;
  await connectDB();
  return Booking.findOne({ token }).lean();
}

/** What the customer's own page shows. */
export const publicBooking = (b: BookingDoc) => ({
  ref: b.ref,
  token: b.token,
  status: b.status,
  test: b.test,
  tourName: b.tourName,
  tourSlug: b.tourSlug,
  start: b.startDate,
  end: b.endDate,
  name: b.name,
  email: b.email,
  phone: b.phone,
  items: b.items.map(({ key, label, qty, each }) => ({ key, label, qty, each })),
  currency: b.currency as Currency,
  total: b.total,
  deposit: b.deposit,
  paid: b.paid,
  opened: b.attempts.length > b.payments.length,
  payments: b.payments.map((p) => ({ id: p.id, amount: p.amount, at: new Date(p.at).toISOString(), gateway: gatewayName(p.gateway) })),
});
export type PublicBooking = ReturnType<typeof publicBooking>;

/* ---------- admin: call requireAdmin() first ---------- */

export const PAGE_SIZE = 25;

export async function adminBookings({ status, q, page }: { status: string; q: string; page: number }) {
  await connectDB();
  const search = q.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = search ? { $or: ["ref", "name", "email", "phone", "tourName"].map((f) => ({ [f]: { $regex: search, $options: "i" } })) } : {};
  const filter = status === "all" ? match : { ...match, status: status as BookingDoc["status"] };
  const [groups, total] = await Promise.all([Booking.aggregate<{ _id: string; n: number }>([{ $match: match }, { $group: { _id: "$status", n: { $sum: 1 } } }]), Booking.countDocuments(filter)]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page || 1), pages);
  const docs = await Booking.find(filter).sort({ createdAt: -1 }).skip((current - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean();
  return { items: docs.map((b) => ({ ...publicBooking(b), id: String(b._id), seats: b.seats, overbooked: b.overbooked })), counts: Object.fromEntries(groups.map((g) => [g._id, g.n])) as Record<string, number>, pages, page: current };
}

export async function adminBooking(id: string) {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  await connectDB();
  const b = await Booking.findById(id).lean();
  return b && { ...publicBooking(b), id, seats: b.seats, overbooked: b.overbooked, message: b.message, notes: b.notes, tourId: String(b.tour), createdAt: new Date(b.createdAt).toISOString() };
}
export type AdminBooking = NonNullable<Awaited<ReturnType<typeof adminBooking>>>;
