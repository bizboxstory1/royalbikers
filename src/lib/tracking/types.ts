import type { Pt, Stop } from "@/lib/map/route";

/** before: not started. waiting: on, but no location yet. off: not switched on. over: finished. */
export type LiveState = "before" | "waiting" | "live" | "off" | "over";
export type LiveView = {
  state: LiveState;
  now: number;
  /** 1 on the first day of the tour, null before and after it */
  day: number | null;
  last: { lat: number; lng: number; at: number; altM: number | null; near: string } | null;
  earlier: Pt[];
  today: Pt[];
};
export type LiveTour = {
  name: string;
  slug: string;
  start: string;
  end: string;
  sample: boolean;
  days: { title: string; from: string; to: string; km: number | null; overnight: string }[];
  line: Pt[];
  stops: Stop[];
};

export type SampleDay = { name: string; day: number; total: number; title: string; km: number | null; overnight: string; route: Pt[]; earlier: Pt[]; today: Pt[]; stops: Stop[] };

/** For the Traccar Client app: every minute or 200 metres while riding, and a sign of life every 10 minutes when stopped. */
export const phoneSettings = (key: string) => new URLSearchParams({ id: key, interval: "60", distance: "200", heartbeat: "600", accuracy: "high", buffer: "true" });
