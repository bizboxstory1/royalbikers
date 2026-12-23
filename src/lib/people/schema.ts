import { z } from "zod";
import { imageSchema } from "@/lib/tours/schema";

/* Team members and testimonials, shared by the admin forms, the actions and the website. */

export const LIMITS = { name: 60, role: 80, about: 220, from: 60, quote: 320 } as const;

const line = (what: string, max: number) => z.string().trim().max(max, `${what} can be up to ${max} characters.`);

export const memberSchema = z.object({
  name: line("The name", LIMITS.name).min(1, "Add a name."),
  role: line("The role", LIMITS.role).default(""),
  about: line("The bio", LIMITS.about).default(""),
  photo: imageSchema.nullable().refine((p) => p !== null, "Add a photo. The team section is built around it."),
  visible: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  name: line("The name", LIMITS.name).min(1, "Add the rider's name."),
  from: line("The country", LIMITS.from).default(""),
  quote: line("The quote", LIMITS.quote).min(1, "Add what the rider said."),
  tour: z.union([z.literal(""), z.string().regex(/^[a-f0-9]{24}$/)]).default(""),
  photo: imageSchema.nullable().default(null),
  visible: z.boolean().default(true),
});

export type MemberInput = z.infer<typeof memberSchema>;
export type TestimonialInput = z.infer<typeof testimonialSchema>;
export type AdminMember = Omit<MemberInput, "photo"> & { id: string; photo: z.infer<typeof imageSchema> | null };
export type AdminTestimonial = TestimonialInput & { id: string };

export type Member = { id: string; name: string; role: string; about: string; photo: string };
export type Quote = { id: string; quote: string; name: string; from: string; photo: string; tour: string };

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
