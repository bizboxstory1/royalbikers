"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getCloudinary, uploadFolder } from "@/lib/cloudinary";
import { requireEnv } from "@/lib/env";
import { deleteUnusedPictures } from "@/lib/media";
import { Tour } from "@/models/Tour";
import { Departure } from "@/models/Departure";
import { Category } from "@/models/Category";
import { Booking } from "@/models/Booking";
import { Testimonial } from "@/models/Testimonial";
import { tourSchema, slugify, type RouteStop } from "@/lib/tours/schema";
import { thin } from "@/lib/map/route";
import { roadRoute } from "@/lib/map/roads";
import { addElevation } from "@/lib/map/elevation";

const validId = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{24}$/.test(id);

export type SaveResult = { ok: true; id: string; slug: string } | { ok: false; error: string; fields?: Record<string, string> };

export async function saveTour(id: string | null, input: unknown): Promise<SaveResult> {
  await requireAdmin();
  if (id !== null && !validId(id)) throw new Error("Invalid id");
  const parsed = tourSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "Some fields need attention.", fields };
  }
  const { departures, ...tour } = parsed.data;
  await connectDB();

  const clash = await Tour.findOne({ slug: tour.slug, ...(id ? { _id: { $ne: id } } : {}) }).select("_id").lean();
  if (clash) return { ok: false, error: "Another tour already uses this URL.", fields: { slug: "Already used by another tour" } };

  const keep = departures.filter((d) => d._id).map((d) => d._id!);
  const gone = id ? await Departure.find({ tour: id, _id: { $nin: keep } }).distinct("_id") : [];
  if (gone.length && (await Booking.exists({ departure: { $in: gone }, status: "confirmed" }))) return { ok: false, error: "A date you removed has paid bookings. Set it to Cancelled instead, or cancel those bookings first." };

  const previous = id ? await Tour.findById(id).select("-route").lean() : null;
  const saved = id
    ? await Tour.findByIdAndUpdate(id, tour, { new: true, runValidators: true })
    : await Tour.create(tour);
  if (!saved) return { ok: false, error: "This tour no longer exists." };

  // keep departures in step with the form: update, add, and remove the ones taken out
  await Departure.deleteMany({ _id: { $in: gone } });
  for (const d of departures) {
    const data = { tour: saved._id, startDate: new Date(d.startDate), endDate: new Date(d.endDate), totalSeats: d.totalSeats, bookedSeats: d.bookedSeats, status: d.status, note: d.note };
    if (d._id) await Departure.findByIdAndUpdate(d._id, data);
    else await Departure.create(data);
  }

  deleteUnusedPictures(previous, tour);
  updateTag("tours");
  updateTag(`tour-${saved.slug}`);
  if (previous && previous.slug !== saved.slug) updateTag(`tour-${previous.slug}`);
  return { ok: true, id: String(saved._id), slug: saved.slug };
}

export async function deleteTour(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();
  if (!validId(id)) throw new Error("Invalid id");
  await connectDB();
  if (await Booking.exists({ tour: id, status: "confirmed" })) return { ok: false, error: "This tour has paid bookings, so it can't be deleted. Switch Published off to hide it instead." };
  const t = await Tour.findByIdAndDelete(id).lean();
  if (t) {
    await Departure.deleteMany({ tour: t._id });
    await Testimonial.updateMany({ tour: t._id }, { $set: { tour: null } });
    deleteUnusedPictures(t);
    updateTag("testimonials");
    updateTag("tours");
    updateTag(`tour-${t.slug}`);
  }
  return { ok: true };
}

export async function duplicateTour(id: string): Promise<SaveResult> {
  await requireAdmin();
  if (!validId(id)) throw new Error("Invalid id");
  await connectDB();
  const t = await Tour.findById(id).lean();
  if (!t) return { ok: false, error: "Tour not found." };
  const { _id, createdAt, updatedAt, ...rest } = t as Record<string, unknown>;
  void _id; void createdAt; void updatedAt;
  let slug = `${t.slug}-copy`;
  for (let i = 2; await Tour.exists({ slug }); i++) slug = `${t.slug}-copy-${i}`;
  const copy = await Tour.create({ ...rest, title: `${t.title} (copy)`, slug, status: "draft" });
  updateTag("tours");
  return { ok: true, id: String(copy._id), slug };
}

