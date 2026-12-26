import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MessageCircle, Phone } from "lucide-react";
import { adminCustomer } from "@/lib/account/customers";
import { requireAdmin } from "@/lib/auth";
import { cash } from "@/lib/bookings/schema";
import { Badge, dates } from "../../bookings/bits";
import Remove from "./Remove";

export const metadata: Metadata = { title: "Customer" };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const c = await adminCustomer((await params).id);
  if (!c) notFound();
  const contact = "flex min-w-0 items-center gap-2 break-all rounded-xl border border-[#1C2226]/20 px-4 py-2.5 text-sm font-semibold hover:border-[#1C2226]";
  const facts = [
    ["Bookings", String(c.booked)],
    ["Paid so far", c.paid || "Nothing"],
    ["Customer since", day(c.joined)],
    ["Last signed in", c.lastSignIn ? day(c.lastSignIn) : "Never"],
  ];
  return (
    <>
      <h1 className="mt-3 break-words text-3xl font-bold">{c.name || c.email}</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={`mailto:${c.email}`} className={contact}><Mail className="size-4 shrink-0" /> {c.email}</a>
        {c.phone && <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className={contact}><Phone className="size-4" /> {c.phone}</a>}
        {c.phone.startsWith("+") && <a href={`https://wa.me/${c.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className={contact}><MessageCircle className="size-4" /> WhatsApp</a>}
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#1C2226]/10 bg-[#1C2226]/10 lg:grid-cols-4">
        {facts.map(([k, v]) => (
          <div key={k} className="bg-white p-4"><dt className="text-sm text-[#1C2226]/65">{k}</dt><dd className="mt-0.5 text-lg font-bold tabular-nums">{v}</dd></div>
        ))}
      </dl>
      <h2 className="mb-3 mt-8 text-xl font-bold">Bookings</h2>
      {c.bookings.length ? (
        <ul className="grid grid-cols-1 gap-2.5">
          {c.bookings.map((b) => (
            <li key={b.id}>
              <Link href={`/admin/bookings/${b.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-2xl border border-[#1C2226]/10 bg-white p-4 transition hover:border-[#1C2226]/35 sm:px-5">
                <span className="min-w-0">
                  <span className="block truncate text-lg font-bold leading-tight">{b.tourName}</span>
                  <span className="block text-sm text-[#1C2226]/65">{dates(b.start, b.end)}, {b.ref}</span>
                  <span className="block text-sm tabular-nums">{cash(b.paid, b.currency)} paid of {cash(b.total, b.currency)}</span>
                </span>
                <Badge b={b} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl bg-white p-5 text-[#1C2226]/65">No bookings yet.</p>
      )}
      {!c.bookings.length && <Remove id={c.id} />}
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/customers" className="flex w-fit items-center gap-1 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226]">
        <ArrowLeft className="size-4" /> Customers
      </Link>
      <Suspense fallback={<div className="mt-4 h-96 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <Detail params={params} />
      </Suspense>
    </div>
  );
}
