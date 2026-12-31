"use client";

import Image from "@/components/Image";
import { Suspense, useId, useSyncExternalStore } from "react";
import { Search, CalendarDays, ChevronDown, MapPin, ArrowLeft, ArrowRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, FreeMode, Keyboard, Mousewheel, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import TourLink from "@/components/design/TourLink";
import { Price } from "@/components/locale/currency";
import { sampleCards, type TourCardData } from "@/lib/tours/cards";
import { destinations, formatDate, months } from "./content";

/* ---- tiny shared store so the hero search and the results section stay in sync ---- */
type Query = { dest: string; month: string; searched: boolean };
let query: Query = { dest: "", month: "", searched: false };
const listeners = new Set<() => void>();
const store = {
  get: () => query,
  set: (q: Partial<Query>) => {
    query = { ...query, ...q };
    listeners.forEach((l) => l());
  },
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
/* only offer places and months that have a date to book */
const searchable = (tours: TourCardData[]) => {
  const keys = [...new Set(tours.flatMap((t) => t.departures.map((d) => d.start.slice(0, 7))))].sort();
  return {
    dests: destinations.filter((d) => tours.some((t) => t.dest === d.key)),
    months: keys.map((key) => ({ key, name: monthLabel(key) })),
  };
};
const monthLabel = (key: string) => new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const priceOf = (t: TourCardData) => <Price prices={t.prices} />;
const useQuery = () => useSyncExternalStore(store.subscribe, store.get, store.get);

const display = "italic font-extrabold [font-stretch:62%]";

/* ---------------- Hero search bar ---------------- */
export function HeroSearch({ tours }: { tours?: TourCardData[] } = {}) {
  const q = useQuery();
  const options = tours ? searchable(tours) : { dests: destinations, months };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        store.set({ searched: true });
        document.getElementById("departures")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
      className="grid w-full max-w-2xl grid-cols-[1.25fr_1fr_auto] gap-1 rounded-2xl bg-white p-1.5 text-[#1C2226] shadow-[0_20px_60px_rgba(0,0,0,.35)] sm:grid-cols-[1fr_1fr_auto] sm:gap-2"
      aria-label="Find a tour"
    >
      <label className="flex min-w-0 items-center gap-3 rounded-xl px-2.5 py-1.5 hover:bg-[#E4E7E5]/60 focus-within:bg-[#E4E7E5]/60 sm:px-3.5">
        <MapPin className="size-5 shrink-0 text-[#EF7F1A] max-sm:hidden" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1 text-xs text-[#1C2226]/70"><span>Where</span><ChevronDown aria-hidden className="size-3 sm:hidden" /></span>
          <select
            value={q.dest}
            onChange={(e) => store.set({ dest: e.target.value })}
            className="w-full truncate bg-transparent font-semibold outline-none max-sm:appearance-none sm:-ml-1"
          >
            <option value="">Any destination</option>
            {options.dests.map((d) => (
              <option key={d.key} value={d.key}>
                {d.name}
              </option>
            ))}
          </select>
        </span>
      </label>
      <label className="flex min-w-0 items-center gap-3 rounded-xl border-l border-[#1C2226]/10 px-2.5 py-1.5 hover:bg-[#E4E7E5]/60 focus-within:bg-[#E4E7E5]/60 sm:px-3.5">
        <CalendarDays className="size-5 shrink-0 text-[#EF7F1A] max-sm:hidden" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1 text-xs text-[#1C2226]/70"><span>When</span><ChevronDown aria-hidden className="size-3 sm:hidden" /></span>
          <select
            value={q.month}
            onChange={(e) => store.set({ month: e.target.value })}
            className="w-full truncate bg-transparent font-semibold outline-none max-sm:appearance-none sm:-ml-1"
          >
            <option value="">Any month</option>
            {options.months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.name}
              </option>
            ))}
          </select>
        </span>
      </label>
      <button
        type="submit"
        className="flex items-center justify-center gap-2 rounded-xl bg-[#EF7F1A] px-3.5 font-bold sm:px-6 text-[#1C2226] transition hover:bg-[#F4B223] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Search className="size-5" /> <span className="max-sm:sr-only">Find tours</span>
      </button>
    </form>
  );
}

/* ---------------- Results / next departures ---------------- */
export type DepartureLayout = "slider" | "list" | "tickets";

