"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { isEnquiryStatus } from "@/lib/enquiries/schema";
import { Enquiry } from "@/models/Enquiry";

const validId = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{24}$/.test(id);

export async function setStatus(id: string, status: string) {
  await requireAdmin();
  if (!validId(id) || !isEnquiryStatus(status)) throw new Error("Invalid enquiry update");
  await connectDB();
  await Enquiry.updateOne({ _id: id }, { status });
  refresh();
}

export async function saveNotes(id: string, notes: string) {
  await requireAdmin();
  if (!validId(id) || typeof notes !== "string") throw new Error("Invalid enquiry update");
  await connectDB();
  await Enquiry.updateOne({ _id: id }, { notes: notes.trim().slice(0, 5000) });
  refresh();
}

export async function deleteEnquiry(id: string) {
  await requireAdmin();
  if (!validId(id)) throw new Error("Invalid enquiry");
  await connectDB();
  await Enquiry.deleteOne({ _id: id });
  refresh();
}
