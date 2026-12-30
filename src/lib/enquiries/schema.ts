import { z } from "zod";
import { planSchema } from "./plan";

/** Shared by the website form, the save action and the admin inbox. */
export const ENQUIRY_STATUS = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "booked", label: "Booked" },
  { key: "closed", label: "Closed" },
  { key: "spam", label: "Spam" },
] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUS)[number]["key"];
export const isEnquiryStatus = (v: unknown): v is EnquiryStatus => ENQUIRY_STATUS.some((s) => s.key === v);

const hasLink = (s: string) => /:\/\/|www\./i.test(s);

export const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(80, "That name is too long")
    .refine((s) => !hasLink(s), "Please enter your name"),
  email: z.string().trim().toLowerCase().max(160).pipe(z.email("Please check your email address")),
  phone: z
    .string()
    .trim()
    .max(30, "Please check your phone number")
    .refine((s) => !s || (/^[+\d\s().-]+$/.test(s) && s.replace(/\D/g, "").length >= 7), "Please check your phone number"),
  riders: z.number().int().min(1).max(20),
  /** a tour slug, "custom", or empty when not sure */
  tour: z.string().trim().max(120),
  departure: z.string().regex(/^[a-f0-9]{24}$/).or(z.literal("")),
  /** YYYY-MM, or empty when flexible */
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).or(z.literal("")),
  message: z.string().trim().max(3000, "Please keep the message under 3,000 characters"),
  page: z.string().max(300),
  /** hidden field: people never see it, so anything here comes from a bot */
  trap: z.string().max(500),
  /** only from the "Customise my tour" page */
  plan: planSchema.optional(),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;
export type EnquiryField = keyof EnquiryInput;

export type EnquiryRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  riders: number;
  tourName: string;
  dates: string;
  message: string;
  details: { label: string; value: string }[];
  page: string;
  status: EnquiryStatus;
  notes: string;
  alert: "pending" | "sent" | "failed" | "off";
  createdAt: string;
};