export function Departures({
  font = display,
  dark = false,
  layout = "slider",
  tours = sampleCards,
}: { tours?: TourCardData[]; font?: string; dark?: boolean; layout?: DepartureLayout } = {}) {
  const q = useQuery();
  const destName = destinations.find((d) => d.key === q.dest)?.name;
  const monthName = q.month ? monthLabel(q.month) : undefined;

  const rows = tours
    .filter((t) => !q.dest || t.dest === q.dest)
    .map((t) => ({ ...t, deps: t.departures.filter((d) => !q.month || d.start.startsWith(q.month)) }))
    .filter((t) => t.deps.length > 0)
    .sort((a, b) => a.deps[0].start.localeCompare(b.deps[0].start));

  /* nearest departures when nothing matches */
  const nearest = rows.length
    ? []
    : tours
        .filter((t) => !q.dest || t.dest === q.dest)
        .flatMap((t) => t.departures.map((d) => ({ tour: t, ...d })))
        .sort((a, b) => a.start.localeCompare(b.start))
        .slice(0, 3);

  const filtered = Boolean(q.dest || q.month);
  const title = filtered
    ? <><span>{destName ?? "All destinations"}</span>, <span>{monthName ?? "any month"}</span></>
    : "Next departures";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className={`${font} text-5xl sm:text-7xl`}>{title}</h2>
          <p className={`mt-2 ${dark ? "text-white/65" : "text-[#1C2226]/65"}`}>
            {rows.length
              ? (() => {
                  const n = rows.reduce((sum, r) => sum + r.deps.length, 0);
                  return `${n} ${n === 1 ? "departure" : "departures"} with seats open. Prices are per rider.`;
                })()
              : "No departures match that search yet."}
          </p>
        </div>
        {filtered && (
          <button
            onClick={() => store.set({ dest: "", month: "", searched: false })}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${dark ? "border-white/40 hover:border-white" : "border-[#1C2226]/30 hover:border-[#1C2226]"}`}
          >
            Clear search
          </button>
        )}
      </div>

      {rows.length > 0 ? (
        layout === "list" ? (
          <DepartureList rows={rows} font={font} dark={dark} />
        ) : layout === "tickets" ? (
          <DepartureTickets rows={rows} font={font} />
        ) : (
          <Suspense fallback={<div className="mt-10 h-[560px]" />}>
            <DepartureSlider rows={rows} font={font} dark={dark} />
          </Suspense>
        )
      ) : (
        <div className="mt-10 rounded-2xl bg-white p-6 text-[#1C2226]">
          <p className="font-semibold">Closest departures{destName ? ` for ${destName}` : ""}:</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {nearest.map((n) => (
              <li key={n.tour.slug + n.start}>
                <button
                  onClick={() => store.set({ dest: n.tour.dest, month: n.start.slice(0, 7) })}
                  className="w-full rounded-xl border border-[#1C2226]/15 p-4 text-left hover:border-[#EF7F1A]"
                >
                  <span className="block font-semibold">{formatDate(n.start)}</span>
                  <span className="text-sm text-[#1C2226]/65">{n.tour.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-[#1C2226]/65">Or ask us for a private departure on your own dates.</p>
        </div>
      )}
    </div>
  );
}

type Row = TourCardData & { deps: TourCardData["departures"] };
const SHOWN = 3; // dates listed on one card

/** Departures as a draggable slider. Remounts when the search changes so it starts at the first result. */
function DepartureSlider({ rows, font, dark }: { rows: Row[]; font: string; dark: boolean }) {
  const id = "dep" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const btn = `grid size-12 place-items-center rounded-full border transition disabled:opacity-30 ${
    dark ? "border-white/30 hover:bg-white hover:text-black" : "border-[#1C2226]/25 hover:bg-[#1C2226] hover:text-white"
  }`;
  return (
    <div className="mt-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <p className={`text-sm ${dark ? "text-white/55" : "text-[#1C2226]/55"}`}>Drag or use the arrows to see more dates</p>
        <div className="flex gap-2">
          <button className={`${id}-prev ${btn}`} aria-label="Previous departures">
            <ArrowLeft className="size-5" />
          </button>
          <button className={`${id}-next ${btn}`} aria-label="More departures">
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
      <Swiper
        key={rows.map((r) => r.slug + r.deps.length).join()}
        modules={[Navigation, Pagination, Keyboard, Mousewheel, FreeMode, A11y]}
        slidesPerView={1.12}
        spaceBetween={16}
        breakpoints={{ 640: { slidesPerView: 2.15, spaceBetween: 20 }, 1100: { slidesPerView: 3.2, spaceBetween: 24 } }}
        freeMode={{ enabled: true, sticky: true }}
        mousewheel={{ forceToAxis: true }}
        keyboard={{ enabled: true }}
        grabCursor
        navigation={{ prevEl: `.${id}-prev`, nextEl: `.${id}-next` }}
        pagination={{ type: "progressbar" }}
        className={`rb-dep-swiper !-my-3 !py-3 !pb-12 ${dark ? "rb-dark" : ""}`}
      >
        {rows.map((t) => (
            <SwiperSlide key={t.slug} className="!h-auto">
            <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white text-[#1C2226] shadow-[0_1px_0_rgba(0,0,0,.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(0,0,0,.18)]">
              <div className="relative aspect-[2/1] overflow-hidden sm:aspect-[16/10]">
                <Image src={t.image} width={900} height={675} sizes="(min-width: 1280px) 420px, (min-width: 640px) 45vw, 85vw" alt="" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold sm:text-sm">
                  {t.nights} nights
                  {t.altFt ? `, up to ${t.altFt.toLocaleString("en-GB")} ft` : ""}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <h3 className={`${font} text-2xl leading-none sm:text-3xl`}>{t.name}</h3>
                <p className="mt-1.5 text-sm text-[#1C2226]/65 max-sm:line-clamp-1 sm:mt-2">{t.places}</p>
                <ul className="mt-3 divide-y sm:mt-4 divide-[#1C2226]/10 border-y border-[#1C2226]/10">
                  {t.deps.slice(0, SHOWN).map((d) => (
                    <li key={d.start} className="flex items-center justify-between py-2 text-sm sm:py-2.5">
                      <span className="font-semibold">{formatDate(d.start)}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          d.seatsLeft <= 3 ? "bg-[#7B1E2A] text-white" : "bg-[#E4E7E5]"
                        }`}
                      >
                        {d.seatsLeft} {d.seatsLeft === 1 ? "seat" : "seats"} left
                      </span>
                    </li>
                  ))}
                  {t.deps.length > SHOWN && <li className="py-2 text-sm text-[#1C2226]/65 sm:py-2.5">{`and ${t.deps.length - SHOWN} more ${t.deps.length - SHOWN === 1 ? "date" : "dates"}`}</li>}
                </ul>
                <div className="mt-auto flex items-end justify-between pt-4 sm:pt-5">
                  <p>
                    <span className="block text-xs text-[#1C2226]/60">From</span>
                    <span className={`${font} text-2xl sm:text-3xl`}>{priceOf(t)}</span>
                  </p>
                  <TourLink tour={t} hash="#dates" className="rounded-full bg-[#1C2226] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#EF7F1A] hover:text-[#1C2226]">
                    {t.href ? "View dates" : "Ask about dates"}
                  </TourLink>
                </div>
              </div>
            </article>
            </SwiperSlide>
        ))}
      </Swiper>
      <style>{`
        .rb-dep-swiper .swiper-pagination-progressbar { top: auto !important; bottom: 0 !important; height: 4px !important; border-radius: 99px; background: rgba(28,34,38,.12) }
        .rb-dep-swiper.rb-dark .swiper-pagination-progressbar { background: rgba(255,255,255,.15) }
        .rb-dep-swiper .swiper-pagination-progressbar-fill { background: #EF7F1A !important; border-radius: 99px }
      `}</style>
    </div>
  );
}

