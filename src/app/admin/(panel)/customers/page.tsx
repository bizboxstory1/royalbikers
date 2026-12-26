import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { adminCustomers } from "@/lib/account/customers";
import { requireAdmin } from "@/lib/auth";
import { display } from "../../ui";

export const metadata: Metadata = { title: "Customers" };

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

async function List({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = one(sp.q);
  const { items, total, page, pages } = await adminCustomers({ q, page: Number.parseInt(one(sp.page), 10) || 1 });
  const href = (p: number) => `/admin/customers?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-bold">{total} {total === 1 ? "customer" : "customers"}</p>
        <form action="/admin/customers" className="relative max-sm:w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#1C2226]/45" />
          <input key={q} type="search" name="q" defaultValue={q} maxLength={80} aria-label="Search customers" placeholder="Name, email or phone" className="w-full rounded-full border border-[#1C2226]/15 bg-white py-2.5 pl-10 pr-4 text-[15px] outline-none focus:border-transparent focus:ring-2 focus:ring-[#EF7F1A] sm:w-72" />
        </form>
      </div>
      {items.length ? (
        <ul className="grid grid-cols-1 gap-2.5">
          {items.map((c) => (
            <li key={c.id}>
              <Link href={`/admin/customers/${c.id}`} className="grid grid-cols-1 items-center gap-x-4 gap-y-2 rounded-2xl border border-[#1C2226]/10 bg-white p-4 transition hover:border-[#1C2226]/35 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] sm:px-5">
                <span className="min-w-0">
                  <span className="block truncate text-lg font-bold leading-tight">{c.name || c.email}</span>
                  <span className="block truncate text-sm text-[#1C2226]/65">{c.name ? c.email : "Signed in, no booking yet"}</span>
                </span>
                <span>
                  <span className="block font-semibold">{c.booked ? `${c.booked} ${c.booked === 1 ? "booking" : "bookings"}` : c.unpaid ? "Started, not paid" : "No bookings"}</span>
                  {c.paid && <span className="text-sm tabular-nums text-[#1C2226]/65">Paid {c.paid}</span>}
                </span>
                <span className="text-sm text-[#1C2226]/65 sm:text-right">
                  <span className="block">Since {day(c.joined)}</span>
                  <span className="block">{c.lastSignIn ? `Last signed in ${day(c.lastSignIn)}` : "Guest, never signed in"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-[#1C2226]/15 bg-white p-10 text-center">
          <p className="text-lg font-bold">{q ? `Nothing matches "${q}"` : "No customers yet"}</p>
          <p className="mt-1 text-[#1C2226]/65">{q ? "Try a shorter search." : "Anyone who books or signs in on the website shows up here."}</p>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4 text-sm font-bold">
          {page > 1 ? <Link href={href(page - 1)} className="rounded-xl bg-white px-4 py-2.5">Newer</Link> : <span />}
          <span className="font-normal text-[#1C2226]/65">Page {page} of {pages}</span>
          {page < pages ? <Link href={href(page + 1)} className="rounded-xl bg-white px-4 py-2.5">Older</Link> : <span />}
        </nav>
      )}
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className={`${display} text-4xl sm:text-6xl`}>Customers</h1>
      <p className="mb-5 mt-2 text-[#1C2226]/65 sm:mb-8">Everyone who has booked or signed in on the website, newest first.</p>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
