"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { connectDB } from "@/lib/db";
import { emailReady, teamEmails } from "@/lib/email";
import { requireEnv } from "@/lib/env";
import { Departure } from "@/models/Departure";
import { Enquiry } from "@/models/Enquiry";
import { Tour } from "@/models/Tour";
import { homeTours } from "@/app/design/home/content";
import { sendCustomerCopy, sendTeamAlert } from "./emails";
import { placeName, planDetails } from "./plan";
import { enquirySchema, type EnquiryField } from "./schema";

export type EnquiryResult = { ok: true } | { ok: false; error: string; fields?: Partial<Record<EnquiryField, string>> };

const MAX_PER_SENDER = 5;
const WINDOW_MS = 15 * 60 * 1000;

const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthName = (key: string) => new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

/** Public: anyone can call this, so every value is checked again here. */
export async function sendEnquiry(input: unknown): Promise<EnquiryResult> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) {
    const fields: Partial<Record<EnquiryField, string>> = {};
    for (const i of parsed.error.issues) fields[i.path[0] as EnquiryField] ??= i.message;
    return { ok: false, error: "Please check the highlighted fields.", fields };
  }
  const { trap, departure: departureId, plan, ...q } = parsed.data;

  try {
    await connectDB();

    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const sender = createHmac("sha256", requireEnv("AUTH_SECRET")).update(ip).digest("hex").slice(0, 32);
    const recent = await Enquiry.countDocuments({ sender, createdAt: { $gte: new Date(Date.now() - WINDOW_MS) } });
    if (recent >= MAX_PER_SENDER) return { ok: false, error: "We already have several enquiries from you. Please try again in a few minutes, or message us on WhatsApp." };

    // names and dates come from our own data, never from the browser
    const tour = q.tour && q.tour !== "custom" ? await Tour.findOne({ slug: q.tour, status: "published" }).select("title").lean() : null;
    const base = plan?.base ? await Tour.findOne({ slug: plan.base, status: "published" }).select("title").lean() : null;
    const details = plan ? planDetails(plan, base?.title ?? "") : [];
    const where = plan?.places.map(placeName).join(", ");
    const tourName = plan ? `Custom tour${where ? `: ${where}` : ""}` : q.tour === "custom" ? "A custom tour" : (tour?.title ?? homeTours.find((t) => t.slug === q.tour)?.name ?? "Not sure yet");
    const dep = departureId && tour ? await Departure.findOne({ _id: departureId, tour: tour._id }).select("startDate endDate").lean() : null;
    const dates = dep ? `${day(dep.startDate)} to ${day(dep.endDate)}` : q.month ? monthName(q.month) : "Flexible";

    const spam = Boolean(trap);
    const ready = !spam && emailReady();
    const saved = await Enquiry.create({
      name: q.name,
      email: q.email,
      phone: q.phone,
      riders: q.riders,
      tour: q.tour,
      departure: dep?._id ?? null,
      tourName,
      dates,
      message: q.message,
      details,
      page: q.page,
      sender,
      status: spam ? "spam" : "new",
      alert: ready && teamEmails().length ? "pending" : "off",
    });

    // emails go out after the customer has their answer; the enquiry is already safe in the database
    if (ready) {
      const mail = { id: String(saved._id), name: q.name, email: q.email, phone: q.phone, riders: q.riders, tourName, dates, message: q.message, details };
      after(async () => {
        if (teamEmails().length) {
          let alert: "sent" | "failed" = "sent";
          try {
            await sendTeamAlert(mail);
          } catch (err) {
            alert = "failed";
            console.error("Enquiry alert failed:", err);
          }
          await Enquiry.updateOne({ _id: saved._id }, { alert }).catch(() => {});
        }
        await sendCustomerCopy(mail).catch((err) => console.error("Enquiry confirmation failed:", err));
      });
    }
    return { ok: true };
  } catch (err) {
    console.error("Enquiry not saved:", err);
    return { ok: false, error: "We couldn't send your enquiry just now. Please try again, or message us on WhatsApp." };
  }
}
