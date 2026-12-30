import { categories as sampleCategories, homeTours, type HomeTour } from "@/app/design/home/content";
import { CURRENCIES, MONTHS, type DIFFICULTY, type Currency, type Money } from "./schema";

/** What a tour card needs to show. Safe to send to the browser. */
export type TourCardData = {
  slug: string;
  /** null while the tour has no page of its own yet */
  href: string | null;
  name: string;
  dest: string;
  nights: number;
  places: string;
  image: string;
  from: string;
  to: string;
  rideLevel: string;
  altFt: number | null;
  distanceKm: number | null;
  bestMonths: string;
  prices: Money;
  /** category slugs */
  categories: string[];
  /** open dates only, soonest first */
  departures: { start: string; seatsLeft: number }[];
};
export type ChooserTour = Pick<TourCardData, "slug" | "name" | "dest" | "image" | "nights" | "distanceKm" | "altFt" | "rideLevel" | "prices"> & { difficulty: (typeof DIFFICULTY)[number]; months: number[]; monthsText: string };
export type CardCategory = { key: string; name: string; about: string };

export const pricedIn = (m: Money): Currency[] => CURRENCIES.filter((c) => m[c] != null);

const FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** [6,7,8,9] → "Jun to Sep", [3,4,5,9,10,11] → "Mar to May, Sep to Nov". Runs may cross the new year, such as Oct to Mar. */
export function monthsText(months: number[], long = false) {
  const m = [...new Set(months)].sort((a, b) => a - b);
  const name = (x: number) => (long ? FULL : MONTHS)[x - 1];
  if (m.length === 12) return "All year";
  const runs: number[][] = [];
  for (const x of m) {
    const last = runs.at(-1);
    if (last && last.at(-1) === x - 1) last.push(x);
    else runs.push([x]);
  }
  if (runs.length > 1 && m[0] === 1 && m.at(-1) === 12) runs.push([...runs.pop()!, ...runs.shift()!]);
  return runs.map((r) => (r.length > 2 ? `${name(r[0])} to ${name(r.at(-1)!)}` : r.map(name).join(", "))).join(", ");
}

const fromSample = (t: HomeTour): TourCardData => ({
  slug: t.slug,
  href: null,
  name: t.name,
  dest: t.dest,
  nights: t.nights,
  places: t.places,
  image: t.image,
  from: t.from,
  to: t.to,
  rideLevel: t.rideLevel,
  altFt: t.altFt,
  distanceKm: t.distanceKm,
  bestMonths: t.bestMonths,
  prices: { GBP: t.priceGbp, INR: null, USD: null, EUR: null },
  categories: sampleCategories.filter((c) => c.tours.includes(t.slug)).map((c) => c.key),
  departures: t.departures,
});
export const sampleCards: TourCardData[] = homeTours.map(fromSample);

/**
 * Tours from the admin panel first, then the preview tours that have not been added there yet.
 * A tour added under another URL takes the place of a preview tour for the same destination.
 */
export function withSamples(real: TourCardData[]): TourCardData[] {
  const left = sampleCards.filter((s) => !real.some((r) => r.slug === s.slug));
  for (const r of real) {
    if (sampleCards.some((s) => s.slug === r.slug)) continue;
    const i = left.findIndex((s) => s.dest === r.dest);
    if (i >= 0) left.splice(i, 1);
  }
  return [...real, ...left];
}
