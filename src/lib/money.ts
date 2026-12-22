import type { Currency } from "@/lib/tours/schema";

export const SYMBOL: Record<Currency, string> = { GBP: "£", INR: "₹", USD: "$", EUR: "€" };
export const fmt = (n: number, c: Currency) => `${SYMBOL[c]}${n.toLocaleString(c === "INR" ? "en-IN" : "en-GB")}`;
