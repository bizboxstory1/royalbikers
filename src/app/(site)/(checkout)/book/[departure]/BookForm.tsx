"use client";

import Image from "@/components/Image";
import { useRef, useState, useTransition } from "react";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Minus, Plus } from "lucide-react";
import HowToPay, { type Part } from "@/components/booking/HowToPay";
import { goPay } from "@/components/booking/pay";
import { CurrencySwitch, range, useCurrency } from "@/components/tour/TourClient";
import { createBooking } from "@/lib/bookings/actions";
import type { Bookable } from "@/lib/bookings/data";
import { cash, PLACES, quote, seatsIn, type Counts, type PlaceKey } from "@/lib/bookings/schema";
import { fmt } from "@/lib/money";
import type { PublicGateway } from "@/lib/payments/types";
import { CURRENCIES } from "@/lib/tours/schema";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const box = "w-full rounded-xl border border-[#1C2226]/25 bg-white px-4 py-3 outline-none transition focus:border-[#EF7F1A] focus:ring-2 focus:ring-[#EF7F1A]/30 aria-[invalid=true]:border-[#B42318]";

export default function BookForm({ ride, gateways, riders, me }: { ride: Bookable; gateways: PublicGateway[]; riders: number; me: { name: string; email: string; phone: string } | null }) {
  const router = useRouter();
  const available = CURRENCIES.filter((c) => ride.prices.rider[c] != null && gateways.some((g) => g.currencies.includes(c)));
  const [cur] = useCurrency(available);
  const [chosen, setCounts] = useState<Counts>({ rider: riders, pillion: 0, seat: 0, singleRoom: 0 });
  const [who, setWho] = useState({ name: me?.name ?? "", email: me?.email ?? "", phone: me?.phone ?? "", message: "" });
  const [part, setPart] = useState<Part>("deposit");
  const [picked, setGateway] = useState(gateways[0].key);
  const [fail, setFail] = useState<{ error: string; fields: Record<string, string> } | null>(null);
  const [pending, start] = useTransition();
  const [opening, setOpening] = useState(false);
  const trap = useRef<HTMLInputElement>(null);
  const busy = pending || opening;

  const here = gateways.filter((g) => g.currencies.includes(cur));
  const gateway = here.some((g) => g.key === picked) ? picked : (here[0]?.key ?? picked);
  // a choice without a price in this currency is not offered, so it can't stay chosen either
  const offered = PLACES.filter((p) => ride.prices[p.key][cur] != null);
  const counts = Object.fromEntries(PLACES.map((p) => [p.key, offered.includes(p) ? chosen[p.key] : 0])) as Counts;
  const people = seatsIn(counts);
  const bill = quote(ride.prices, ride.depositPercent, counts, cur);
  const due = bill ? (part === "deposit" ? bill.deposit : bill.total) : 0;

  const step = (k: PlaceKey, d: number) => setCounts((c) => ({ ...c, [k]: Math.max(k === "rider" ? 1 : 0, c[k] + d) }));
  const canAdd = (k: PlaceKey) => (k === "singleRoom" ? counts.singleRoom < people : people < ride.seatsLeft && (k !== "pillion" || counts.pillion < counts.rider));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setFail(null);
    start(async () => {
      try {
        const r = await createBooking({ departure: ride.id, counts, currency: cur, total: bill?.total ?? 0, part, gateway, ...who, trap: trap.current?.value ?? "" });
        if (r.ok) {
          setOpening(true);
          await goPay(r.pay, (href) => {
            setOpening(false);
            router.push(href);
          });
          return;
        }
        // the booking is saved, only the payment failed: carry on from its own page
        if (r.token) return router.push(`/booking/${r.token}?failed=1`);
        setFail({ error: r.error, fields: r.fields ?? {} });
        const first = Object.keys(r.fields ?? {})[0];
        if (first) document.getElementById(`b-${first}`)?.focus();
      } catch {
        setFail({ error: "We couldn't reach the server, and nothing was charged. Check your connection and try again.", fields: {} });
      }
    });
  };

  const field = (k: "name" | "email" | "phone", label: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`b-${k}`} className="font-bold">{label}</label>
      <input id={`b-${k}`} required value={who[k]} onChange={(e) => setWho({ ...who, [k]: e.target.value })} aria-invalid={!!fail?.fields[k]} aria-describedby={fail?.fields[k] ? `b-${k}-e` : undefined} className={`${box} mt-1.5`} {...extra} />
      {fail?.fields[k] && <p id={`b-${k}-e`} className="mt-1 text-[15px] font-medium text-[#B42318]">{fail.fields[k]}</p>}
    </div>
  );
  const h2 = `${display} text-3xl sm:text-4xl`;
  const panel = "rounded-[1.75rem] bg-white p-5 sm:p-7";

  return (
    <form onSubmit={submit} className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
      <div className="lg:col-span-2">
        <h1 className={`${display} text-5xl leading-[0.92] sm:text-7xl`}>Book your ride</h1>
        <p className="mt-2 text-lg">
          {ride.title}, {range(ride.start, ride.end)} {ride.end.slice(0, 4)}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <section className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className={h2}>Who is coming?</h2>
            <CurrencySwitch available={available} />
          </div>
          <ul className="mt-3 divide-y divide-[#1C2226]/10">
            {offered.map((p) => (
              <li key={p.key} className="flex items-center gap-4 py-4">
                <div className="min-w-0 flex-1 leading-snug">
                  <p className="font-bold">{p.many}</p>
                  <p className="text-[15px] text-[#1C2226]/70">
                    {p.hint}, {fmt(ride.prices[p.key][cur]!, cur)}
                  </p>
                </div>
                <div role="group" aria-label={p.many} className="flex items-center">
                  <button type="button" aria-label="One fewer" disabled={counts[p.key] <= (p.key === "rider" ? 1 : 0)} onClick={() => step(p.key, -1)} className="grid size-11 place-items-center rounded-full border border-[#1C2226]/25 disabled:opacity-30">
                    <Minus className="size-4" />
                  </button>
                  <span aria-live="polite" className="w-10 text-center text-lg font-bold tabular-nums">{counts[p.key]}</span>
                  <button type="button" aria-label="One more" disabled={!canAdd(p.key)} onClick={() => step(p.key, 1)} className="grid size-11 place-items-center rounded-full border border-[#1C2226]/25 disabled:opacity-30">
                    <Plus className="size-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className={`text-[15px] ${people >= ride.seatsLeft ? "font-bold text-[#B42318]" : "text-[#1C2226]/70"}`}>
            {people >= ride.seatsLeft ? "That is every seat left on this date." : `${ride.seatsLeft} seats left on this date.`}
          </p>
        </section>

        <section className={panel}>
          <h2 className={h2}>Your details</h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {field("name", "Full name", { autoComplete: "name", maxLength: 80 })}
            {field("phone", "Phone, with country code", { type: "tel", autoComplete: "tel", placeholder: "+44", maxLength: 30 })}
            <div className="sm:col-span-2">{field("email", "Email", { type: "email", autoComplete: "email", maxLength: 160 })}</div>
            <div className="sm:col-span-2">
              <label htmlFor="b-message" className="font-bold">
                Anything we should know? <span className="font-normal text-[#1C2226]/70">(optional)</span>
              </label>
              <textarea id="b-message" rows={2} maxLength={2000} value={who.message} onChange={(e) => setWho({ ...who, message: e.target.value })} placeholder="Names of the other riders, food, health" className={`${box} mt-1.5`} />
            </div>
          </div>
          <input ref={trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px" />
        </section>

        <section className={panel}>
          <h2 className={`${h2} mb-5`}>Payment</h2>
          {bill && <HowToPay gateways={here} gateway={gateway} setGateway={setGateway} part={part} setPart={setPart} deposit={bill.deposit} all={bill.total} currency={cur} />}
        </section>
      </div>

      <aside className="overflow-hidden rounded-[1.75rem] bg-[#1C2226] text-white lg:sticky lg:top-6">
        {ride.image && <Image src={ride.image} width={900} height={675} sizes="(min-width: 1024px) 420px, 1px" alt="" className="aspect-[16/9] w-full object-cover max-lg:hidden" />}
        <div className="p-5 sm:p-7">
          <Link href={`/tours/${ride.slug}`} className={`${display} text-3xl leading-none hover:underline`}>{ride.title}</Link>
          <p className="mt-2 text-white/80">
            {range(ride.start, ride.end)} {ride.end.slice(0, 4)}, {ride.nights} nights
          </p>
          <ul className="mt-5 grid gap-2">
            {bill?.items.map((i) => (
              <li key={i.key} className="flex justify-between gap-4">
                <span>{i.qty} x {i.label}</span>
                <span className="tabular-nums">{cash(i.qty * i.each, cur)}</span>
              </li>
            ))}
          </ul>
          {bill && (
            <dl className="mt-4 grid gap-1 border-t border-white/20 pt-4">
              <div className="flex justify-between gap-4"><dt>Total</dt><dd className="font-bold tabular-nums">{cash(bill.total, cur)}</dd></div>
              <div className="flex items-baseline justify-between gap-4 text-xl font-bold"><dt>Pay now</dt><dd className="text-3xl tabular-nums">{cash(due, cur)}</dd></div>
            </dl>
          )}
          {fail && <p role="alert" className="mt-4 rounded-xl bg-white p-3 font-medium text-[#B42318]">{fail.error}</p>}
          <button disabled={busy || !bill || !here.length} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#EF7F1A] px-6 py-4 text-lg font-bold text-[#1C2226] transition hover:bg-[#F4B223] disabled:opacity-60">
            {busy ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-5" />} {busy ? "Opening payment" : `Pay ${cash(due, cur)}`}
          </button>
          <p className="mt-3 text-center text-[15px] text-white/75">Your card details go straight to the payment company. We never see them.</p>
          <p className="mt-3 text-center text-[15px] text-white/75">
            <span>By paying, you accept these:</span>{" "}
            <a href="/terms-conditions" target="_blank" className="font-semibold text-white underline underline-offset-4">Terms and conditions</a>
            <span>, </span>
            <a href="/refund-policy" target="_blank" className="font-semibold text-white underline underline-offset-4">Refund policy</a>
          </p>
        </div>
      </aside>
    </form>
  );
}