/* ---------- categories ---------- */

export async function createCategory(name: string) {
  await requireAdmin();
  const clean = name.trim().slice(0, 60);
  if (!clean) return { ok: false as const, error: "Add a name" };
  await connectDB();
  const slug = slugify(clean);
  const existing = await Category.findOne({ slug }).lean();
  if (existing) return { ok: true as const, category: { id: String(existing._id), name: existing.name, slug } };
  const c = await Category.create({ name: clean, slug, order: await Category.countDocuments() });
  updateTag("categories");
  return { ok: true as const, category: { id: String(c._id), name: c.name, slug } };
}

/** The page address (slug) stays the same, so shared filter links keep working. */
export async function renameCategory(id: string, name: string): Promise<{ ok: true; name: string } | { ok: false; error: string }> {
  await requireAdmin();
  const clean = String(name).trim().slice(0, 60);
  if (!clean) return { ok: false, error: "Add a name." };
  if (!/^[a-f0-9]{24}$/.test(String(id))) return { ok: false, error: "Category not found." };
  await connectDB();
  if (!(await Category.findByIdAndUpdate(id, { name: clean }))) return { ok: false, error: "This category has been deleted." };
  updateTag("categories");
  updateTag("tours");
  return { ok: true, name: clean };
}

/** Only a category that no tour uses can go. */
export async function deleteCategory(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin();
  if (!/^[a-f0-9]{24}$/.test(String(id))) return { ok: false, error: "Category not found." };
  await connectDB();
  const used = await Tour.find({ categories: id }).select("title").lean();
  if (used.length) return { ok: false, error: `Used by ${used.map((t) => t.title).join(", ")}. Take it off there first.` };
  await Category.findByIdAndDelete(id);
  updateTag("categories");
  updateTag("tours");
  return { ok: true };
}

export type UploadSub = "tours" | "itinerary" | "seo" | "team" | "riders" | "blog";

/* ---------- photos: the browser uploads straight to Cloudinary with this signature ---------- */

export async function signUpload(sub: UploadSub) {
  await requireAdmin();
  const cloudinary = getCloudinary();
  const timestamp = Math.round(Date.now() / 1000);
  const folder = uploadFolder(sub);
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, requireEnv("CLOUDINARY_API_SECRET"));
  return { cloudName: requireEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME"), apiKey: requireEnv("CLOUDINARY_API_KEY"), timestamp, folder, signature };
}

/* ---------- route: follow the roads between the stops ---------- */

type RouteResult = { ok: true; line: number[][] } | { ok: false; error: string };

async function withElevation(line: number[][]) {
  try {
    return await addElevation(line);
  } catch {
    return line; // keep the route even if heights are unavailable right now
  }
}

const cleanLine = (line: number[][]) => thin(line.filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])), 1500);

export async function buildRoadRoute(stops: RouteStop[]): Promise<RouteResult> {
  await requireAdmin();
  const pts = stops.filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lng));
  if (pts.length < 2) return { ok: false, error: "Add at least two stops first." };
  try {
    const road = await roadRoute(pts);
    if (!road) return { ok: false, error: "No road route found between these stops. Move a stop closer to a road and try again." };
    return { ok: true, line: await withElevation(cleanLine(road.line)) };
  } catch {
    return { ok: false, error: "The route service didn't respond. Try again in a minute." };
  }
}

/** For an uploaded GPX track: thin it out and add heights if the file had none. */
export async function prepareTrack(line: number[][]): Promise<RouteResult> {
  await requireAdmin();
  const c = cleanLine(line);
  if (c.length < 2) return { ok: false, error: "This file has no track points." };
  return { ok: true, line: await withElevation(c) };
}
