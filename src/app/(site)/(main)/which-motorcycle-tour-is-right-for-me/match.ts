import type { ChooserTour } from "@/lib/tours/cards";

/** 0 or "" means the question has no answer yet. */
export type Answers = { month: number; skill: 0 | 1 | 2 | 3; land: "" | "high" | "low"; length: "" | "short" | "long" };
export const NO_ANSWERS: Answers = { month: 0, skill: 0, land: "", length: "" };

const HARD = { easy: 1, moderate: 2, challenging: 3, expert: 4 } as const;
const HIGH_FT = 10000;
const LONG_NIGHTS = 11;

/** Riding ability is never bent. When nothing fits, the scenery goes first and the month after it. */
export function match(tours: ChooserTour[], a: Answers): { tours: ChooserTour[]; missed: "" | "land" | "month" } {
  const able = tours.filter((t) => a.skill === 0 || HARD[t.difficulty] <= [0, 2, 3, 4][a.skill]);
  const inMonth = (t: ChooserTour) => !a.month || t.months.includes(a.month);
  const inLand = (t: ChooserTour) => !a.land || (a.land === "high") === ((t.altFt ?? 0) >= HIGH_FT);
  const score = (t: ChooserTour) => {
    const length = !a.length ? 0 : (a.length === "long") === t.nights >= LONG_NIGHTS ? 2 : 0;
    // new riders see the gentlest first, experienced ones the rides that will test them
    const skill = a.skill === 1 ? 2 - HARD[t.difficulty] : a.skill === 3 ? HARD[t.difficulty] - 2 : 0;
    // how many months away the season is, only matters when no tour runs in the chosen month
    const away = a.month && t.months.length ? Math.min(...t.months.map((m) => Math.min(Math.abs(m - a.month), 12 - Math.abs(m - a.month)))) : 0;
    return length + skill - away * 3 + (inLand(t) ? 1.5 : 0);
  };
  const best = (list: ChooserTour[]) => [...list].sort((x, y) => score(y) - score(x)).slice(0, 3);
  const all = able.filter((t) => inMonth(t) && inLand(t));
  if (all.length) return { tours: best(all), missed: "" };
  const month = able.filter(inMonth);
  if (month.length) return { tours: best(month), missed: "land" };
  return { tours: best(able), missed: "month" };
}