/* ---------- Layout 2: one row per departure, like a timetable ---------- */
function DepartureList({ rows, font, dark }: { rows: Row[]; font: string; dark: boolean }) {
  const flat = rows
    .flatMap((t) => t.deps.map((d) => ({ t, d })))
    .sort((a, b) => a.d.start.localeCompare(b.d.start))
    .slice(0, 8);
  const line = dark ? "border-white/15" : "border-[#13201C]/15";
  return (
    <ul className={`mt-10 border-t ${line}`}>
      {flat.map(({ t, d }) => {
        const [day, mon, year] = formatDate(d.start).split(" ");
        return (
          <li key={t.slug + d.start} className={`group grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-2 border-b py-4 ${line} sm:gap-y-3 sm:py-5 sm:grid-cols-[5.5rem_1fr_auto_auto] sm:gap-x-8`}>
            <p className="leading-none">
              <span className={`${font} block text-4xl`}>{day}</span>
              <span className={dark ? "text-white/60" : "text-[#13201C]/60"}>
                {mon} {year}
              </span>
            </p>
            <div className="flex min-w-0 items-center gap-4">
              <Image src={t.image} width={64} height={64} alt="" className="hidden size-16 shrink-0 rounded-full object-cover sm:block" />
              <div className="min-w-0">
                <h3 className={`${font} text-xl sm:text-2xl`}>{t.name}</h3>
                <p className={`truncate text-sm ${dark ? "text-white/60" : "text-[#13201C]/60"}`}>
                  {t.nights} nights. {t.places}
                </p>
              </div>
            </div>
            <p className="col-start-2 flex items-center gap-4 sm:col-start-auto">
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${d.seatsLeft <= 3 ? "bg-[#B3261E] text-white" : dark ? "bg-white/10" : "bg-[#13201C]/8"}`}>
                {d.seatsLeft} seats left
              </span>
              <span className="font-semibold">From {priceOf(t)}</span>
              <a href="#" className="ml-auto font-bold text-[#EF7F1A] sm:hidden">Book</a>
            </p>
            <a href="#" className="col-start-2 justify-self-start rounded-full bg-[#EF7F1A] px-5 py-2.5 text-sm font-bold text-[#13201C] transition group-hover:translate-x-1 max-sm:hidden sm:col-start-auto">
              Book this date
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Layout 3: boarding-pass tickets ---------- */
function DepartureTickets({ rows, font }: { rows: Row[]; font: string }) {
  const flat = rows
    .flatMap((t) => t.deps.map((d) => ({ t, d })))
    .sort((a, b) => a.d.start.localeCompare(b.d.start))
    .slice(0, 6);
  return (
    <ul className="rb-rail mt-10 grid gap-5 lg:grid-cols-2">
      {flat.map(({ t, d }) => (
        <li key={t.slug + d.start} className="group relative grid grid-cols-[1fr_9.5rem] overflow-hidden rounded-2xl bg-white text-[#1C2226] shadow-[0_10px_30px_rgba(0,0,0,.08)] max-sm:grid-cols-[minmax(0,1fr)_8.5rem] sm:grid-cols-[minmax(0,1fr)_11rem]">
          <div className="relative flex min-w-0 gap-4 p-4 sm:p-5">
            <div className="hidden w-24 shrink-0 overflow-hidden rounded-xl min-[420px]:block sm:w-32" style={{ clipPath: "polygon(12% 0,100% 0,88% 100%,0 100%)" }}>
              <Image src={t.image} width={900} height={675} sizes="(min-width: 640px) 240px, 40vw" alt="" className="size-full object-cover transition duration-700 group-hover:scale-110" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#7B1E2A]">{t.nights} nights</p>
              <h3 className={`${font} mt-1 text-2xl leading-none sm:text-3xl`}>{t.name}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-[#1C2226]/60">{t.places}</p>
            </div>
          </div>
          {/* tear line */}
          <div className="relative flex flex-col justify-between border-l-2 border-dashed border-[#1C2226]/15 bg-[#F6F3EE] p-4 sm:p-5">
            <span className="absolute -left-3 -top-3 size-6 rounded-full bg-[#E4E7E5]" />
            <span className="absolute -bottom-3 -left-3 size-6 rounded-full bg-[#E4E7E5]" />
            <div>
              <p className="text-xs text-[#1C2226]/55">Departs</p>
              <p className={`${font} text-xl leading-tight sm:text-2xl`}>{formatDate(d.start)}</p>
            </div>
            <p className={`mt-3 text-sm font-semibold ${d.seatsLeft <= 3 ? "text-[#B3261E]" : "text-[#1E3B34]"}`}>{d.seatsLeft} seats left</p>
            <a href="#" className="mt-3 rounded-full bg-[#1C2226] px-4 py-2 text-center text-sm font-bold text-white group-hover:bg-[#EF7F1A] group-hover:text-[#1C2226]">
              {priceOf(t)}
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
