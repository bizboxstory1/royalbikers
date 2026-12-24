"use client";

import Image from "@/components/Image";
import { CalendarCheck, CalendarDays, Clock, MapPin, Mountain, Route, type LucideIcon } from "lucide-react";
import { Price } from "@/components/locale/currency";
import { formatDate } from "@/app/design/home/content";
import { pricedIn, type CardCategory, type TourCardData } from "@/lib/tours/cards";
import TourLink from "./TourLink";

const metres = (ft: number) => Math.round(ft * 0.3048).toLocaleString("en-GB");
const miles = (km: number) => Math.round(km * 0.621371).toLocaleString("en-GB");

/** Full specification card. `wide` puts the photo beside the details, for a tour shown on its own. */
export default function TourCard({ tour: t, font, wide = false, showDate = false }: { tour: TourCardData; font: string; wide?: boolean; showDate?: boolean }) {
  const next = t.departures[0];
  const facts: [LucideIcon, string, string | false | null][] = [
    [MapPin, "Route", t.from && (t.from === t.to ? `Starts and ends in ${t.from}` : `${t.from} to ${t.to}`)],
    [Clock, "Duration", `${t.nights} nights, ${t.nights + 1} days`],
    [Mountain, "Highest point", t.altFt !== null && `Up to ${t.altFt.toLocaleString("en-GB")} ft / ${metres(t.altFt)} m`],
    [Route, "Distance", t.distanceKm !== null && `${t.distanceKm.toLocaleString("en-GB")} km / ${miles(t.distanceKm)} miles`],
    [CalendarDays, "Best months", t.bestMonths],
    [CalendarCheck, "Next date", showDate && (next ? `Next: ${formatDate(next.start)}, ${next.seatsLeft} ${next.seatsLeft === 1 ? "seat" : "seats"} left` : "New dates coming soon")],
  ];
  return (
    <TourLink
      tour={t}
      className={`group flex h-full w-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_1px_0_rgba(0,0,0,.04)] transition hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(28,34,38,.14)] ${wide ? "lg:grid lg:grid-cols-[1.35fr_1fr]" : ""}`}
    >
      <span className={`relative block w-full overflow-hidden bg-[#1C2226]/10 ${wide ? "aspect-[16/10] lg:aspect-auto lg:min-h-[26rem]" : "aspect-[16/10]"}`}>
        {t.image && <Image src={t.image} width={900} height={675} sizes={wide ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, 85vw"} alt="" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />}
        {t.rideLevel && <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-sm font-bold">{t.rideLevel}</span>}
      </span>
      <span className={`flex w-full flex-1 flex-col p-6 ${wide ? "lg:p-10" : ""}`}>
        <span role="heading" aria-level={3} className={`${font} block leading-none ${wide ? "text-4xl lg:text-6xl" : "text-3xl"}`}>
          {t.name}
        </span>
        {wide && t.places && <span className="mt-3 block text-[#1C2226]/70">{t.places}</span>}
        <span className="mt-4 mb-5 grid gap-2 text-[15px] text-[#1C2226]/75">
          {facts.map(
            ([Icon, label, value]) =>
              value && (
                <span key={label} className="flex items-center gap-2.5">
                  <Icon className="size-4 shrink-0 text-[#EF7F1A]" />
                  <span className="sr-only">{label}:</span>
                  <span className={label === "Next date" ? "font-semibold text-[#1C2226]" : ""}>{value}</span>
                </span>
              ),
          )}
        </span>
        <span className="mt-auto flex items-end justify-between border-t border-dashed border-[#1C2226]/20 pt-5">
          {pricedIn(t.prices).length ? (
            <span>
              <span className={`${font} text-3xl`}><Price prices={t.prices} /></span>
              <span className="text-sm text-[#1C2226]/65"> per rider</span>
            </span>
          ) : (
            <span className="font-semibold">Price on request</span>
          )}
          <span className="rounded-full bg-[#1C2226] px-3 py-1.5 text-sm font-bold text-white transition group-hover:bg-[#EF7F1A] group-hover:text-[#1C2226]">
            {t.nights}N / {t.nights + 1}D
          </span>
        </span>
      </span>
    </TourLink>
  );
}

export function CategoryChips({ options, active, onPick }: { options: CardCategory[]; active: string; onPick: (key: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <span className="hidden shrink-0 text-sm font-semibold text-[#1C2226]/65 sm:block">Filter by</span>
      <div role="group" aria-label="Tour categories" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[{ key: "all", name: "All tours" }, ...options].map((c) => (
          <button
            key={c.key}
            type="button"
            aria-pressed={c.key === active}
            onClick={() => onPick(c.key)}
            className={`shrink-0 rounded-full border-2 px-5 py-2.5 font-semibold transition ${c.key === active ? "border-[#1C2226] bg-[#1C2226] text-white" : "border-dashed border-[#1C2226]/30 hover:border-solid hover:border-[#1C2226]"}`}
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
