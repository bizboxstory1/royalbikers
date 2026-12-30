import "server-only";
import { connectDB } from "@/lib/db";
import { Enquiry } from "@/models/Enquiry";
import { isEnquiryStatus, type EnquiryRecord, type EnquiryStatus } from "./schema";

/* Admin reads, always fresh. Call requireAdmin() first. */

export const PAGE_SIZE = 25;

export async function countNew() {
  await connectDB();
  return Enquiry.countDocuments({ status: "new" });
}

export async function listEnquiries({ status, q, page }: { status: string; q: string; page: number }) {
  await connectDB();
  const search = q.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = search ? { $or: ["name", "email", "phone", "tourName"].map((f) => ({ [f]: { $regex: search, $options: "i" } })) } : {};
  // "all" leaves spam out; it has its own tab
  const filter = { ...match, status: isEnquiryStatus(status) ? status : { $ne: "spam" as const } };
  const [groups, total] = await Promise.all([
    Enquiry.aggregate<{ _id: EnquiryStatus; n: number }>([{ $match: match }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
    Enquiry.countDocuments(filter),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page || 1), pages);
  const docs = await Enquiry.find(filter).sort({ createdAt: -1 }).skip((current - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean();
  const items: EnquiryRecord[] = docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    email: d.email,
    phone: d.phone ?? "",
    riders: d.riders ?? 1,
    tourName: d.tourName ?? "",
    dates: d.dates ?? "",
    message: d.message ?? "",
    details: (d.details ?? []).map((x) => ({ label: x.label ?? "", value: x.value ?? "" })),
    page: d.page ?? "",
    status: d.status,
    notes: d.notes ?? "",
    alert: d.alert,
    createdAt: new Date(d.createdAt).toISOString(),
  }));
  return { items, total, pages, page: current, counts: Object.fromEntries(groups.map((g) => [g._id, g.n])) as Partial<Record<EnquiryStatus, number>> };
}
