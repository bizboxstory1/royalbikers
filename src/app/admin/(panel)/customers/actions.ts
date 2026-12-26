"use server";

import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Customer } from "@/models/Customer";

/** Only for someone without bookings: those have to stay for the accounts. */
export async function deleteCustomer(id: string): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/.test(id)) return { ok: false, error: "Customer not found." };
  await connectDB();
  const c = await Customer.findById(id).lean();
  if (!c) return { ok: true };
  if (await Booking.exists({ $or: [{ email: c.email }, { account: c.email }] })) return { ok: false, error: "This customer has bookings, so they can't be deleted." };
  await Customer.deleteOne({ _id: id });
  return { ok: true };
}
