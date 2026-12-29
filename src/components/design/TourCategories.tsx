"use client";
/* "Discover adventures that fit you": tours grouped by category, one look per home page option. */
import Image from "@/components/Image";
import Link from "@/components/Link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Mountain } from "lucide-react";
import { categories, homeTours } from "@/app/design/home/content";
import { sampleCards, type TourCardData } from "@/lib/tours/cards";
import { Price } from "@/components/locale/currency";
import TourCard, { CategoryChips } from "./TourCard";

type Look = "trail" | "livery" | "survey" | "night";

const toursOf = (key: string) => {
  const c = categories.find((x) => x.key === key)!;
  return c.tours.map((slug) => homeTours.find((t) => t.slug === slug)!).filter(Boolean);
};
const coverOf = (key: string) => toursOf(key)[0]?.image;

export default function TourCategories({ look, font, tours = sampleCards }: { look: Look; font: string; tours?: TourCardData[] }) {
  const [active, setActive] = useState(categories[0].key);
  const rail = useRef<HTMLUListElement>(null);
  const slide = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  const cat = categories.find((c) => c.key === active)!;
  const list = toursOf(active);

  /* ---------------- 1. Trail: "Filter by" chips, then full spec cards ---------------- */
  if (look === "trail") return <TrailFilter font={font} tours={tours} />;

  /* ---------------- 2. Livery: slanted panels that open up ---------------- */
  if (look === "livery")
    return (
      <div>
        <Heading font={font} />
        <div className="mt-10 flex flex-col gap-3 lg:h-[520px] lg:flex-row lg:gap-2">
          {categories.map((c) => {
            const on = c.key === active;
            return (
              <div
                key={c.key}
                onPointerEnter={() => setActive(c.key)}
                className={`group relative overflow-hidden transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] max-lg:min-h-[120px] lg:[clip-path:polygon(8%_0,100%_0,92%_100%,0_100%)] ${on ? "lg:grow-[4]" : "lg:grow"}`}
                style={{ flexBasis: 0 }}
              >
                <button onClick={() => setActive(c.key)} aria-expanded={on} className="absolute inset-0 z-10 lg:hidden" aria-label={c.name} />
                <Image src={coverOf(c.key)} width={900} height={675} sizes="(min-width: 1024px) 50vw, 100vw" alt="" className="absolute inset-0 size-full object-cover" />
                <div className={`absolute inset-0 transition ${on ? "bg-gradient-to-t from-black/90 via-black/40 to-black/10" : "bg-[#1C2226]/70"}`} />
                <div className="relative flex h-full flex-col justify-end p-6 text-white lg:px-12">
                  <h3 className={`${font} text-4xl leading-none ${on ? "lg:text-6xl" : "lg:text-3xl"}`}>{c.name}</h3>
                  <div className={`grid transition-all duration-500 ${on ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-md text-white/80">{c.about}</p>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {toursOf(c.key).map((t) => (
                          <li key={t.slug}>
                            <a href="#" className="relative z-20 inline-flex -skew-x-12 bg-[#EF7F1A] px-4 py-2 font-bold text-[#1C2226] hover:bg-[#F4B223]">
                              <span className="skew-x-12">
                                {t.name}, {t.nights} nights
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );

  /* ---------------- 3. Survey map: index cards with the tours as chips ---------------- */
  if (look === "survey")
    return (
      <div>
        <Heading font={font} />
        <ul className="rb-rail mt-10 grid gap-5 md:grid-cols-2">
          {categories.map((c) => {
            const tours = toursOf(c.key);
            const top = tours.map((t) => t.maxAlt).filter(Boolean)[0];
            return (
              <li key={c.key} className="grid overflow-hidden rounded-[1.75rem] bg-white/80 ring-1 ring-[#13201C]/10 backdrop-blur sm:grid-cols-[11rem_1fr]">
                <div className="relative h-40 sm:h-full">
                  <Image src={coverOf(c.key)} width={900} height={675} sizes="(min-width: 1024px) 50vw, 100vw" alt="" className="absolute inset-0 size-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-sm font-bold text-[#1E3B34]">
                    {tours.length} {tours.length === 1 ? "tour" : "tours"}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className={`${font} text-2xl`}>{c.name}</h3>
                  <p className="mt-2 text-[#13201C]/70">{c.about}</p>
                  {top && (
                    <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[#1E3B34]">
                      <Mountain className="size-4 text-[#EF7F1A]" /> Up to {top}
                    </p>
                  )}
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {tours.map((t) => (
                      <li key={t.slug}>
                        <a href="#" className="inline-block rounded-full border border-[#1E3B34]/25 px-3.5 py-1.5 text-sm font-semibold hover:border-[#1E3B34] hover:bg-[#1E3B34] hover:text-white">
                          {t.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );

  /* ---------------- 4. Night ride: giant words as tabs, tall cards that scroll sideways ---------------- */
  return (
    <div>
      <h2 className={`${font} text-6xl sm:text-8xl`}>Find your ride</h2>
      <div role="tablist" aria-label="Tour categories" className="mt-8 flex flex-wrap gap-x-8 gap-y-2">
        {categories.map((c) => (
          <button
            key={c.key}
            role="tab"
            aria-selected={c.key === active}
            onClick={() => setActive(c.key)}
            className={`${font} text-3xl transition sm:text-5xl ${c.key === active ? "text-[#EF7F1A]" : "text-white/30 hover:text-white"}`}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-xl text-white/65">{cat.about}</p>
        <div className="flex gap-2">
          <button onClick={() => slide(-1)} aria-label="Previous tours" className="grid size-12 place-items-center rounded-full border border-white/25 transition hover:border-[#EF7F1A] hover:bg-[#EF7F1A] hover:text-black">
            <ArrowLeft className="size-5" />
          </button>
          <button onClick={() => slide(1)} aria-label="Next tours" className="grid size-12 place-items-center rounded-full border border-white/25 transition hover:border-[#EF7F1A] hover:bg-[#EF7F1A] hover:text-black">
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
      <ul ref={rail} key={active} className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {list.map((t, i) => (
          <li key={t.slug} className="w-[min(80vw,340px)] shrink-0 snap-start animate-[rb-cat-in_.5s_both]" style={{ animationDelay: `${i * 80}ms` }}>
            <a href="#" className="group relative block aspect-[3/4] overflow-hidden rounded-xl">
              <Image src={t.image} width={900} height={675} sizes="(min-width: 640px) 360px, 80vw" alt="" className="absolute inset-0 size-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-sm text-[#EF7F1A]">
                  {t.nights} nights, {t.distanceKm.toLocaleString("en-GB")} km, up to {t.maxAlt}
                </p>
                <h3 className={`${font} mt-1 text-4xl leading-none`}>{t.name}</h3>
                <p className="mt-3 text-white/70">From <Price prices={{ GBP: t.priceGbp }} /></p>
              </div>
            </a>
          </li>
        ))}
      </ul>
      <Keyframes />
    </div>
  );
}

function Heading({ font }: { font: string }) {
  return (
    <div>
      <h2 className={`${font} text-5xl leading-[0.95] sm:text-7xl`}>Find a ride that fits you</h2>
      <p className="mt-3 max-w-xl text-lg opacity-70">Not sure where to go? Start with the kind of ride you want.</p>
    </div>
  );
}

function Keyframes() {
  return <style>{`@keyframes rb-cat-in { from { opacity: 0; transform: translateY(14px) } }`}</style>;
}

/* ---------- Trail: filter chips + spec cards (like a tours page) ---------- */
function TrailFilter({ font, tours }: { font: string; tours: TourCardData[] }) {
  const [active, setActive] = useState("all");
  const shown = categories.filter((c) => tours.some((t) => t.categories.includes(c.key)));
  const list = active === "all" ? tours : tours.filter((t) => t.categories.includes(active));
  const about = shown.find((c) => c.key === active)?.about ?? "Every guided tour, from the high passes of Ladakh to the forts of Rajasthan.";
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading font={font} />
        <Link href="/tours" className="font-semibold underline decoration-[#EF7F1A] decoration-2 underline-offset-8">
          See all tours
        </Link>
      </div>
      <div className="mt-8">
        <CategoryChips options={shown} active={active} onPick={setActive} />
      </div>
      <p className="mt-4 text-[#1C2226]/70">
        {list.length} {list.length === 1 ? "tour" : "tours"}. {about}
      </p>
      <ul key={active} className="rb-rail mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t, i) => (
          <li key={t.slug} className="animate-[rb-cat-in_.5s_both]" style={{ animationDelay: `${i * 60}ms` }}>
            <TourCard tour={t} font={font} />
          </li>
        ))}
      </ul>
      <Keyframes />
    </div>
  );
}
