import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminDeparture, trackingDates } from "@/lib/departures/data";
import { display } from "../../ui";
import { dates } from "../bookings/bits";
import TrackingPanel from "../departures/TrackingPanel";
import DatePicker from "./DatePicker";

export const metadata: Metadata = { title: "Live tracking" };

type Search = Promise<Record<string, string | string[] | undefined>>;

async function Content({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const all = await trackingDates();
  const on = all.filter((d) => d.on);
  const asked = (await searchParams).date;
  // with nothing picked, open the date that is being tracked
  const id = all.find((d) => d.id === asked)?.id ?? on[0]?.id ?? "";
  const d = id ? await adminDeparture(id) : null;
  const tours = [...new Set(all.map((x) => x.tour))].map((name) => ({ name, dates: all.filter((x) => x.tour === name).map((x) => ({ id: x.id, label: `${name}, ${dates(x.start, x.end)}${x.on ? " (tracking on)" : ""}` })) }));
  return (
    <div className="grid grid-cols-1 gap-6">
      {on.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-bold">On now</h2>
          <ul className="flex flex-wrap gap-2">
            {on.map((x) => (
              <li key={x.id}>
                <Link href={`/admin/tracking?date=${x.id}`} scroll={false} aria-current={x.id === id ? "true" : undefined} className={`block rounded-xl px-4 py-2.5 font-semibold ${x.id === id ? "bg-[#1C2226] text-white" : "bg-white hover:bg-[#1C2226]/10"}`}>
                  {x.tour}, {dates(x.start, x.end)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <DatePicker tours={tours} value={id} />
      {d ? (
        <div>
          <h2 className="mb-3 text-2xl font-bold">
            <Link href={`/admin/departures/${d.id}`} className="underline-offset-4 hover:underline">{d.tour}</Link>
            <span className="block text-base font-normal text-[#1C2226]/65">{dates(d.start, d.end)}</span>
          </h2>
          <TrackingPanel d={d} />
        </div>
      ) : (
        <p className="rounded-2xl bg-white p-5 text-[#1C2226]/65">Pick a date to see its two links: one for the guide, one for customers and families.</p>
      )}
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <h1 className={`${display} text-4xl sm:text-6xl`}>Live tracking</h1>
          <p className="mt-2 text-[#1C2226]/65">Switch it on for a tour, send the guide their link, and send customers theirs.</p>
        </div>
        <a href="/track/demo" target="_blank" className="flex items-center gap-2 rounded-xl border border-[#1C2226]/20 bg-white px-4 py-3 font-bold hover:border-[#1C2226]">
          <ExternalLink className="size-4" /> See a sample map
        </a>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
