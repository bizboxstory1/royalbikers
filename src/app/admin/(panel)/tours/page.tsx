import Image from "@/components/Image";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarDays, ExternalLink, Pencil, Plus, Star } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminListTours } from "@/lib/tours/data";
import { DESTINATIONS } from "@/lib/tours/schema";
import Pager from "../../Pager";
import { display } from "../../ui";
import { thumb } from "@/lib/images";
import DuplicateButton from "./DuplicateButton";

export const metadata: Metadata = { title: "Tours" };

const destName = (k: string) => DESTINATIONS.find((d) => d.key === k)?.name ?? k;
const ago = (iso: string) => {
  if (!iso) return "";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return mins <= 1 ? "just now" : `${mins} min ago`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)} h ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

type Search = PageProps<"/admin/tours">["searchParams"];

async function ToursList({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const { items: tours, page, pages } = await adminListTours(Number.parseInt(String((await searchParams).page), 10) || 1);
  if (!tours.length)
    return (
      <div className="rounded-2xl border-2 border-dashed border-[#1C2226]/15 bg-white p-10 text-center">
        <p className="text-lg font-bold">No tours yet</p>
        <p className="mt-1 text-[#1C2226]/60">Add the first tour with its photos, itinerary, route and dates.</p>
        <Link href="/admin/tours/new" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1C2226] px-5 py-3 font-bold text-white">
          <Plus className="size-4" /> New tour
        </Link>
      </div>
    );
  return (
    <>
    <ul className="grid gap-3">
      {tours.map((t) => (
        <li key={t.id} className="group grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 rounded-2xl border border-[#1C2226]/10 bg-white p-3 sm:gap-4 transition hover:border-[#1C2226]/25 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto]">
          <Link href={`/admin/tours/${t.id}`} className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-[#1C2226]/5">
            {t.hero && <Image src={thumb(t.hero, 300)} width={900} height={675} sizes="200px" alt="" className="absolute inset-0 size-full object-cover" />}
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/admin/tours/${t.id}`} className="line-clamp-2 font-bold leading-snug hover:underline sm:text-lg">
                {t.title}
              </Link>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${t.status === "published" ? "bg-[#1E3B34] text-white" : "bg-[#1C2226]/10"}`}>{t.status === "published" ? "Published" : "Draft"}</span>
              {t.featured && <Star className="size-4 fill-[#F4B223] text-[#F4B223]" aria-label="Featured" />}
            </div>
            <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-sm sm:gap-x-4 sm:gap-y-1 text-[#1C2226]/60">
              <span>{destName(t.destination)}</span>
              <span>{t.nights} nights</span>
              <span className="flex items-center gap-1">
                <CalendarDays className="size-3.5" /> {t.upcoming} upcoming date{t.upcoming === 1 ? "" : "s"}
              </span>
              <span className="max-sm:hidden">Edited {ago(t.updatedAt)}</span>
            </p>
          </div>
          <div className="col-span-2 flex gap-1 border-t border-[#1C2226]/10 pt-2.5 max-sm:*:flex-1 max-sm:*:justify-center sm:col-span-1 sm:border-0 sm:pt-0">
            <Link href={`/admin/tours/${t.id}`} className="flex items-center gap-1.5 rounded-xl bg-[#1C2226] px-3.5 py-2 text-sm font-semibold text-white">
              <Pencil className="size-4" /> Edit
            </Link>
            <a href={t.status === "published" ? `/tours/${t.slug}` : `/admin/preview/${t.id}`} target="_blank" className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-[#1C2226]/5">
              <ExternalLink className="size-4" /> {t.status === "published" ? "View" : "Preview"}
            </a>
            <DuplicateButton id={t.id} />
          </div>
        </li>
      ))}
    </ul>
    <Pager page={page} pages={pages} href={(n) => `/admin/tours${n > 1 ? `?page=${n}` : ""}`} />
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 flex sm:mb-8 flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={`${display} text-4xl sm:text-6xl`}>Tours</h1>
          <p className="mt-2 text-[#1C2226]/65">Photos, itinerary, route map, prices and dates for every tour.</p>
        </div>
        <Link href="/admin/tours/new" className="flex items-center gap-2 rounded-xl bg-[#EF7F1A] px-5 py-3 font-bold text-white transition hover:bg-[#d96f10]">
          <Plus className="size-5" /> New tour
        </Link>
      </div>
      <Suspense fallback={<div className="grid gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#1C2226]/5" />)}</div>}>
        <ToursList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
