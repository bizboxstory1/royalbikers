import "server-only";
import { publicBooking } from "@/lib/bookings/data";
import { cash } from "@/lib/bookings/schema";
import { connectDB } from "@/lib/db";
import type { Currency } from "@/lib/tours/schema";
import { Booking, type BookingDoc } from "@/models/Booking";
import { Customer, type CustomerDoc } from "@/models/Customer";

/** Adds or updates a customer. Never throws: signing in and booking must work without it. */
export async function remember(email: string, about: { name?: string; phone?: string; lastSignIn?: Date }) {
  try {
    await Customer.updateOne({ email }, { $set: about }, { upsert: true });
  } catch (err) {
    console.error("Customer not saved:", err);
  }
}

/* ---------- admin: call requireAdmin() first ---------- */

const PAGE_SIZE = 25;

function summary(c: CustomerDoc, bookings: BookingDoc[]) {
  const paid = new Map<Currency, number>();
  for (const b of bookings) if (!b.test && b.paid) paid.set(b.currency, (paid.get(b.currency) ?? 0) + b.paid);
  return {
    id: String(c._id),
    email: c.email,
    name: c.name,
    phone: c.phone,
    joined: new Date(c.createdAt).toISOString(),
    lastSignIn: c.lastSignIn ? new Date(c.lastSignIn).toISOString() : null,
    booked: bookings.filter((b) => b.status === "confirmed").length,
    unpaid: bookings.filter((b) => b.status === "pending").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
    paid: [...paid].map(([cur, n]) => cash(n, cur)).join(" + "),
  };
}
const owns = (c: CustomerDoc) => (b: BookingDoc) => b.email === c.email || b.account === c.email;

export async function adminCustomers({ q, page }: { q: string; page: number }) {
  await connectDB();
  const search = q.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter = search ? { $or: ["name", "email", "phone"].map((f) => ({ [f]: { $regex: search, $options: "i" } })) } : {};
  const total = await Customer.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page || 1), pages);
  const people = await Customer.find(filter).sort({ createdAt: -1 }).skip((current - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean();
  const emails = people.map((c) => c.email);
  const bookings = await Booking.find({ $or: [{ email: { $in: emails } }, { account: { $in: emails } }] }).lean();
  return { items: people.map((c) => summary(c, bookings.filter(owns(c)))), total, pages, page: current };
}

export async function adminCustomer(id: string) {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  await connectDB();
  const c = await Customer.findById(id).lean();
  if (!c) return null;
  const bookings = await Booking.find({ $or: [{ email: c.email }, { account: c.email }] }).sort({ createdAt: -1 }).limit(200).lean();
  return { ...summary(c, bookings), bookings: bookings.map((b) => ({ ...publicBooking(b), id: String(b._id), overbooked: b.overbooked })) };
}
