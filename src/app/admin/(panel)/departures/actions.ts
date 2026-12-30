"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { newSecret } from "@/lib/tracking/data";
import { departureSchema } from "@/lib/tours/schema";
import { Booking } from "@/models/Booking";
import { Departure } from "@/models/Departure";
import { Tour } from "@/models/Tour";
import { TrackPoint } from "@/models/TrackPoint";

export type DepartureResult = { ok: boolean; error?: string; id?: string };
const valid = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{24}$/.test(id);
const refreshTour = (slug?: string) => {
  updateTag("tours");
  if (slug) updateTag(`tour-${slug}`);
};

/** Adds a date (id is null) or changes one. */
export async function saveDeparture(id: string | null, tourId: string, input: unknown): Promise<DepartureResult> {
  await requireAdmin();
  const parsed = departureSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { startDate, endDate, totalSeats, bookedSeats, status, note } = parsed.data;
  if (endDate < startDate) return { ok: false, error: "The end date is before the start date." };
  if (!valid(tourId) || (id !== null && !valid(id))) return { ok: false, error: "Pick a tour." };
  await connectDB();
  const old = id ? await Departure.findById(id).lean() : null;
  if (id && !old) return { ok: false, error: "This date has been deleted." };
  const tour = await Tour.findById(old?.tour ?? tourId).select("slug").lean();
  if (!tour) return { ok: false, error: "This tour no longer exists." };

  const online = old?.onlineSeats ?? 0;
  if (bookedSeats + online > totalSeats) return { ok: false, error: `${bookedSeats + online} seats are taken, so there can't be only ${totalSeats} in total.` };
  const start = new Date(startDate);
  const end = new Date(endDate);
  const moved = old && (+old.startDate !== +start || +old.endDate !== +end);
  // customers booked and paid for the dates on their booking
  if (moved && (await Booking.exists({ departure: id, status: "confirmed" }))) return { ok: false, error: "Customers have paid for these dates, so they can't be changed. Add a new date instead." };

  const data = { startDate: start, endDate: end, totalSeats, bookedSeats, status, note };
  const saved = old ? await Departure.findByIdAndUpdate(id, data) : await Departure.create({ ...data, tour: tour._id });
  if (!saved) return { ok: false, error: "This date has been deleted." };
  refreshTour(tour.slug);
  return { ok: true, id: String(saved._id) };
}

export async function deleteDeparture(id: string): Promise<DepartureResult> {
  await requireAdmin();
  if (!valid(id)) return { ok: false, error: "Date not found." };
  await connectDB();
  if (await Booking.exists({ departure: id, status: "confirmed" })) return { ok: false, error: "This date has paid bookings. Set it to Cancelled instead, or cancel those bookings first." };
  const d = await Departure.findByIdAndDelete(id);
  await TrackPoint.deleteMany({ departure: id });
  if (d) refreshTour((await Tour.findById(d.tour).select("slug").lean())?.slug);
  return { ok: true };
}

/** Switches live tracking on or off. Only points sent while it is on are kept. */
export async function setTracking(id: string, on: boolean): Promise<DepartureResult> {
  await requireAdmin();
  if (!valid(id)) return { ok: false, error: "Date not found." };
  await connectDB();
  const d = await Departure.findById(id).select("tracking").lean();
  if (!d) return { ok: false, error: "This date has been deleted." };
  await Departure.updateOne({ _id: id }, { $set: { "tracking.enabled": on === true, ...(on === true && { "tracking.since": new Date(), "tracking.deviceId": d.tracking?.deviceId || newSecret(18) }) } });
  return { ok: true };
}

/** A new family link: the old one stops working for everybody who has it. */
export async function newFamilyLink(id: string): Promise<DepartureResult> {
  await requireAdmin();
  if (!valid(id)) return { ok: false, error: "Date not found." };
  await connectDB();
  await Departure.updateOne({ _id: id }, { $set: { "tracking.code": newSecret(12) } });
  return { ok: true };
}
