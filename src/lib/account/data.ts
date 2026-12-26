import "server-only";
import { publicBooking } from "@/lib/bookings/data";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";

const mine = (email: string) => ({ $or: [{ email }, { account: email }] });

/** Every booking made with this email or while signed in with it. Unpaid ones drop out after two weeks. */
export async function bookingsOf(email: string) {
  await connectDB();
  const docs = await Booking.find(mine(email)).sort({ startDate: 1, createdAt: -1 }).limit(100).lean();
  const today = new Date().toISOString().slice(0, 10);
  const fresh = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const all = docs
    .filter((b) => b.status !== "pending" || (b.startDate > today && new Date(b.createdAt).getTime() > fresh))
    .map((b) => ({ ...publicBooking(b), canPay: b.status !== "cancelled" && b.paid < b.total && b.startDate > today }));
  return {
    upcoming: all.filter((b) => b.status !== "cancelled" && b.end >= today),
    past: all.filter((b) => b.status === "cancelled" || b.end < today).reverse(),
  };
}
export type AccountBooking = Awaited<ReturnType<typeof bookingsOf>>["upcoming"][number];

/** Fills in the booking form for someone who has booked before. */
export async function lastDetails(email: string) {
  await connectDB();
  const b = await Booking.findOne({ email }).sort({ createdAt: -1 }).select("name phone").lean();
  return { email, name: b?.name ?? "", phone: b?.phone ?? "" };
}
