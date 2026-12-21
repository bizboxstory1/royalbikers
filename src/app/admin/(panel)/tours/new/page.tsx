import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { listCategories } from "@/lib/tours/data";
import { emptyTour } from "@/lib/tours/schema";
import TourEditor from "../editor/TourEditor";

export const metadata: Metadata = { title: "New tour" };

async function Editor() {
  await requireAdmin();
  const categories = await listCategories();
  return <TourEditor id={null} initial={{ ...emptyTour(), title: "", slug: "" }} categories={categories} />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
      <Editor />
    </Suspense>
  );
}
