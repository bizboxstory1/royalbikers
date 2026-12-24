import { z } from "zod";
import { SYMBOL } from "@/lib/money";
import { CURRENCIES, type Currency, type Money } from "@/lib/tours/schema";
import { GATEWAYS } from "@/lib/payments/types";

/** What can be booked. `seat`: does it use up a place on the tour? */
export const PLACES = [
  { key: "rider", label: "Rider", many: "Riders", hint: "On your own Royal Enfield", seat: true },
  { key: "pillion", label: "Pillion", many: "Pillions", hint: "Riding behind someone", seat: true },
  { key: "seat", label: "Support vehicle", many: "Support vehicle", hint: "For partners who'd rather not ride", seat: true },
  { key: "singleRoom", label: "Single room", many: "Single rooms", hint: "Extra, for a room of your own", seat: false },
] as const;
export type PlaceKey = (typeof PLACES)[number]["key"];
export type Counts = Record<PlaceKey, number>;
export type Prices = Record<PlaceKey, Money>;

const count = z.number().int().min(0).max(20);
export const bookingSchema = z.object({
  departure: z.string().regex(/^[a-f0-9]{24}$/),
  counts: z.object({ rider: count.min(1, "Add at least one rider"), pillion: count, seat: count, singleRoom: count }),
  currency: z.enum(CURRENCIES),
  /** the total the customer saw, so nobody is charged a price that changed meanwhile */
  total: z.number().int(),
  part: z.enum(["deposit", "full"]),
  gateway: z.enum(GATEWAYS.map((g) => g.key) as ["stripe", "razorpay"]),
  name: z.string().trim().min(2, "Please enter your name").max(80, "That name is too long").refine((s) => !/:\/\/|www\./i.test(s), "Please enter your name"),
  email: z.string().trim().toLowerCase().max(160).pipe(z.email("Please check your email address")),
  phone: z.string().trim().max(30).refine((s) => /^[+\d\s().-]+$/.test(s) && s.replace(/\D/g, "").length >= 7, "Please add a phone number we can reach you on"),
  message: z.string().trim().max(2000, "Please keep this under 2,000 characters"),
  trap: z.string().max(200),
});
export type BookingInput = z.infer<typeof bookingSchema>;

export const seatsIn = (c: Counts) => PLACES.reduce((n, p) => n + (p.seat ? c[p.key] : 0), 0);

/** Works out the bill in pence, paise or cents. null when something chosen has no price in this currency. */
export function quote(prices: Prices, depositPercent: number, c: Counts, cur: Currency) {
  const items: { key: PlaceKey; label: string; qty: number; each: number }[] = [];
  for (const p of PLACES) {
    if (!c[p.key]) continue;
    const each = prices[p.key][cur];
    if (each == null) return null;
    items.push({ key: p.key, label: p.label, qty: c[p.key], each: Math.round(each * 100) });
  }
  const total = items.reduce((n, i) => n + i.qty * i.each, 0);
  const pct = depositPercent > 0 && depositPercent < 100 ? depositPercent : 100;
  return { items, total, deposit: Math.min(total, Math.ceil((total * pct) / 10000) * 100) }; // whole pounds or rupees
}

/** 72500 → £725, 72550 → £725.50 */
export const cash = (minor: number, c: Currency) => {
  const n = minor / 100;
  return `${SYMBOL[c]}${n.toLocaleString(c === "INR" ? "en-IN" : "en-GB", Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const BOOKING_STATUS = [
  { key: "confirmed", label: "Confirmed" },
  { key: "pending", label: "Not paid" },
  { key: "cancelled", label: "Cancelled" },
] as const;
