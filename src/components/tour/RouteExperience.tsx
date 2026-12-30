"use client";

import Image from "@/components/Image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { BedDouble, Clock, Mountain, Route as RouteIcon, Tent, Utensils } from "lucide-react";
import ElevationChart from "./ElevationChart";
import { daySegments, type Pt, type Stop } from "@/lib/map/route";
import type { TourDay } from "@/lib/tours/schema";

const TourMap = dynamic(() => import("./TourMap"), { ssr: false, loading: () => <div className="size-full animate-pulse rounded-[1.25rem] bg-[#1C2226]/10" /> });

/** The map is heavy: fetch it when the visitor scrolls towards it. */
function Near({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "1000px 0px" });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return <div ref={box} className="size-full">{near ? children : <div className="size-full rounded-[1.25rem] bg-[#1C2226]/10" />}</div>;
}

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const mealText = (m: TourDay["meals"]) => {
  const list = [m.b && "breakfast", m.l && "lunch", m.d && "dinner"].filter(Boolean) as string[];
  if (!list.length) return "";
  const s = list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list.at(-1)}` : list[0];
  return s[0].toUpperCase() + s.slice(1);
};
const cld = (url: string, w: number) => (url.includes("res.cloudinary.com") ? url.replace("/upload/", `/upload/f_auto,q_auto,c_fill,w_${w}/`) : url);

export default function RouteExperience({ days, line, stops, name, slug }: { days: TourDay[]; line: Pt[]; stops: Stop[]; name: string; slug: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const hasMap = line.length > 1;
  const segs = useMemo(() => (hasMap ? daySegments(line, stops) : new Map<number, [number, number]>()), [hasMap, line, stops]);

  // the day in the middle of the screen drives the map
  useEffect(() => {
    const items = [...(list.current?.querySelectorAll<HTMLElement>("[data-day]") ?? [])];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(Number(hit.target.getAttribute("data-day")));
      },
      { rootMargin: window.innerWidth < 1024 ? "-60% 0px -36% 0px" : "-45% 0px -50% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const seg = active != null ? segs.get(active) : null;

  return (
    <div className={hasMap ? "lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-10" : ""}>
      {/* sticky map: top of the screen on phones, right column on desktop */}
      {hasMap && (
        <div className="sticky top-14 z-20 -mx-4 mb-6 bg-[#E4E7E5] px-4 pb-2 pt-2 sm:-mx-8 sm:px-8 lg:order-2 lg:top-16 lg:mx-0 lg:mb-0 lg:h-[calc(100svh-5rem)] lg:self-start lg:bg-transparent lg:px-0 lg:py-4">
          <div className="flex h-[46svh] flex-col gap-2 lg:h-full lg:gap-3">
            <div className="min-h-0 flex-1">
              <Near><TourMap line={line} stops={stops} activeDay={active} hoverIndex={hover} name={name} slug={slug} /></Near>
            </div>
            <div className="hidden rounded-[1.25rem] bg-white px-4 pb-1 pt-3 sm:block">
              <div className="mb-1 flex items-baseline justify-between text-sm">
                <span className="font-semibold">Altitude along the route</span>
                <span className="text-[#1C2226]/55">{active ? `Day ${active} highlighted` : "Scroll the days to follow the ride"}</span>
              </div>
              <ElevationChart line={line} stops={stops} highlight={seg ?? null} hoverIndex={hover} onHover={setHover} height={120} />
            </div>
          </div>
        </div>
      )}

      {/* days */}
      <ol ref={list} className="relative grid gap-4 lg:order-1 lg:py-4">
        {days.map((d, i) => {
          const n = i + 1;
          const on = active === n;
          const route = [d.from, d.to].filter(Boolean);
          return (
            <li
              key={n}
              data-day={n}
              className={`scroll-mt-[54svh] rounded-[1.5rem] p-4 transition duration-500 sm:p-7 lg:scroll-mt-24 ${on ? "bg-white shadow-[0_20px_50px_-30px_rgba(28,34,38,.45)]" : "bg-white/55"} ${d.restDay ? "" : ""}`}
            >
              {/* phones: the number sits beside the title and the text below uses the full width */}
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 sm:gap-x-5">
                <span className={`${display} text-right text-5xl leading-[0.8] tabular-nums transition-colors sm:row-span-2 sm:w-14 sm:text-7xl ${on ? "text-[#EF7F1A]" : "text-[#1C2226]/20"}`} aria-hidden>
                  {n}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1C2226]/55">
                    Day {n}
                    {d.restDay && <span className="ml-2 rounded-full bg-[#1E3B34]/10 px-2 py-0.5 text-xs font-bold text-[#1E3B34]">Easy day</span>}
                  </p>
                  <h3 className={`${display} mt-0.5 text-[26px] leading-[0.95] sm:text-4xl`}>{d.title}</h3>
                </div>
                <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
                  {route.length === 2 && route[0] !== route[1] && (
                    <p className="mt-2 text-[15px] font-semibold sm:text-base">
                      {route[0]} <span className="text-[#EF7F1A]">→</span> {route[1]}
                    </p>
                  )}
                  {(d.distanceKm || d.rideHours || d.highPoint) && (
                    <ul className="mt-2.5 flex flex-wrap gap-1.5 text-[13px] sm:mt-3 sm:gap-2 sm:text-sm">
                      {d.distanceKm ? (
                        <li className="flex items-center gap-1.5 rounded-full bg-[#1C2226]/[0.06] px-3 py-1">
                          <RouteIcon className="size-3.5" /> {d.distanceKm} km
                        </li>
                      ) : null}
                      {d.rideHours ? (
                        <li className="flex items-center gap-1.5 rounded-full bg-[#1C2226]/[0.06] px-3 py-1">
                          <Clock className="size-3.5" /> {`About ${d.rideHours} h riding`}
                        </li>
                      ) : null}
                      {d.highPoint ? (
                        <li className="flex items-center gap-1.5 rounded-full bg-[#7B1E2A] px-3 py-1 font-semibold text-white">
                          <Mountain className="size-3.5" /> {d.highPoint}
                          {d.altitudeFt ? `, ${d.altitudeFt.toLocaleString("en-GB")} ft` : ""}
                        </li>
                      ) : null}
                    </ul>
                  )}
                  {d.description && <div className="rb-prose mt-3 text-[15px] text-[#1C2226]/85 sm:mt-4 sm:text-[15.5px]" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: d.description }} />}
                  {d.photos.length > 0 && (
                    <div className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none]">
                      {d.photos.map((p, k) => (
                        <Image key={k} src={cld(p.url, 520)} width={192} height={128} alt={p.alt} className="h-32 w-48 shrink-0 rounded-xl object-cover" />
                      ))}
                    </div>
                  )}
                  {(d.overnight || mealText(d.meals)) && (
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-[#1C2226]/10 pt-3 text-[13px] text-[#1C2226]/70 sm:mt-4 sm:text-sm">
                      {d.overnight && (
                        <span className="flex items-center gap-1.5">
                          {d.stay === "camp" ? <Tent className="size-4" /> : <BedDouble className="size-4" />}
                          {d.overnight}
                          {d.stay === "camp" ? " (camp)" : d.stay === "homestay" ? " (homestay)" : ""}
                        </span>
                      )}
                      {mealText(d.meals) && (
                        <span className="flex items-center gap-1.5">
                          <Utensils className="size-4" /> {mealText(d.meals)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
