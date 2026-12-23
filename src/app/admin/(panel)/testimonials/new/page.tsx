import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { adminListTours } from "@/lib/tours/data";
import PersonEditor from "../../people/PersonEditor";

export const metadata: Metadata = { title: "New testimonial" };

async function Editor() {
  await requireAdmin();
  const tours = await adminListTours();
  return <PersonEditor kind="testimonials" item={null} tours={tours.map((t) => ({ id: t.id, title: t.title }))} />;
}

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
      <Editor />
    </Suspense>
  );
}
