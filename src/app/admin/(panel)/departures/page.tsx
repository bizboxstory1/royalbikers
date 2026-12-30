import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminDepartures } from "@/lib/departures/data";
import Pager from "../../Pager";
import { display } from "../../ui";
import { dates } from "../bookings/bits";
import { TourPicker } from "./bits";

export const metadata: Metadata = { title: "Departures" };

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const month = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

async function List({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const past = one(sp.when) === "past";
  const tour = one(sp.tour);
  const { items, tours, upcoming, finished, page, pages } = await adminDepartures({ tour, past, page: Number.parseInt(one(sp.page), 10) || 1 });
  const href = (n: number) => `/admin/departures?${new URLSearchParams({ ...(tour && { tour }), ...(past && { when: "past" }), ...(n > 1 && { page: String(n) }) })}`;
  const months = [...new Set(items.map((d) => month(d.start)))];
  const tab = (label: string, n: number, on: boolean, when?: string) => (
    <Link href={`/admin/departures?${new URLSearchParams({ ...(tour && { tour }), ...(when && { when }) })}`} aria-current={on ? "page" : undefined} className={`rounded-full px-3.5 py-2 text-sm font-bold ${on ? "bg-[#1C2226] text-white" : "bg-white hover:bg-[#1C2226]/10"}`}>
      {label} <span className="tabular-nums opacity-70">{n}</span>
    </Link>
  );
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter by time" className="flex gap-1.5">
          {tab("Upcoming", upcoming, !past)}
          {tab("Finished", finished, past, "past")}
        </nav>
        <TourPicker tours={tours} value={tour} past={past} />
      </div>
      {months.map((m) => (
        <section key={m} className="mb-7">
          <h2 className="mb-2.5 text-lg font-bold">{m}</h2>
          <ul className="grid grid-cols-1 gap-2">
            {items.filter((d) => month(d.start) === m).map((d) => {
              const full = d.status === "sold_out" || d.left === 0;
              const [state, look] = d.status === "cancelled" ? ["Cancelled", "bg-[#1C2226]/10"] : full ? ["Sold out", "bg-[#7B1E2A] text-white"] : [`${d.left} left`, d.left <= 3 ? "bg-[#EF7F1A]" : "bg-[#1E3B34] text-white"];
              return (
                <li key={d.id}>
                  <Link href={`/admin/departures/${d.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-2xl border border-[#1C2226]/10 bg-white p-4 transition hover:border-[#1C2226]/35 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_6rem] sm:px-5">
                    <span className="min-w-0">
                      <span className="block truncate text-lg font-bold leading-tight">{d.tour}</span>
                      <span className="text-sm text-[#1C2226]/65">{dates(d.start, d.end)}</span>
                    </span>
                    <span className="max-sm:col-span-2 max-sm:row-start-2">
                      <span className="block h-1.5 overflow-hidden rounded-full bg-[#1C2226]/10">
                        <span className="block h-full rounded-full bg-[#EF7F1A]" style={{ width: `${Math.min(100, (d.taken / Math.max(1, d.total)) * 100)}%` }} />
                      </span>
                      <span className="mt-1.5 block text-sm tabular-nums text-[#1C2226]/65">
                        {d.taken} of {d.total} seats booked{d.online > 0 && `, ${d.online} on the website`}
                      </span>
                    </span>
                    <span className={`justify-self-end whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${look}`}>{state}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <Pager page={page} pages={pages} href={href} />
      {!items.length && (
        <div className="rounded-2xl border-2 border-dashed border-[#1C2226]/15 bg-white p-10 text-center">
          <p className="text-lg font-bold">{past ? "No finished tours yet" : "No dates coming up"}</p>
          {!past && <p className="mt-1 text-[#1C2226]/65">Add a date so customers can book.</p>}
        </div>
      )}
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <h1 className={`${display} text-4xl sm:text-6xl`}>Departures</h1>
          <p className="mt-2 text-[#1C2226]/65">Every tour date in one place. Open one for its seats and riders.</p>
        </div>
        <Link href="/admin/departures/new" className="flex items-center gap-2 rounded-xl bg-[#EF7F1A] px-5 py-3 font-bold">
          <Plus className="size-5" /> Add a date
        </Link>
      </div>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
