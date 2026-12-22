import { categories as sampleCategories, homeTours, type HomeTour } from "@/app/design/home/content";
import { CURRENCIES, MONTHS, type Currency, type Money } from "./schema";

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
export type CardCategory = { key: string; name: string; about: string };

export const pricedIn = (m: Money): Currency[] => CURRENCIES.filter((c) => m[c] != null);

const FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** [6,7,8,9] → "Jun to Sep". Also reads runs across the new year, such as Oct to Mar. */
export function monthsText(months: number[], long = false) {
  const m = [...new Set(months)].sort((a, b) => a - b);
  const name = (x: number) => (long ? FULL : MONTHS)[x - 1];
  if (m.length === 12) return "All year";
  const gaps = m.map((v, i) => (i === m.length - 1 ? m[0] + 12 - v : m[i + 1] - v) > 1);
  if (m.length > 2 && gaps.filter(Boolean).length === 1) {
    const last = gaps.indexOf(true);
    return `${name(m[(last + 1) % m.length])} to ${name(m[last])}`;
  }
  return m.map(name).join(", ");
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
