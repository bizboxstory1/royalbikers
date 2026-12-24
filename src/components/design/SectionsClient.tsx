"use client";
/* Interactive section variants: a hover list of tours and a quote spotlight. */
import Image from "@/components/Image";
import { useState } from "react";
import { ArrowUpRight, Quote } from "lucide-react";
import { homeTours } from "@/app/design/home/content";
import type { Quote as RiderQuote } from "@/lib/people/schema";
import { Price } from "@/components/locale/currency";
import RiderPhoto from "./RiderPhoto";

/* ---------------- Tours as a big name list; the photo follows the row you point at ---------------- */
export function TourHoverList({ font }: { font: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="relative grid gap-10 lg:grid-cols-[1fr_minmax(0,34rem)]">
      <ul className="border-t border-white/15">
        {homeTours.map((t, i) => (
          <li key={t.slug} className="border-b border-white/15">
            <a
              href="#"
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group flex items-center gap-5 py-5 sm:py-6"
            >
              <Image src={t.image} width={900} height={675} sizes="(min-width: 1024px) 40vw, 85vw" alt="" className="size-16 shrink-0 rounded-lg object-cover lg:hidden" />
              <span className="min-w-0 flex-1">
                <span className={`${font} block text-3xl leading-none transition-colors sm:text-5xl ${active === i ? "text-[#EF7F1A]" : "text-white"}`}>{t.name}</span>
                <span className="mt-1 block text-sm text-white/50">
                  {t.nights} nights. {t.places}
                </span>
              </span>
              <span className="hidden shrink-0 text-right sm:block">
                <span className="block text-xs text-white/45">From</span>
                <Price prices={{ GBP: t.priceGbp }} className="font-semibold" />
              </span>
              <ArrowUpRight className={`size-7 shrink-0 transition ${active === i ? "rotate-45 text-[#EF7F1A]" : "text-white/40"}`} />
            </a>
          </li>
        ))}
      </ul>
      <div className="sticky top-8 hidden h-[560px] overflow-hidden rounded-2xl lg:block">
        {homeTours.map((t, i) => (
          <Image
            key={t.slug}
            src={t.image} width={900} height={675} sizes="(min-width: 1024px) 40vw, 85vw"
            alt=""
            className={`absolute inset-0 size-full object-cover transition duration-700 ${active === i ? "scale-100 opacity-100" : "scale-110 opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        <p className="absolute inset-x-0 bottom-0 p-6 text-white">
          <span className="block text-sm text-white/60">Highest point</span>
          <span className={`${font} text-4xl`}>{homeTours[active].maxAlt ?? "Sea level to the hills"}</span>
        </p>
      </div>
    </div>
  );
}

/* ---------------- One big quote; rider photos switch it ---------------- */
export function QuoteSpotlight({ font, quotes }: { font: string; quotes: RiderQuote[] }) {
  const [i, setI] = useState(0);
  const t = quotes[i] ?? quotes[0];
  if (!t) return null;
  return (
    <div>
      <figure className="relative">
        <Quote className="size-14 text-[#EF7F1A]" />
        <blockquote key={t.id} className={`${font} mt-4 animate-[rb-fade_.5s_ease] text-4xl leading-[1.05] sm:text-5xl`}>
          {t.quote}
        </blockquote>
        <figcaption className="mt-6 text-lg">
          <span className="font-bold">{t.name}</span>
          {t.from && `, ${t.from}`}
        </figcaption>
      </figure>
      <ul className="mt-10 flex flex-wrap gap-3" role="tablist" aria-label="Choose a rider">
        {quotes.map((r, n) => (
          <li key={r.id}>
            <button
              role="tab"
              aria-selected={n === i}
              aria-label={r.name}
              onClick={() => setI(n)}
              className={`block size-16 overflow-hidden transition ${n === i ? "scale-110 ring-4 ring-[#EF7F1A]" : "opacity-60 grayscale hover:opacity-100 hover:grayscale-0"}`}
              style={{ clipPath: "polygon(14% 0,100% 0,86% 100%,0 100%)" }}
            >
              <RiderPhoto rider={r} className="size-full" />
            </button>
          </li>
        ))}
      </ul>
      <style>{`@keyframes rb-fade { from { opacity: 0; transform: translateY(8px) } }`}</style>
    </div>
  );
}
