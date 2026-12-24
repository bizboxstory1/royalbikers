import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CreditCard, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminBookings } from "@/lib/bookings/data";
import { BOOKING_STATUS, cash } from "@/lib/bookings/schema";
import { activeGateways } from "@/lib/payments/settings";
import { display } from "../../ui";
import { Badge, dates } from "./bits";

export const metadata: Metadata = { title: "Bookings" };

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function List({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = BOOKING_STATUS.some((s) => s.key === one(sp.status)) ? one(sp.status) : "all";
  const q = one(sp.q);
  const [{ items, counts, page, pages }, gateways] = await Promise.all([adminBookings({ status, q, page: Number.parseInt(one(sp.page), 10) || 1 }), activeGateways()]);
  const href = (s: string, p = 1) => {
    const u = new URLSearchParams({ ...(s !== "all" && { status: s }), ...(q && { q }), ...(p > 1 && { page: String(p) }) });
    return `/admin/bookings${u.size ? `?${u}` : ""}`;
  };
  const tabs = [{ key: "all", label: "All", n: Object.values(counts).reduce((a, b) => a + b, 0) }, ...BOOKING_STATUS.map((s) => ({ ...s, n: counts[s.key] ?? 0 }))];
  return (
    <>
      {!gateways.length && (
        <Link href="/admin/settings/payments" className="mb-5 flex items-start gap-3 rounded-2xl bg-[#FBE6B4] p-4 text-[15px]">
          <CreditCard className="mt-0.5 size-5 shrink-0" />
          <span>
            <strong className="underline underline-offset-4">Set up Razorpay or Stripe</strong> to take bookings on the website. Until then, Book buttons open the enquiry form.
          </span>
        </Link>
      )}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter by status" className="flex gap-1.5 max-sm:-mx-4 max-sm:w-screen max-sm:overflow-x-auto max-sm:px-4 max-sm:[scrollbar-width:none]">
          {tabs.map((t) => (
            <Link key={t.key} href={href(t.key)} aria-current={status === t.key ? "page" : undefined} className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-bold transition ${status === t.key ? "bg-[#1C2226] text-white" : "bg-white hover:bg-[#1C2226]/10"}`}>
              {t.label} <span className="tabular-nums opacity-70">{t.n}</span>
            </Link>
          ))}
        </nav>
        <form action="/admin/bookings" className="relative max-sm:w-full">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#1C2226]/45" />
          <input key={q} type="search" name="q" defaultValue={q} maxLength={80} aria-label="Search bookings" placeholder="Name, booking number or tour" className="w-full rounded-full border border-[#1C2226]/15 bg-white py-2.5 pl-10 pr-4 text-[15px] outline-none focus:border-transparent focus:ring-2 focus:ring-[#EF7F1A] sm:w-72" />
        </form>
      </div>
      {items.length ? (
        <ul className="grid grid-cols-1 gap-2.5">
          {items.map((b) => (
            <li key={b.id}>
              <Link href={`/admin/bookings/${b.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-2xl border border-[#1C2226]/10 bg-white p-4 transition hover:border-[#1C2226]/35 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_9rem_11rem] sm:px-5">
                <span className="min-w-0">
                  <span className="block truncate text-lg font-bold leading-tight">{b.name}</span>
                  <span className="text-sm tabular-nums text-[#1C2226]/65">{b.ref}</span>
                </span>
                <span className="min-w-0 max-sm:col-span-2 max-sm:row-start-2">
                  <span className="block truncate font-semibold">{b.tourName}</span>
                  <span className="text-sm text-[#1C2226]/65">
                    {dates(b.start, b.end)}, {b.seats} {b.seats === 1 ? "seat" : "seats"}
                  </span>
                </span>
                <span className="tabular-nums max-sm:col-span-2 max-sm:row-start-3">
                  <span className="font-bold">{cash(b.paid, b.currency)}</span> <span className="text-sm text-[#1C2226]/65 sm:block">of {cash(b.total, b.currency)}</span>
                </span>
                <Badge b={b} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-[#1C2226]/15 bg-white p-10 text-center">
          <p className="text-lg font-bold">{q ? `Nothing matches "${q}"` : "No bookings here"}</p>
          <p className="mt-1 text-[#1C2226]/65">{q ? "Try a shorter search." : "Bookings made on the website show up on this page."}</p>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4 text-sm font-bold">
          {page > 1 ? <Link href={href(status, page - 1)} className="rounded-xl bg-white px-4 py-2.5">Newer</Link> : <span />}
          <span className="font-normal text-[#1C2226]/65">Page {page} of {pages}</span>
          {page < pages ? <Link href={href(status, page + 1)} className="rounded-xl bg-white px-4 py-2.5">Older</Link> : <span />}
        </nav>
      )}
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>Bookings</h1>
      <p className="mb-5 mt-2 text-[#1C2226]/65 sm:mb-8">Booked and paid on the website, newest first.</p>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
