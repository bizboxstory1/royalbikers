import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { SITE_URL } from "@/lib/site";
import { adminTracking } from "@/lib/tracking/data";
import { phoneSettings } from "@/lib/tracking/types";
import { ArrowLeft, Mail, MessageCircle, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { cash } from "@/lib/bookings/schema";
import { adminDeparture, tourOptions } from "@/lib/departures/data";
import { Badge, dates } from "../../bookings/bits";
import DepartureForm from "../DepartureForm";
import { PrintButton } from "../bits";
import Tracking from "../Tracking";

export const metadata: Metadata = { title: "Departure" };

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const d = await adminDeparture((await params).id);
  if (!d) notFound();
  const nights = (await tourOptions()).find((t) => t.id === d.tourId)?.nights ?? 0;
  const track = await adminTracking(d.id);
  // the app reads its settings from this address; in a browser it opens the setup page
  const setup = `${SITE_URL}/api/track?${phoneSettings(track.key)}`;
  const qr = track.on ? await QRCode.toString(setup, { type: "svg", margin: 1 }) : "";
  const going = d.bookings.filter((b) => b.status === "confirmed");
  const others = d.bookings.filter((b) => b.status !== "confirmed");
  const facts = [["Seats", d.total], ["Website", d.online], ["Outside", d.offline], ["Left", d.left]] as const;
  const icon = "grid size-10 place-items-center rounded-full border border-[#1C2226]/20 hover:border-[#1C2226] print:hidden";
  return (
    <>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{d.tour}</h1>
          <p className="mt-1 text-lg text-[#1C2226]/65">{dates(d.start, d.end)}</p>
        </div>
        {going.length > 0 && <PrintButton />}
      </div>
      <dl className="mt-5 grid grid-cols-4 gap-px overflow-hidden rounded-2xl border border-[#1C2226]/10 bg-[#1C2226]/10">
        {facts.map(([k, v]) => (
          <div key={k} className="bg-white p-3 sm:p-4"><dt className="text-sm text-[#1C2226]/65">{k}</dt><dd className="text-2xl font-bold tabular-nums">{v}</dd></div>
        ))}
      </dl>

      <h2 className="mb-3 mt-8 text-xl font-bold">Who is going</h2>
      {going.length ? (
        <ul className="grid grid-cols-1 gap-2.5">
          {going.map((b) => (
            <li key={b.id} className="grid grid-cols-1 gap-3 rounded-2xl border border-[#1C2226]/10 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center sm:px-5">
              <div className="min-w-0">
                <Link href={`/admin/bookings/${b.id}`} className="block truncate text-lg font-bold leading-tight underline-offset-4 hover:underline">{b.name}</Link>
                <p className="text-sm text-[#1C2226]/65">{b.items.map((i) => `${i.qty} x ${i.label}`).join(", ")}</p>
                <p className="break-all text-sm">{b.phone}, {b.email}</p>
                {b.message && <p className="mt-1 whitespace-pre-line text-sm">{b.message}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge b={b} />
                <span className="text-sm tabular-nums">{b.paid < b.total ? `${cash(b.total - b.paid, b.currency)} left to pay` : ""}</span>
                {b.overbooked && <span className="text-sm font-bold text-[#B42318]">Over the seat limit</span>}
              </div>
              <div className="flex gap-1.5">
                <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} aria-label={`Call ${b.name}`} className={icon}><Phone className="size-4" /></a>
                {b.phone.startsWith("+") && <a href={`https://wa.me/${b.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${b.name}`} className={icon}><MessageCircle className="size-4" /></a>}
                <a href={`mailto:${b.email}`} aria-label={`Email ${b.name}`} className={icon}><Mail className="size-4" /></a>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl bg-white p-5 text-[#1C2226]/65">Nobody has booked this date on the website yet.</p>
      )}
      {d.offline > 0 && <p className="mt-2.5 text-[#1C2226]/65">Plus {d.offline} {d.offline === 1 ? "seat" : "seats"} booked outside the website, so without a name here.</p>}

      {others.length > 0 && (
        <div className="print:hidden">
          <h2 className="mb-3 mt-8 text-xl font-bold">Not paid or cancelled</h2>
          <ul className="grid grid-cols-1 gap-2">
            {others.map((b) => (
              <li key={b.id}>
                <Link href={`/admin/bookings/${b.id}`} className="flex items-center justify-between gap-4 rounded-2xl border border-[#1C2226]/10 bg-white p-4 hover:border-[#1C2226]/35">
                  <span className="min-w-0 truncate font-semibold">{b.name}, {b.phone}</span>
                  <Badge b={b} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {d.status !== "cancelled" && (
        <div className="mt-8 print:hidden">
          <Tracking id={d.id} on={track.on} last={track.last} familyUrl={`${SITE_URL}/track/${track.code}`} qr={qr} setupLink={setup} localOnly={/\/\/(localhost|127\.)/.test(SITE_URL)} />
        </div>
      )}
      <div className="mt-8 print:hidden">
        <DepartureForm id={d.id} tourId={d.tourId} online={d.online} nights={nights} initial={{ startDate: d.start, endDate: d.end, totalSeats: d.total, bookedSeats: d.offline, status: d.status, note: d.note }} />
      </div>
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/departures" className="flex w-fit items-center gap-1 text-sm font-semibold text-[#1C2226]/65 hover:text-[#1C2226] print:hidden">
        <ArrowLeft className="size-4" /> Departures
      </Link>
      <Suspense fallback={<div className="mt-4 h-96 animate-pulse rounded-2xl bg-[#1C2226]/5" />}>
        <Detail params={params} />
      </Suspense>
    </div>
  );
}
