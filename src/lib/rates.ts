import "server-only";
import { cacheLife } from "next/cache";
import type { Rates } from "./money";

const SOURCES = ["https://api.frankfurter.dev/v1/latest?base=GBP&symbols=INR,USD,EUR", "https://open.er-api.com/v6/latest/GBP"];

/** Today's exchange rates. null when no source answers: then only prices typed in the admin are shown. */
export async function getRates(): Promise<Rates | null> {
  "use cache";
  for (const url of SOURCES) {
    try {
      const { rates: r } = await (await fetch(url, { signal: AbortSignal.timeout(6000) })).json();
      if ([r.INR, r.USD, r.EUR].every((n) => typeof n === "number" && n > 0)) {
        cacheLife("days");
        return { GBP: 1, INR: r.INR, USD: r.USD, EUR: r.EUR };
      }
    } catch {
      // try the next one
    }
  }
  cacheLife("minutes");
  return null;
}
