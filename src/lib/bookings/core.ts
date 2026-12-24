import "server-only";
import { connectDB } from "@/lib/db";
import { closePayment, findSettled, type Settled } from "@/lib/payments/gateways";
import { getCreds } from "@/lib/payments/settings";
import type { GatewayKey } from "@/lib/payments/types";
import { Booking, type BookingDoc } from "@/models/Booking";
import { Departure } from "@/models/Departure";

export type News = { booking: BookingDoc; amount: number; first: boolean };

/**
 * Records one completed payment. Safe to call many times for the same payment
 * (the customer's return, webhooks and retries can all arrive): only the first counts.
 */
export async function settle(gateway: GatewayKey, test: boolean, p: Settled): Promise<News | null> {
  await connectDB();
  const attempt = { gateway, ref: p.ref, test, currency: p.currency };
  const before = await Booking.findOneAndUpdate(
    { attempts: { $elemMatch: attempt }, "payments.id": { $ne: p.paymentId } },
    { $push: { payments: { gateway, ref: p.ref, id: p.paymentId, amount: p.amount, at: new Date() } }, $inc: { paid: p.amount }, $set: { test } },
  ).lean();
  const found = before ?? (await Booking.findOne({ attempts: { $elemMatch: attempt } }).lean());
  if (!found) return null;

  const first = Boolean(await Booking.findOneAndUpdate({ _id: found._id, status: "pending" }, { status: "confirmed" }));
  await takeSeats(String(found._id));
  if (!before) return null;
  const booking = await Booking.findById(found._id).lean();
  return booking && { booking, amount: p.amount, first };
}

async function takeSeats(id: string) {
  const b = await Booking.findOneAndUpdate({ _id: id, status: "confirmed", seatsTaken: false }, { seatsTaken: true }).lean();
  if (!b) return;
  const room = await Departure.updateOne(
    { _id: b.departure, $expr: { $gte: [{ $subtract: ["$totalSeats", { $add: ["$bookedSeats", { $ifNull: ["$onlineSeats", 0] }] }] }, b.seats] } },
    { $inc: { onlineSeats: b.seats } },
  );
  if (room.matchedCount) return;
  // two people paid for the last seats at the same moment: keep both, and tell the team
  await Departure.updateOne({ _id: b.departure }, { $inc: { onlineSeats: b.seats } });
  await Booking.updateOne({ _id: id }, { overbooked: true });
}

/** Asks the gateways about every payment page that was opened but not yet paid. */
export async function reconcile(b: BookingDoc, close = false): Promise<News[]> {
  const news: News[] = [];
  for (const a of b.attempts) {
    if (b.payments.some((p) => p.ref === a.ref)) continue;
    const creds = await getCreds(a.gateway, a.test ? "test" : "live");
    if (!creds) continue;
    const paid = await findSettled(a.gateway, creds, a.ref);
    for (const p of paid) {
      const n = await settle(a.gateway, a.test, p);
      if (n) news.push(n);
    }
    if (close && !paid.length) await closePayment(a.gateway, creds, a.ref);
  }
  return news;
}

/** Cancels, and puts the seats back on sale. */
export async function cancel(id: string) {
  await connectDB();
  await Booking.updateOne({ _id: id }, { status: "cancelled" });
  const b = await Booking.findOneAndUpdate({ _id: id, seatsTaken: true }, { seatsTaken: false, overbooked: false }).lean();
  if (b) await Departure.updateOne({ _id: b.departure }, { $inc: { onlineSeats: -b.seats } });
}
