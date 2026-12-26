"use server";

import { createHmac, randomBytes, randomInt } from "node:crypto";
import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { after } from "next/server";
import { remember } from "@/lib/account/customers";
import { customerEmail } from "@/lib/account/session";
import { connectDB } from "@/lib/db";
import { requireEnv } from "@/lib/env";
import { createPayment, GatewayError } from "@/lib/payments/gateways";
import { activeGateways, getCreds } from "@/lib/payments/settings";
import { isGateway, type GatewayKey } from "@/lib/payments/types";
import { SITE_URL } from "@/lib/site";
import { Booking, type BookingDoc } from "@/models/Booking";
import { reconcile, type News } from "./core";
import { bookingByToken, getBookable } from "./data";
import { sendBookingEmails } from "./emails";
import { bookingSchema, cash, quote, seatsIn } from "./schema";

/* Public: anyone can call these, so prices, seats and amounts always come from the database. */

export type Pay = { token: string; url: string; razorpay: null | { key: string; order_id: string; amount: number; currency: string; description: string; prefill: { name: string; email: string; contact: string } } };
export type PayResult = { ok: true; pay: Pay } | { ok: false; error: string; fields?: Record<string, string>; token?: string };

const MAX_PER_SENDER = 8;
const WINDOW_MS = 15 * 60 * 1000;
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L
const makeRef = () => `RB-${Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join("")}`;

function announce(news: News[]) {
  if (!news.length) return;
  updateTag("tours"); // seats left
  after(async () => {
    for (const n of news) await sendBookingEmails(n);
  });
}

export async function createBooking(input: unknown): Promise<PayResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { ok: false, error: "Please check the highlighted fields.", fields };
  }
  const q = parsed.data;
  if (q.trap) return { ok: false, error: "Something went wrong. Please message us on WhatsApp." };
  try {
    await connectDB();
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const sender = createHmac("sha256", requireEnv("AUTH_SECRET")).update(ip).digest("hex").slice(0, 32);
    if ((await Booking.countDocuments({ sender, createdAt: { $gte: new Date(Date.now() - WINDOW_MS) } })) >= MAX_PER_SENDER) return { ok: false, error: "That's a lot of tries in a short time. Please wait a few minutes, or message us on WhatsApp." };

    const ride = await getBookable(q.departure);
    if (!ride) return { ok: false, error: "This date can no longer be booked. Please choose another one." };
    const seats = seatsIn(q.counts);
    if (seats > ride.seatsLeft) return { ok: false, error: ride.seatsLeft ? `Only ${ride.seatsLeft} ${ride.seatsLeft === 1 ? "seat is" : "seats are"} left on this date.` : "This date has just sold out. Please choose another one." };
    const bill = quote(ride.prices, ride.depositPercent, q.counts, q.currency);
    if (!bill || bill.total <= 0) return { ok: false, error: "This tour has no price in that currency yet. Please choose another currency." };

    if (bill.total !== q.total) return { ok: false, error: `The price has just been updated to ${cash(bill.total, q.currency)}. Please refresh this page and book again.` };

    const b = await Booking.create({
      ref: makeRef(),
      token: randomBytes(24).toString("base64url"),
      tour: ride.tourId,
      tourSlug: ride.slug,
      tourName: ride.title,
      departure: ride.id,
      startDate: ride.start,
      endDate: ride.end,
      name: q.name,
      email: q.email,
      phone: q.phone,
      account: (await customerEmail()) ?? "",
      message: q.message,
      seats,
      ...bill,
      currency: q.currency,
      sender,
    });
    await remember(q.email, { name: q.name, phone: q.phone });
    return await openPayment(b.toObject() as BookingDoc, q.gateway, q.part);
  } catch (err) {
    console.error("Booking not saved:", err);
    return { ok: false, error: "We couldn't save your booking just now. Nothing was charged. Please try again, or message us on WhatsApp." };
  }
}

/** Pays an unpaid booking, or the balance of a confirmed one. */
export async function payBooking(token: string, gateway: string, part: "deposit" | "full"): Promise<PayResult> {
  if (typeof token !== "string" || !isGateway(gateway)) return { ok: false, error: "Please choose how to pay." };
  try {
    let b = await bookingByToken(token);
    if (!b || b.status === "cancelled") return { ok: false, error: "This booking can't be paid. Please message us on WhatsApp." };
    // an earlier try may have gone through after all, so nobody pays twice
    const news = await reconcile(b, true);
    announce(news);
    if (news.length) return { ok: false, error: "Good news: your earlier payment went through. Refresh this page to see it." };
    b = (await bookingByToken(token))!;
    if (b.status === "pending") {
      const ride = await getBookable(String(b.departure));
      if (!ride || ride.seatsLeft < b.seats) return { ok: false, error: "The seats on this date have gone. Nothing was charged. Please choose another date." };
    }
    return await openPayment(b, gateway, part);
  } catch (err) {
    console.error("Payment not opened:", err);
    return { ok: false, error: "We couldn't open the payment just now. Please try again, or message us on WhatsApp." };
  }
}

async function openPayment(b: BookingDoc, gateway: GatewayKey, part: "deposit" | "full"): Promise<PayResult> {
  const fail = (error: string): PayResult => ({ ok: false, error, token: b.token });
  const g = (await activeGateways()).find((x) => x.key === gateway);
  if (!g || !g.currencies.includes(b.currency)) return fail("This way to pay isn't available right now. Please choose another.");
  if (b.paid > 0 && b.test !== g.test) return fail("Please message us to pay the rest of this booking.");
  if (b.attempts.length >= 12) return fail("Too many tries on this booking. Please message us on WhatsApp.");
  const amount = (part === "deposit" && b.paid < b.deposit ? b.deposit : b.total) - b.paid;
  if (amount <= 0) return fail("This booking is already paid.");
  const creds = await getCreds(gateway, g.test ? "test" : "live");
  if (!creds) return fail("This way to pay isn't available right now. Please choose another.");

  const origin = (await headers()).get("origin") ?? SITE_URL;
  const detail = `${amount < b.total ? (b.paid ? "Balance" : "Deposit") : "Full payment"}, ${b.startDate} to ${b.endDate}, booking ${b.ref}`;
  try {
    const opened = await createPayment(gateway, creds, { ref: b.ref, bookingId: String(b._id), amount, currency: b.currency, title: b.tourName, detail, email: b.email, returnUrl: `${origin}/booking/${b.token}` });
    await Booking.updateOne({ _id: b._id }, { $push: { attempts: { gateway, ref: opened.ref, test: g.test, amount, currency: b.currency, at: new Date() } } });
    return {
      ok: true,
      pay: {
        token: b.token,
        url: opened.url,
        razorpay: gateway === "razorpay" ? { key: creds.keyId, order_id: opened.ref, amount, currency: b.currency, description: `${b.tourName}, ${cash(amount, b.currency)}`, prefill: { name: b.name, email: b.email, contact: b.phone } } : null,
      },
    };
  } catch (err) {
    console.error(`${gateway} refused a payment for ${b.ref}:`, err instanceof GatewayError ? err.message : err);
    return fail("The payment page didn't open, and nothing was charged. Please try again or choose another way to pay.");
  }
}

/** Runs when the customer comes back from paying. True when a payment has been found. */
export async function checkPayment(token: string): Promise<boolean> {
  try {
    const b = await bookingByToken(String(token));
    if (!b) return false;
    const news = await reconcile(b);
    announce(news);
    return news.length > 0;
  } catch (err) {
    console.error("Payment check failed:", err);
    return false;
  }
}
