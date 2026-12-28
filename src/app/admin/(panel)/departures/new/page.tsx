import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { tourOptions } from "@/lib/departures/data";
import { display } from "../../../ui";
import DepartureForm from "../DepartureForm";

export const metadata: Metadata = { title: "Add a date" };

async function Form() {
  await requireAdmin();
  const tours = await tourOptions();
  if (!tours.length) return <p>Add a tour first.</p>;
  return <DepartureForm id={null} tourId={tours[0].id} tours={tours} initial={{ startDate: "", endDate: "", totalSeats: 12, bookedSeats: 0, status: "open", note: "" }} />;
}

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/departures" className="flex w-fit items-center gap-1 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226]">
        <ArrowLeft className="size-4" /> Departures
      </Link>
      <h1 className={`${display} mb-6 mt-3 text-4xl sm:text-6xl`}>Add a date</h1>
      <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <Form />
      </Suspense>
    </div>
  );
}
