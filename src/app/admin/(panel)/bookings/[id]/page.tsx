import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MessageCircle, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminBooking } from "@/lib/bookings/data";
import { cash } from "@/lib/bookings/schema";
import { Card } from "../../tours/editor/fields";
import { Badge, dates } from "../bits";
import Controls from "./Controls";

export const metadata: Metadata = { title: "Booking" };

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const b = await adminBooking((await params).id);
  if (!b) notFound();
  const contact = "flex items-center gap-2 rounded-xl border border-[#1C2226]/20 px-4 py-2.5 text-sm font-semibold hover:border-[#1C2226]";
  const left = Math.max(0, b.total - b.paid);
  return (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{b.name}</h1>
        <Badge b={b} />
      </div>
      <p className="mt-1 text-[#1C2226]/65">
        Booking {b.ref}, made {when(b.createdAt)}
      </p>
      {b.overbooked && <p className="mt-4 rounded-xl bg-[#B42318]/10 p-4 font-semibold text-[#B42318]">This date is over its seat limit. Two customers paid for the last seats at the same time.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={`mailto:${b.email}?subject=${encodeURIComponent(`Your booking ${b.ref}`)}`} className={contact}><Mail className="size-4" /> {b.email}</a>
        <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} className={contact}><Phone className="size-4" /> {b.phone}</a>
        {b.phone.startsWith("+") && <a href={`https://wa.me/${b.phone.replace(/\D/g, "")}`} target="_blank" className={contact}><MessageCircle className="size-4" /> WhatsApp</a>}
      </div>
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <Card title={b.tourName} hint={dates(b.start, b.end)}>
          <ul className="grid gap-2.5">
            {b.items.map((i) => (
              <li key={i.key} className="flex justify-between gap-4">
                <span>{i.qty} x {i.label}</span>
                <span className="tabular-nums">{cash(i.qty * i.each, b.currency)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-4 border-t border-[#1C2226]/10 pt-2.5 font-bold"><span>Total</span><span className="tabular-nums">{cash(b.total, b.currency)}</span></li>
          </ul>
          {b.message && <p className="mt-4 whitespace-pre-line rounded-xl bg-[#F3F4F2] p-3">{b.message}</p>}
        </Card>
        <Card title="Payments" hint={left ? `${cash(left, b.currency)} left to pay` : "All paid"}>
          {b.payments.length ? (
            <ul className="grid gap-3">
              {b.payments.map((p) => (
                <li key={p.id} className="flex justify-between gap-4">
                  <span className="min-w-0">
                    <span className="block font-semibold">{p.gateway}, {when(p.at)}</span>
                    <span className="block break-all text-sm text-[#1C2226]/65">{p.id}</span>
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">{cash(p.amount, b.currency)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[#1C2226]/65">Nothing paid yet.</p>
          )}
        </Card>
      </div>
      <Controls id={b.id} token={b.token} notes={b.notes} status={b.status} opened={b.opened} canDelete={b.test || b.paid === 0} />
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/bookings" className="flex w-fit items-center gap-1 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226]">
        <ArrowLeft className="size-4" /> Bookings
      </Link>
      <Suspense fallback={<div className="mt-4 h-96 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <Detail params={params} />
      </Suspense>
    </div>
  );
}
