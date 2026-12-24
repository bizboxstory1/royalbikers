"use server";

import { refresh, updateTag } from "next/cache";
import { after } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { cancel, reconcile } from "@/lib/bookings/core";
import { sendBookingEmails } from "@/lib/bookings/emails";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";

const check = (id: unknown): string => {
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/.test(id)) throw new Error("Invalid booking");
  return id;
};

export async function saveBookingNotes(id: string, notes: string) {
  await requireAdmin();
  await connectDB();
  await Booking.updateOne({ _id: check(id) }, { notes: String(notes).trim().slice(0, 5000) });
  refresh();
}

export async function cancelBooking(id: string) {
  await requireAdmin();
  await cancel(check(id));
  updateTag("tours");
  refresh();
}

/** Only bookings without real money in them can be removed. */
export async function deleteBooking(id: string) {
  await requireAdmin();
  await connectDB();
  const b = await Booking.findById(check(id)).lean();
  if (!b || (b.paid > 0 && !b.test)) return;
  await cancel(id);
  await Booking.deleteOne({ _id: id });
  updateTag("tours");
}

/** Asks Razorpay or Stripe again whether this booking was paid. */
export async function recheckBooking(id: string): Promise<string> {
  await requireAdmin();
  await connectDB();
  const b = await Booking.findById(check(id)).lean();
  if (!b) return "This booking no longer exists.";
  try {
    const news = await reconcile(b);
    if (!news.length) return "No new payment found.";
    updateTag("tours");
    after(async () => {
      for (const n of news) await sendBookingEmails(n);
    });
    refresh();
    return "Payment found and added.";
  } catch (err) {
    return `Couldn't check: ${(err as Error).message}`;
  }
}
