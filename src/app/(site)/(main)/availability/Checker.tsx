"use client";

import Image from "@/components/Image";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { useSearchParams } from "next/navigation";
import { CalendarCheck, CalendarX, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { BookButton, CurrencySwitch, range, useCurrency, type Cur } from "@/components/tour/TourClient";
import { openEnquiry } from "@/components/design/Floating";
import { CURRENCIES } from "@/lib/tours/schema";
import { fmt } from "@/lib/money";
import { addDays, addMonths, findRides, gapText, hasRoom, isDay, utc, type AvailabilityTour, type Ride } from "@/lib/tours/availability";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const MAX_RIDERS = 12;
type Data = { online: boolean; today: string; tours: AvailabilityTour[]; rides: Ride[] };
type Query = { tour: string; date: string; riders: number };

const say = (iso: string, o: Intl.DateTimeFormatOptions) => utc(iso).toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
const longDay = (iso: string) => say(iso, { day: "numeric", month: "long", year: "numeric" });
const monthName = (m: string) => say(`${m}-01`, { month: "long", year: "numeric" });

/** Reads the choice from the address, so a tour page can link here with its tour picked and a result can be shared. */
export default function Checker(props: Data) {
  const p = useSearchParams();
  const tour = p.get("tour") ?? "";
  const date = p.get("date") ?? "";
  const riders = Number(p.get("riders"));
  return (
    <CheckerView
      {...props}
      query={{
        tour: props.tours.some((t) => t.slug === tour) ? tour : "",
        date: isDay(date) && date >= props.today ? date : "",
        riders: Number.isInteger(riders) && riders > 0 ? Math.min(riders, MAX_RIDERS) : 1,
      }}
    />
  );
}

/** Also rendered on the server with nothing chosen, so the next dates are in the page's HTML. */
export function CheckerView({ online, today, tours, rides, query }: Data & { query: Query }) {
  const { tour, date, riders } = query;
  const results = useRef<HTMLElement>(null);
  const go = (next: Partial<Query>) => {
    const q = { ...query, ...next };
    const p = new URLSearchParams();
    if (q.tour) p.set("tour", q.tour);
    if (q.date) p.set("date", q.date);
    if (q.riders > 1) p.set("riders", String(q.riders));
    window.history.replaceState(null, "", p.size ? `?${p}` : window.location.pathname);
  };
  const pick = (d: string) => {
    go({ date: d });
    // on phones the answer is below the calendar
    if (window.matchMedia("(max-width: 63.99rem)").matches) results.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const mine = rides.filter((r) => !tour || r.tour === tour);
  const chosen = tours.find((t) => t.slug === tour);
  const currencies = CURRENCIES.filter((c) => tours.some((t) => t.prices[c] != null));

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] lg:gap-8">
      <section aria-label="Your choice" className="rounded-[1.75rem] bg-white p-4 shadow-[0_20px_50px_rgba(28,34,38,.14)] sm:p-6 lg:sticky lg:top-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
          <label className="block">
            <span className="text-sm font-bold">Tour</span>
            <select value={tour} onChange={(e) => go({ tour: e.target.value })} className="mt-1 h-12 w-full rounded-xl border border-[#1C2226]/20 bg-white px-3 font-semibold outline-none focus:border-[#EF7F1A] focus:ring-2 focus:ring-[#EF7F1A]/30">
              <option value="">Any tour</option>
              {tours.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <div role="group" aria-label="Riders">
            <span className="text-sm font-bold">Riders</span>
            <div className="mt-1 flex h-12 items-center rounded-xl border border-[#1C2226]/20">
              <button type="button" aria-label="One rider fewer" disabled={riders <= 1} onClick={() => go({ riders: riders - 1 })} className="grid h-full w-10 place-items-center disabled:opacity-30">
                <Minus className="size-4" />
              </button>
              <span aria-live="polite" className="w-6 text-center font-bold tabular-nums">{riders}</span>
              <button type="button" aria-label="One rider more" disabled={riders >= MAX_RIDERS} onClick={() => go({ riders: riders + 1 })} className="grid h-full w-10 place-items-center disabled:opacity-30">
                <Plus className="size-4" />
              </button>
            </div>
          </div>
        </div>
        {/* a new tour starts the calendar at that tour's first ride */}
        <Calendar key={tour} today={today} rides={mine} riders={riders} date={date} onPick={pick} />
      </section>

      <section ref={results} aria-label="Availability" className="scroll-mt-4 lg:pt-1">
        <Result online={online} tours={tours} rides={rides} query={query} chosen={chosen} currencies={currencies} onClear={() => go({ date: "" })} />
      </section>
    </div>
  );
}

/* ---------------- calendar ---------------- */

function Calendar({ today, rides, riders, date, onPick }: { today: string; rides: Ride[]; riders: number; date: string; onPick: (d: string) => void }) {
  const first = today.slice(0, 7);
  const lastRide = rides.at(-1)?.start.slice(0, 4) ?? String(Number(today.slice(0, 4)) + 1);
  const last = `${lastRide}-12`;
  const start = date || rides.find((r) => hasRoom(r, riders))?.start || today;
  const [month, setMonth] = useState(start.slice(0, 7));
  const [cursor, setCursor] = useState(start);
  const grid = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  // arrow keys can move into another month, so focus follows after the new month is drawn
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${cursor}"]`)?.focus();
  }, [cursor]);

  const byDay = new Map<string, Ride[]>();
  for (const r of rides) byDay.set(r.start, [...(byDay.get(r.start) ?? []), r]);
  const months: string[] = [];
  for (let m = first; m <= last; m = addMonths(m, 1)) months.push(m);
  const count = (m: string) => rides.filter((r) => r.start.startsWith(m) && hasRoom(r, riders)).length;

  const lead = (utc(`${month}-01`).getUTCDay() + 6) % 7; // weeks start on Monday
  const days: string[] = [];
  for (let d = `${month}-01`; d.startsWith(month); d = addDays(d, 1)) days.push(d);
  // the one day the Tab key lands on
  const tabDay = cursor.startsWith(month) && cursor >= today ? cursor : days.find((d) => d >= today);

  const onKey = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const from = (e.target as HTMLElement).dataset.day;
    if (!step || !from) return;
    e.preventDefault();
    const to = addDays(from, step);
    if (to < today || to.slice(0, 7) > last) return;
    moved.current = true;
    setMonth(to.slice(0, 7));
    setCursor(to);
  };
  const arrow = "grid size-11 shrink-0 place-items-center rounded-full border border-[#1C2226]/15 transition hover:border-[#1C2226] disabled:opacity-30 disabled:hover:border-[#1C2226]/15";

  return (
    <div className="mt-5">
      <div className="flex items-center gap-2">
        <button type="button" aria-label="Previous month" disabled={month <= first} onClick={() => setMonth(addMonths(month, -1))} className={arrow}>
          <ChevronLeft className="size-5" />
        </button>
        <select aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} className="h-11 min-w-0 flex-1 rounded-full bg-[#1C2226]/[0.06] px-4 text-center font-bold outline-none focus:ring-2 focus:ring-[#EF7F1A]">
          {months.map((m) => {
            const n = count(m);
            return (
              <option key={m} value={m}>
                {monthName(m)}
                {n ? ` (${n} ${n === 1 ? "ride" : "rides"})` : ""}
              </option>
            );
          })}
        </select>
        <button type="button" aria-label="Next month" disabled={month >= last} onClick={() => setMonth(addMonths(month, 1))} className={arrow}>
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 text-center text-sm font-semibold text-[#1C2226]/60" aria-hidden>
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div ref={grid} role="group" aria-label={monthName(month)} onKeyDown={onKey} className="mt-1 grid min-h-[17.5rem] auto-rows-min grid-cols-7 gap-1">
        {days.map((d, i) => {
          const here = byDay.get(d) ?? [];
          const open = here.filter((r) => hasRoom(r, riders)).length;
          const on = d === date;
          const look = on
            ? "bg-[#1C2226] text-white"
            : open
              ? "bg-[#EF7F1A] text-[#1C2226] hover:bg-[#F4B223]"
              : here.length
                ? "bg-[#1C2226]/10 text-[#1C2226]/60 line-through hover:bg-[#1C2226]/15"
                : "font-medium text-[#1C2226]/75 hover:bg-[#1C2226]/[0.07]";
          return (
            <button
              key={d}
              type="button"
              data-day={d}
              disabled={d < today}
              aria-pressed={on}
              tabIndex={d === tabDay ? 0 : -1}
              aria-label={`${longDay(d)}${open ? `, ${open} ${open === 1 ? "ride starts" : "rides start"}` : here.length ? ", full" : ""}`}
              onClick={() => {
                setCursor(d);
                onPick(d);
              }}
              style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
              className={`relative grid h-11 place-items-center rounded-xl font-bold tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C2226] disabled:font-medium disabled:text-[#1C2226]/25 disabled:hover:bg-transparent ${look}`}
            >
              {Number(d.slice(8))}
              {on && open > 0 && <span aria-hidden className="absolute bottom-1.5 size-1.5 rounded-full bg-[#EF7F1A]" />}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#1C2226]/70">
        <span className="flex items-center gap-2">
          <span className="size-3.5 rounded bg-[#EF7F1A]" /> A ride starts
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3.5 rounded bg-[#1C2226]/15" /> {riders > 1 ? `Fewer than ${riders} seats` : "Full"}
        </span>
      </div>
    </div>
  );
}

/* ---------------- answer ---------------- */

function Result({ online, tours, rides, query, chosen, currencies, onClear }: { online: boolean; tours: AvailabilityTour[]; rides: Ride[]; query: Query; chosen?: AvailabilityTour; currencies: Cur[]; onClear: () => void }) {
  const { tour, date, riders } = query;
  const { exact, near } = findRides(rides, query, date ? 4 : 6);
  const free = exact.filter((r) => hasRoom(r, riders));
  const party = riders > 1 ? ` for ${riders} riders` : "";
  const space = riders > 1 ? `space for ${riders} riders` : "seats left";
  const seats = Math.max(0, ...exact.map((r) => r.seatsLeft));

  let head = chosen ? `Next dates for ${chosen.name}` : "Next rides to leave";
  let text = `Pick a day in the calendar to check it${party}.`;
  if (date && free.length) {
    head = "Yes, you can ride";
    text = `${chosen ? `${chosen.name} starts` : free.length === 1 ? "One ride starts" : `${free.length} rides start`} on ${longDay(date)} with ${space}.`;
  } else if (date && exact.length) {
    head = seats ? "Not enough seats" : "That date is full";
    text = seats ? `Only ${seats} ${seats === 1 ? "seat is" : "seats are"} left on ${longDay(date)}. These dates have space${party}.` : `${chosen ? chosen.name : "The ride"} on ${longDay(date)} is sold out.${near.length ? " These dates still have seats." : ""}`;
  } else if (date) {
    head = "No ride starts that day";
    text = near.length ? `Nothing leaves on ${longDay(date)}${chosen ? ` for ${chosen.name}` : ""}. These are the closest dates with ${space}.` : `Nothing leaves on ${longDay(date)}, and no other date has ${space} yet.`;
  } else if (!near.length) {
    text = `No open dates${party} right now. Tell us when you would like to ride and we will plan it with you.`;
  }
  const yes = free.length > 0;
  const Icon = yes ? CalendarCheck : CalendarX;
  const row = (r: Ride) => <RideRow key={r.id} online={online} ride={r} tour={tours.find((t) => t.slug === r.tour)!} riders={riders} asked={date} currencies={currencies} />;

  return (
    <>
      <div className={`rounded-[1.75rem] p-5 sm:p-7 ${yes ? "bg-[#1E3B34] text-white" : "bg-white"}`}>
        <div aria-live="polite" className="flex items-start gap-4">
          {date && <Icon className={`mt-0.5 size-8 shrink-0 sm:size-10 ${yes ? "text-[#F4B223]" : "text-[#7B1E2A]"}`} strokeWidth={1.75} />}
          <div className="min-w-0">
            <h2 className={`${display} text-4xl leading-[0.95] sm:text-5xl`}>{head}</h2>
            <p className={`mt-2 max-w-2xl sm:text-lg ${yes ? "text-white/85" : "text-[#1C2226]/75"}`}>{text}</p>
          </div>
        </div>
        {(date || currencies.length > 1) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            {date ? (
              <button type="button" onClick={onClear} className="font-semibold underline decoration-[#EF7F1A] decoration-2 underline-offset-4">
                See all next dates
              </button>
            ) : (
              <span />
            )}
            <CurrencySwitch available={currencies} tone={yes ? "dark" : "light"} />
          </div>
        )}
      </div>

      {exact.length > 0 && <ul className="mt-3 grid gap-3">{exact.map(row)}</ul>}
      {near.length > 0 && (
        <>
          {yes && <h3 className="mb-3 mt-8 text-lg font-bold">Other dates</h3>}
          <ul className={yes ? "grid gap-3" : "mt-3 grid gap-3"}>{near.map(row)}</ul>
        </>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[1.5rem] border-2 border-dashed border-[#1C2226]/20 p-5">
        <p className="max-w-md">
          <strong className="block">Need a different date?</strong>
          <span className="text-[#1C2226]/75">Ask for a private ride and we will plan it around your days.</span>
        </p>
        <button
          type="button"
          onClick={() => openEnquiry({ tour: tour || "custom", title: chosen?.name, riders, message: date ? `I would like a private ride starting around ${longDay(date)}.` : undefined })}
          className="rounded-full border-2 border-[#1C2226] px-5 py-2.5 font-bold transition hover:bg-[#1C2226] hover:text-white"
        >
          Ask for a private ride
        </button>
      </div>
    </>
  );
}

function RideRow({ online, ride, tour, riders, asked, currencies }: { online: boolean; ride: Ride; tour: AvailabilityTour; riders: number; asked: string; currencies: Cur[] }) {
  const [cur] = useCurrency(currencies);
  const ok = hasRoom(ride, riders);
  const price = tour.prices[cur];
  const when = `${range(ride.start, ride.end)} ${ride.end.slice(0, 4)}`;
  const n = ride.seatsLeft;
  return (
    <li className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-[1.5rem] bg-white p-3 sm:grid-cols-[8.5rem_minmax(0,1fr)_auto] sm:gap-x-5">
      <Link href={`/tours/${tour.slug}`} tabIndex={-1} aria-hidden className={`relative block aspect-square overflow-hidden rounded-2xl bg-[#1C2226]/10 sm:aspect-[4/3] ${ok ? "" : "grayscale"}`}>
        {tour.image && <Image src={tour.image} width={900} height={675} sizes="(min-width: 640px) 240px, 130px" alt="" className="absolute inset-0 size-full object-cover" />}
      </Link>
      <div className="min-w-0">
        <p className="text-lg font-bold leading-tight tabular-nums sm:text-xl">{when}</p>
        <Link href={`/tours/${tour.slug}`} className="mt-0.5 block font-semibold leading-snug hover:underline">
          {tour.name}
        </Link>
        <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-[#1C2226]/70">
          <span className={!n || n <= 3 || !ok ? "font-bold text-[#B42318]" : "font-bold text-[#1E3B34]"}>{n ? `${n} ${n === 1 ? "seat" : "seats"} left` : "Sold out"}</span>
          {ride.guaranteed && n > 0 && <span>Guaranteed to run</span>}
          {asked && asked !== ride.start && <span>{gapText(asked, ride.start)}</span>}
          <span>{tour.nights} nights</span>
        </p>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-4 border-t border-[#1C2226]/10 pt-3 sm:col-span-1 sm:flex-col sm:items-end sm:border-0 sm:pr-2 sm:pt-0">
        {price != null ? (
          <p className="leading-tight sm:text-right">
            <span className="text-xl font-bold tabular-nums">{fmt(price, cur)}</span> <span className="text-sm text-[#1C2226]/65">per rider</span>
          </p>
        ) : (
          <span />
        )}
        <BookButton
          online={online}
          disabled={!ok}
          ride={ride.id}
          tour={tour.slug}
          title={tour.name}
          when={when}
          riders={riders}
          label={`${ok ? "Book" : "Not available:"} ${tour.name}, ${when}`}
          className="rounded-full bg-[#EF7F1A] px-6 py-2.5 font-bold text-[#1C2226] transition hover:bg-[#F4B223] disabled:bg-[#1C2226]/10 disabled:text-[#1C2226]/50"
        >
          {ok ? "Book" : n ? "Too few seats" : "Full"}
        </BookButton>
      </div>
    </li>
  );
}
