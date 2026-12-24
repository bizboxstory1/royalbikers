/* eslint-disable @next/next/no-img-element */
/* Section variants so each home page option has its own take on every block.
   Server components only; the interactive ones live in SectionsClient.tsx. */
import { ChevronDown, Globe, Mountain } from "lucide-react";
import { topoLines } from "@/app/design/home/RouteMap";
import { homeTours } from "@/app/design/home/content";
import type { Quote } from "@/lib/people/schema";
import RiderPhoto from "./RiderPhoto";
import SiteMenu from "./SiteMenu";

/* ---------------- Topographic contour lines as a section background ---------------- */
const lines = topoLines(1600, 1100, 34);

export function Topo({ color = "#13201C", opacity = 0.14, className = "" }: { color?: string; opacity?: number; className?: string }) {
  return (
    <svg viewBox="0 0 1600 1100" preserveAspectRatio="xMidYMid slice" aria-hidden className={`pointer-events-none absolute inset-0 size-full ${className}`}>
      <g fill="none" stroke={color} strokeOpacity={opacity} strokeWidth="1.4">
        {lines.map((l, i) => (
          <path key={i} d={l.d} strokeDasharray={l.dashed ? "6 8" : undefined} strokeWidth={i % 5 === 0 ? 2.2 : 1.2} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}

/* ---------------- Floating glass header (offhorizon style) ---------------- */
const nav = ["Tours", "Departures", "Track my tour", "About us", "Blog", "Contact"];

export function GlassHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-40 px-3 pt-4 sm:px-6">
      <div className="relative mx-auto flex max-w-[86rem] items-center justify-between gap-4 rounded-full py-2.5 pl-5 pr-2.5 text-[#13201C] shadow-[0_10px_40px_rgba(0,0,0,.18)] ring-1 ring-white/60">
        {/* the blur sits on its own layer, so the full-page menu inside is not trapped by backdrop-filter */}
        <div aria-hidden className="absolute inset-0 -z-10 rounded-full bg-white/70 backdrop-blur-xl" />
        <img src="/brand/logo.png" alt="Royal Bikers" className="h-9 w-auto sm:h-10" />
        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-7 text-[15px] font-semibold">
            {nav.map((n) => (
              <li key={n}>
                <a href={n === "Blog" ? "/blog" : "#"} className={`flex items-center gap-1 hover:text-[#EF7F1A] ${n === "Tours" ? "text-[#1E3B34]" : ""}`}>
                  {n}
                  {n === "Tours" && <ChevronDown className="size-4" />}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <span aria-hidden className="mx-2 hidden h-7 w-px bg-[#13201C]/15 xl:block" />
          <button className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold hover:bg-white/70 md:flex">
            <Globe className="size-4" /> EN <ChevronDown className="size-3.5" />
          </button>
          <button className="hidden items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold hover:bg-white/70 md:flex">
            £ GBP <ChevronDown className="size-3.5" />
          </button>
          <a href="#" className="hidden rounded-full bg-[#1E3B34] px-5 py-3 text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.25)] hover:bg-[#EF7F1A] hover:text-[#13201C] sm:block">
            Custom tour
          </a>
          <div className="xl:hidden">
            <SiteMenu trigger="dark" />
          </div>
        </div>
      </div>
    </header>
  );
}

/* ---------------- Tours as an atlas: cards over contour lines, with altitude ---------------- */
export function TourAtlas({ font }: { font: string }) {
  return (
    <ul className="rb-rail relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {homeTours.map((t, i) => (
        <li key={t.slug} className={i === 0 ? "sm:col-span-2 lg:row-span-2" : i === homeTours.length - 1 ? "sm:col-span-2" : ""}>
          <a href="#" className="group relative flex h-full min-h-[300px] flex-col justify-end overflow-hidden rounded-[1.75rem] text-white">
            <img src={t.image} alt="" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#13201C] via-[#13201C]/30 to-transparent" />
            <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-[#13201C]">{t.nights} nights</span>
            {t.maxAlt && (
              <span className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-[#13201C]/70 px-3 py-1 text-sm font-semibold backdrop-blur">
                <Mountain className="size-4 text-[#EF7F1A]" /> up to {t.maxAlt}
              </span>
            )}
            <div className="relative p-6">
              <h3 className={`${font} ${i === 0 ? "text-2xl sm:text-5xl" : "text-2xl"} leading-tight`}>{t.name}</h3>
              <p className="mt-2 line-clamp-2 text-white/75">{t.places}</p>
              <p className="mt-4 flex items-center justify-between border-t border-white/20 pt-4 font-semibold">
                From £{t.priceGbp.toLocaleString("en-GB")}
                <span className="rounded-full bg-[#EF7F1A] px-4 py-2 text-sm text-[#13201C] transition group-hover:px-6">View tour</span>
              </p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Rider quotes on two moving rows ---------------- */
export function QuoteMarquee({ font, quotes }: { font: string; quotes: Quote[] }) {
  if (!quotes.length) return null;
  // each half has to be wider than the screen for the loop to look endless
  const half = Array.from({ length: Math.ceil(5 / quotes.length) }, () => quotes).flat();
  const rowA = [...half, ...half];
  const rowB = [...half.slice(2), ...half.slice(0, 2)];
  const rowB2 = [...rowB, ...rowB];
  const Card = ({ t }: { t: Quote }) => (
    <li className="w-[min(78vw,420px)] shrink-0 rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10">
      <blockquote className="text-lg leading-snug text-white/90">&ldquo;{t.quote}&rdquo;</blockquote>
      <div className="mt-5 flex items-center gap-3">
        <RiderPhoto rider={t} className="size-12 rounded-full grayscale" />
        <p className="text-sm">
          <span className="block font-bold text-white">{t.name}</span>
          <span className="text-white/50">{t.from}</span>
        </p>
      </div>
    </li>
  );
  return (
    <section className="overflow-hidden bg-[#0B0D0E] py-24 text-white">
      <style>{`
        @keyframes rb-q-left { to { transform: translateX(-50%) } }
        @keyframes rb-q-right { from { transform: translateX(-50%) } to { transform: translateX(0) } }
        @media (prefers-reduced-motion: no-preference) {
          .rb-q-left { animation: rb-q-left 60s linear infinite }
          .rb-q-right { animation: rb-q-right 60s linear infinite }
          .rb-q-left:hover, .rb-q-right:hover { animation-play-state: paused }
        }
      `}</style>
      <div className="px-4 sm:px-8">
        <h2 className={`${font} text-6xl sm:text-8xl`}>Riders talk</h2>
        <p className="mt-2 text-white/60">Rated 5 stars on Tripadvisor.</p>
      </div>
      <div className="mt-12 grid gap-4 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <ul className="rb-q-left flex w-max gap-4">
          {rowA.map((t, i) => (
            <Card key={i} t={t} />
          ))}
        </ul>
        <ul className="rb-q-right flex w-max gap-4">
          {rowB2.map((t, i) => (
            <Card key={i} t={t} />
          ))}
        </ul>
      </div>
    </section>
  );
}
