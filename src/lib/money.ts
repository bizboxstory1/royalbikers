import type { Currency, Money } from "@/lib/tours/schema";

export const SYMBOL: Record<Currency, string> = { GBP: "£", INR: "₹", USD: "$", EUR: "€" };
export const CURRENCY_NAME: Record<Currency, string> = { GBP: "British pound", INR: "Indian rupee", USD: "US dollar", EUR: "Euro" };
export const fmt = (n: number, c: Currency) => `${SYMBOL[c]}${n.toLocaleString(c === "INR" ? "en-IN" : "en-GB")}`;

/** How much one pound is worth in each currency. */
export type Rates = Record<Currency, number>;

/**
 * Fills in the currencies the team has not priced: converted from pounds (or from the first
 * price there is) and rounded to a tidy number. A price typed in the admin is never touched.
 */
export function fillPrices(m: Money, rates: Rates | null): Money {
  const base = (["GBP", "INR", "USD", "EUR"] as const).find((c) => m[c] != null);
  if (!rates || !base) return m;
  const to = (c: Currency) => {
    if (m[c] != null) return m[c];
    const step = c === "INR" ? 500 : 10;
    return Math.max(step, Math.round(((m[base]! / rates[base]) * rates[c]) / step) * step);
  };
  return { GBP: to("GBP"), INR: to("INR"), USD: to("USD"), EUR: to("EUR") };
}
