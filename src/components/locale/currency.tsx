"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { fillPrices, fmt, SYMBOL, type Rates } from "@/lib/money";
import { CURRENCIES, type Money } from "@/lib/tours/schema";

/* The visitor's currency, remembered on this device and shared by every price on the page. */
export type Cur = keyof Money;
const KEY = "rb-cur";
const START: Cur = "USD"; // what a new visitor sees

function subscribe(fn: () => void) {
  window.addEventListener("rb:currency", fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener("rb:currency", fn);
    window.removeEventListener("storage", fn);
  };
}

export function useCurrency(available: readonly Cur[]): [Cur, (c: Cur) => void] {
  const saved = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) as Cur | null, () => null);
  const cur = saved && available.includes(saved) ? saved : available.includes(START) ? START : (available[0] ?? START);
  const set = (c: Cur) => {
    localStorage.setItem(KEY, c);
    window.dispatchEvent(new Event("rb:currency"));
  };
  return [cur, set];
}

const RatesContext = createContext<Rates | null>(null);
export const RatesProvider = RatesContext.Provider;

/** A price in the visitor's currency, or `none` when the tour has no price at all. */
export function Price({ prices, className, none = "On request" }: { prices: Partial<Money>; className?: string; none?: string }) {
  const all = fillPrices({ GBP: null, INR: null, USD: null, EUR: null, ...prices }, useContext(RatesContext));
  const [cur] = useCurrency(CURRENCIES.filter((c) => all[c] != null));
  return <span className={className}>{all[cur] == null ? none : fmt(all[cur], cur)}</span>;
}

export function CurrencySwitch({ available, tone = "light" }: { available: Cur[]; tone?: "light" | "dark" }) {
  const [cur, setCur] = useCurrency(available);
  if (available.length < 2) return null;
  return (
    <div role="radiogroup" aria-label="Currency" className={`inline-flex rounded-full p-1 ${tone === "dark" ? "bg-white/10" : "bg-[#1C2226]/[0.07]"}`}>
      {available.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={cur === c}
          onClick={() => setCur(c)}
          className={`rounded-full px-3 py-1.5 text-sm font-bold transition ${cur === c ? (tone === "dark" ? "bg-white text-[#1C2226]" : "bg-[#1C2226] text-white") : "opacity-70 hover:opacity-100"}`}
        >
          {SYMBOL[c]} {c}
        </button>
      ))}
    </div>
  );
}
