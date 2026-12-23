import type { Money } from "./schema";

/** A start date as the availability page needs it. Safe to send to the browser. */
export type Ride = { id: string; tour: string; start: string; end: string; seatsLeft: number; guaranteed: boolean };
export type AvailabilityTour = { slug: string; name: string; image: string; nights: number; from: string; to: string; prices: Money };

const DAY = 864e5;
export const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => isoDay(new Date(utc(iso).getTime() + n * DAY));
export const daysBetween = (a: string, b: string) => Math.round((utc(b).getTime() - utc(a).getTime()) / DAY);
export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(utc(s).getTime()) && isoDay(utc(s)) === s;
/** "2027-05" plus or minus whole months */
export const addMonths = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
};

export const hasRoom = (r: Ride, riders: number) => r.seatsLeft >= riders;

/**
 * Rides that start on the chosen day, and the closest other ones with enough seats.
 * Without a day, `near` is simply the next rides.
 */
export function findRides(rides: Ride[], { tour, date, riders }: { tour: string; date: string; riders: number }, limit = 4) {
  const mine = rides.filter((r) => !tour || r.tour === tour);
  if (!date) return { exact: [] as Ride[], near: mine.filter((r) => hasRoom(r, riders)).sort((a, b) => a.start.localeCompare(b.start)).slice(0, limit) };
  const gap = (r: Ride) => Math.abs(daysBetween(date, r.start));
  return {
    exact: mine.filter((r) => r.start === date).sort((a, b) => b.seatsLeft - a.seatsLeft),
    near: mine
      .filter((r) => r.start !== date && hasRoom(r, riders))
      .sort((a, b) => gap(a) - gap(b) || a.start.localeCompare(b.start))
      .slice(0, limit),
  };
}

/** "3 days later", "2 weeks earlier": how far a ride is from the day that was asked for. */
export function gapText(from: string, to: string) {
  const n = daysBetween(from, to);
  const abs = Math.abs(n);
  const [count, unit] = abs < 14 ? [abs, "day"] : abs < 60 ? [Math.round(abs / 7), "week"] : [Math.round(abs / 30.4), "month"];
  return `${count} ${unit}${count === 1 ? "" : "s"} ${n > 0 ? "later" : "earlier"}`;
}
