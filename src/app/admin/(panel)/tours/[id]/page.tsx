import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminGetTour, listCategories } from "@/lib/tours/data";
import TourEditor from "../editor/TourEditor";

export const metadata: Metadata = { title: "Edit tour" };

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin();
  const [tour, categories] = await Promise.all([adminGetTour(id), listCategories()]);
  if (!tour) notFound();
  const { id: _id, updatedAt, ...initial } = tour;
  void _id;
  void updatedAt;
  return <TourEditor key={tour.updatedAt} id={id} initial={initial} categories={categories} />;
}

export default function Page({ params }: PageProps<"/admin/tours/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
      <Editor params={params} />
    </Suspense>
  );
}
