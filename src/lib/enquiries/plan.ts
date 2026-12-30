import { z } from "zod";
import { DESTINATIONS } from "@/lib/tours/schema";

/* The extra answers on the "Customise my tour" page. */
export const TRAVEL = ["Motorcycle", "SUV", "Tempo"] as const;
export const LENGTHS = ["Up to 7 days", "8 to 10 days", "11 to 14 days", "15 days or more"] as const;
export const STAYS = ["Simple and local", "Comfortable hotels", "The best available"] as const;

const place = z.string().refine((k) => DESTINATIONS.some((d) => d.key === k));
export const planSchema = z.object({
  places: z.array(place).max(DESTINATIONS.length),
  length: z.enum(LENGTHS).or(z.literal("")),
  travel: z.array(z.enum(TRAVEL)).max(TRAVEL.length),
  stay: z.enum(STAYS).or(z.literal("")),
  /** pillions, and people in the car */
  passengers: z.number().int().min(0).max(20),
  /** slug of the tour the visitor started from */
  base: z.string().trim().max(120),
});
export type Plan = z.infer<typeof planSchema>;

export const placeName = (key: string) => DESTINATIONS.find((d) => d.key === key)?.name ?? "";

/** What the team reads in the admin and in the email. `base` is the tour's own name. */
export function planDetails(p: Plan, base: string): { label: string; value: string }[] {
  return [
    { label: "Where", value: p.places.map(placeName).join(", ") },
    { label: "Based on", value: base },
    { label: "Length", value: p.length },
    { label: "Travel by", value: p.travel.join(", ") },
    { label: "Hotels", value: p.stay },
    { label: "Passengers", value: p.passengers ? String(p.passengers) : "" },
  ].filter((d) => d.value);
}
