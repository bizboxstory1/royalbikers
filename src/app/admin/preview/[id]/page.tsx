import { MainFooter, SiteHeader } from "@/components/design/SiteChrome";
import { saira } from "@/lib/fonts";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import TourBody from "@/components/tour/TourBody";
import { requireAdmin } from "@/lib/auth";
import { adminGetTour } from "@/lib/tours/data";

export const metadata: Metadata = { title: "Tour preview" };

/* A tour exactly as visitors will see it, drafts included. Only for signed-in admins. */
async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin();
  const tour = await adminGetTour(id);
  if (!tour) notFound();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-[#F4B223] px-4 py-2 text-center text-sm font-semibold text-[#1C2226]">
        <span>{tour.status === "published" ? "Preview. This tour is live on the website." : "Preview. This tour is a draft, so visitors can't see it yet."}</span>
        <Link href={`/admin/tours/${id}`} className="underline underline-offset-4">
          Back to editing
        </Link>
      </div>
      <div className="relative">
        <SiteHeader />
        <TourBody t={{ ...tour, departures: tour.departures.filter((d) => d.startDate >= today) }} />
      </div>
      <MainFooter />
    </>
  );
}

export default function Page({ params }: PageProps<"/admin/preview/[id]">) {
  return (
    <div id="top" className={`${saira.className} min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <Suspense fallback={<div className="min-h-[88svh] animate-pulse bg-[#1C2226]" />}>
        <Preview params={params} />
      </Suspense>
    </div>
  );
}
