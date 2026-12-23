import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { faceThumb, thumb } from "@/lib/images";
import type { TourImage } from "@/lib/tours/schema";
import { TeamMember, type TeamMemberDoc } from "@/models/TeamMember";
import { Testimonial, type TestimonialDoc } from "@/models/Testimonial";
import type { AdminMember, AdminTestimonial, Member, Quote } from "./schema";

const ORDER = { order: 1, createdAt: 1 } as const;
// photos come out of the database as plain mixed values
const image = (p: unknown) => (p ? (JSON.parse(JSON.stringify(p)) as TourImage) : null);

/* ---------- website ---------- */

export async function getTeam(): Promise<Member[]> {
  "use cache";
  cacheTag("team");
  cacheLife("hours");
  await connectDB();
  const docs = await TeamMember.find({ visible: true }).sort(ORDER).lean();
  return docs.map((d) => ({ id: String(d._id), name: d.name, role: d.role, about: d.about, photo: thumb(image(d.photo)?.url ?? "", 1000) }));
}

export async function getTestimonials(): Promise<Quote[]> {
  "use cache";
  cacheTag("testimonials");
  cacheLife("hours");
  await connectDB();
  const docs = await Testimonial.find({ visible: true }).sort(ORDER).lean();
  return docs.map((d) => ({ id: String(d._id), name: d.name, from: d.from, quote: d.quote, tour: d.tour ? String(d.tour) : "", photo: faceThumb(image(d.photo)?.url ?? "", 160) }));
}

/* ---------- admin (call requireAdmin first) ---------- */

type WithId<T> = T & { _id: unknown };
const adminMember = (d: WithId<TeamMemberDoc>): AdminMember => ({ id: String(d._id), name: d.name, role: d.role, about: d.about, photo: image(d.photo), visible: d.visible });
const adminTestimonial = (d: WithId<TestimonialDoc>): AdminTestimonial => ({ id: String(d._id), name: d.name, from: d.from, quote: d.quote, tour: d.tour ? String(d.tour) : "", photo: image(d.photo), visible: d.visible });
const validId = (id: string) => /^[a-f0-9]{24}$/.test(id);

export async function adminGetMember(id: string) {
  if (!validId(id)) return null;
  await connectDB();
  const d = await TeamMember.findById(id).lean();
  return d && adminMember(d);
}

export async function adminGetTestimonial(id: string) {
  if (!validId(id)) return null;
  await connectDB();
  const d = await Testimonial.findById(id).lean();
  return d && adminTestimonial(d);
}

export async function adminListTeam(): Promise<AdminMember[]> {
  await connectDB();
  const docs = await TeamMember.find().sort(ORDER).lean();
  return docs.map(adminMember);
}

export async function adminListTestimonials(): Promise<AdminTestimonial[]> {
  await connectDB();
  const docs = await Testimonial.find().sort(ORDER).lean();
  return docs.map(adminTestimonial);
}
