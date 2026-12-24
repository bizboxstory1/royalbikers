"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, EffectCoverflow, Keyboard, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import type { Money, TourImage } from "@/lib/tours/schema";
import { fmt, SYMBOL } from "@/lib/money";
import { openEnquiry } from "@/components/design/Floating";

/* ---------------- currency (remembered on this device) ---------------- */

export type Cur = keyof Money;
const KEY = "rb-currency";

function subscribe(fn: () => void) {
  window.addEventListener("rb:currency", fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener("rb:currency", fn);
    window.removeEventListener("storage", fn);
  };
}

export function useCurrency(available: Cur[]): [Cur, (c: Cur) => void] {
  const saved = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) as Cur | null, () => null);
  const cur = saved && available.includes(saved) ? saved : (available[0] ?? "GBP");
  const set = (c: Cur) => {
    localStorage.setItem(KEY, c);
    window.dispatchEvent(new Event("rb:currency"));
  };
  return [cur, set];
}

export function CurrencySwitch({ available, tone = "light" }: { available: Cur[]; tone?: "light" | "dark" }) {
  const [cur, setCur] = useCurrency(available);
  if (available.length < 2) return null;
  return (
    <div role="radiogroup" aria-label="Currency" className={`inline-flex rounded-full p-1 ${tone === "dark" ? "bg-white/10" : "bg-[#1C2226]/[0.07]"}`}>
      {available.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={cur === c}
          onClick={() => setCur(c)}
          className={`rounded-full px-3 py-1.5 text-sm font-bold transition ${cur === c ? (tone === "dark" ? "bg-white text-[#1C2226]" : "bg-[#1C2226] text-white") : "opacity-70 hover:opacity-100"}`}
        >
          {SYMBOL[c]} {c}
        </button>
      ))}
    </div>
  );
}

export function EnquireButton({ tour, title, className, children }: { tour: string; title: string; className?: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={() => openEnquiry({ tour, title })} className={className}>
      {children}
    </button>
  );
}

/* ---------------- price from ---------------- */

export function PriceFrom({ prices, available, className = "" }: { prices: Money; available: Cur[]; className?: string }) {
  const [cur] = useCurrency(available);
  const v = prices[cur];
  if (v == null) return null;
  return <span className={className}>{fmt(v, cur)}</span>;
}

/* ---------------- sticky booking bar ---------------- */

export function BookingBar({ title, slug, rider, available, next }: { title: string; slug: string; rider: Money; available: Cur[]; next: string | null }) {
  const [shown, setShown] = useState(false);
  const [cur] = useCurrency(available);
  useEffect(() => {
    const hero = document.getElementById("tour-hero");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { rootMargin: "-80px 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, []);
  const price = rider[cur];
  return (
    <div className={`fixed inset-x-0 top-0 z-40 border-b border-[#1C2226]/10 bg-[#F6F5F2]/95 backdrop-blur transition-transform duration-300 ${shown ? "translate-y-0" : "-translate-y-full"}`} aria-hidden={!shown}>
      <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-3 px-4 sm:h-16 sm:px-8">
        <a href="#top" className="hidden shrink-0 sm:block" tabIndex={shown ? 0 : -1}>
          <img src="/brand/logo.png" alt="Royal Bikers" className="h-8 w-auto" />
        </a>
        <p className="min-w-0 flex-1 truncate font-bold sm:text-lg">{title}</p>
        {price != null && (
          <p className="hidden text-right leading-tight md:block">
            <span className="block text-xs text-[#1C2226]/55">From, per rider</span>
            <span className="font-bold tabular-nums">{fmt(price, cur)}</span>
          </p>
        )}
        {next && <p className="hidden text-sm leading-tight text-[#1C2226]/65 lg:block">Next ride {next}</p>}
        <a href="#dates" tabIndex={shown ? 0 : -1} className="hidden rounded-full border border-[#1C2226]/20 px-4 py-2 text-sm font-bold hover:border-[#1C2226] sm:block">
          Dates
        </a>
        <button type="button" tabIndex={shown ? 0 : -1} onClick={() => openEnquiry({ tour: slug, title })} className="shrink-0 rounded-full bg-[#EF7F1A] px-4 py-2 text-sm font-bold text-white hover:bg-[#d96f10] sm:px-5">
          Enquire
        </button>
      </div>
    </div>
  );
}

/* ---------------- dates and prices ---------------- */

type Dep = { id: string; startDate: string; endDate: string; seatsLeft: number; status: string };
export const range = (a: string, b: string) => {
  const s = new Date(`${a}T00:00:00Z`);
  const e = new Date(`${b}T00:00:00Z`);
  const sameMonth = s.getUTCMonth() === e.getUTCMonth() && s.getUTCFullYear() === e.getUTCFullYear();
  const d = (x: Date, o: Intl.DateTimeFormatOptions) => x.toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
  return sameMonth ? `${d(s, { day: "numeric" })} – ${d(e, { day: "numeric", month: "short" })}` : `${d(s, { day: "numeric", month: "short" })} – ${d(e, { day: "numeric", month: "short" })}`;
};

/** Opens the booking page, or the enquiry form while online payment is off. */
export function BookButton({ online, disabled, ride, tour, title, when, riders, className, label, children }: { online: boolean; disabled: boolean; ride: string; tour: string; title: string; when: string; riders?: number; className: string; label: string; children: React.ReactNode }) {
  if (online && !disabled)
    return (
      <Link href={`/book/${ride}${riders && riders > 1 ? `?riders=${riders}` : ""}`} prefetch={false} aria-label={label} className={`${className} text-center`}>
        {children}
      </Link>
    );
  return (
    <button type="button" disabled={disabled} onClick={() => openEnquiry({ tour, title, departure: { id: ride, label: when }, riders })} aria-label={label} className={className}>
      {children}
    </button>
  );
}

export function Dates({ deps, slug, title, rider, available, online }: { deps: Dep[]; slug: string; title: string; rider: Money; available: Cur[]; online: boolean }) {
  const [cur] = useCurrency(available);
  const years = [...new Set(deps.map((d) => d.startDate.slice(0, 4)))];
  const [year, setYear] = useState(years[0]);
  const shown = deps.filter((d) => d.startDate.startsWith(year ?? ""));
  if (!deps.length)
    return (
      <div className="rounded-[1.5rem] bg-white p-6">
        <p className="font-bold">New dates coming soon</p>
        <p className="mt-1 text-[#1C2226]/65">Tell us when you&apos;d like to ride and we&apos;ll let you know first, or ask about a private departure.</p>
        <button type="button" onClick={() => openEnquiry({ tour: slug, title })} className="mt-4 rounded-full bg-[#1C2226] px-5 py-2.5 font-bold text-white">
          Ask about dates
        </button>
      </div>
    );
  return (
    <div>
      {years.length > 1 && (
        <div className="mb-4 flex gap-2" role="tablist" aria-label="Year">
          {years.map((y) => (
            <button key={y} type="button" role="tab" aria-selected={y === year} onClick={() => setYear(y)} className={`rounded-full px-4 py-1.5 font-bold transition ${y === year ? "bg-[#1C2226] text-white" : "bg-white hover:bg-white/70"}`}>
              {y}
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-2">
        {shown.map((d) => {
          const sold = d.status === "sold_out" || d.seatsLeft <= 0;
          const few = !sold && d.seatsLeft <= 3;
          const month = new Date(`${d.startDate}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
          return (
            <li key={d.id} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-[1.25rem] bg-white p-4 sm:grid-cols-[9rem_minmax(0,1fr)_auto_auto] sm:p-5 ${sold ? "opacity-60" : ""}`}>
              <p className="leading-tight">
                <span className="block text-sm text-[#1C2226]/55">{month}</span>
                <span className="text-lg font-bold tabular-nums">{range(d.startDate, d.endDate)}</span>
              </p>
              <p className={`order-3 col-span-2 text-sm sm:order-none sm:col-span-1 ${few ? "font-bold text-[#B42318]" : "text-[#1C2226]/65"}`}>
                {sold ? "Sold out" : d.status === "guaranteed" ? `Guaranteed to run · ${d.seatsLeft} seats left` : `${d.seatsLeft} seat${d.seatsLeft === 1 ? "" : "s"} left`}
              </p>
              {rider[cur] != null && <p className="hidden text-right font-bold tabular-nums sm:block">{fmt(rider[cur]!, cur)}</p>}
              <BookButton
                online={online}
                disabled={sold}
                ride={d.id}
                tour={slug}
                title={title}
                when={`${range(d.startDate, d.endDate)} ${d.endDate.slice(0, 4)}`}
                className="rounded-full bg-[#1C2226] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-black disabled:bg-[#1C2226]/30"
                label={`${sold ? "Sold out" : "Book"} ${title}, ${range(d.startDate, d.endDate)} ${d.startDate.slice(0, 4)}`}
              >
                {sold ? "Full" : "Book"}
              </BookButton>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function PriceTable({ prices, available, deposit }: { prices: { label: string; hint: string; money: Money }[]; available: Cur[]; deposit: number }) {
  const [cur] = useCurrency(available);
  const rows = prices.filter((p) => p.money[cur] != null);
  return (
    <div className="rounded-[1.5rem] bg-[#1C2226] p-6 text-white sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold">Price per person</h3>
        <CurrencySwitch available={available} tone="dark" />
      </div>
      <dl className="mt-5 grid gap-4">
        {rows.map((r) => (
          <div key={r.label} className="flex items-end justify-between gap-4 border-b border-white/10 pb-4 last:border-0 last:pb-0">
            <dt>
              <span className="block font-bold">{r.label}</span>
              <span className="block text-sm text-white/60">{r.hint}</span>
            </dt>
            <dd className="text-2xl font-bold tabular-nums">{fmt(r.money[cur]!, cur)}</dd>
          </div>
        ))}
      </dl>
      {deposit > 0 && <p className="mt-5 rounded-xl bg-white/[0.07] px-4 py-3 text-sm text-white/80">Hold your seat with {deposit}% now. The balance is due before the ride.</p>}
    </div>
  );
}

/* ---------------- gallery with a full-screen viewer ---------------- */

const cld = (url: string, w: number, crop = true) => (url.includes("res.cloudinary.com") ? url.replace("/upload/", `/upload/f_auto,q_auto,${crop ? "c_fill," : "c_limit,"}w_${w}/`) : url);

export function Gallery({ images }: { images: TourImage[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const go = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open != null && !d.open) d.showModal();
    if (open == null && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (open == null) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [open, go]);

  const arrow = "grid size-12 place-items-center rounded-full border border-[#1C2226]/25 transition hover:bg-[#1C2226] hover:text-white";
  return (
    <>
      {/* 3D coverflow: the photo in the middle comes forward, the ones beside it turn away */}
      <div className="mb-6 flex items-center justify-end gap-2">
        <button type="button" onClick={() => setOpen(0)} className="mr-auto flex items-center gap-2 font-bold underline-offset-4 hover:underline">
          <Expand className="size-4" /> See all {images.length} photos
        </button>
        <button type="button" className={`rb-gal-prev ${arrow}`} aria-label="Previous photo">
          <ArrowLeft className="size-5" />
        </button>
        <button type="button" className={`rb-gal-next ${arrow}`} aria-label="Next photo">
          <ArrowRight className="size-5" />
        </button>
      </div>
      <Swiper
        modules={[EffectCoverflow, Keyboard, Navigation, A11y]}
        effect="coverflow"
        coverflowEffect={{ rotate: 32, stretch: 0, depth: 260, modifier: 1, slideShadows: false }}
        centeredSlides
        loop={images.length > 4}
        grabCursor
        slidesPerView={1.3}
        spaceBetween={12}
        breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 2.6 } }}
        keyboard={{ enabled: true }}
        navigation={{ prevEl: ".rb-gal-prev", nextEl: ".rb-gal-next" }}
        className="!overflow-visible"
      >
        {images.map((img, i) => (
          <SwiperSlide key={i}>
            <button type="button" onClick={() => setOpen(i)} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#1C2226]/10 shadow-[0_30px_60px_-35px_rgba(28,34,38,.7)]" aria-label={`Open photo: ${img.alt}`}>
              <img src={cld(img.url, 1100)} alt={img.alt} loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-left text-sm font-medium text-white opacity-0 transition group-hover:opacity-100">{img.alt}</span>
            </button>
          </SwiperSlide>
        ))}
      </Swiper>

      <dialog ref={dlg} onClose={() => setOpen(null)} className="m-0 size-full max-h-none max-w-none bg-black/95 p-0 text-white backdrop:bg-black">
        {open != null && (
          <div className="flex size-full flex-col">
            <div className="flex items-center justify-between p-4">
              <p className="text-sm tabular-nums text-white/70">
                {open + 1} / {images.length}
              </p>
              <button type="button" onClick={() => setOpen(null)} className="rounded-full p-2 hover:bg-white/10" aria-label="Close">
                <X className="size-6" />
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
              <img src={cld(images[open].url, 1800, false)} alt={images[open].alt} className="max-h-full max-w-full rounded-lg object-contain" />
              <button type="button" onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20 sm:left-4" aria-label="Previous photo">
                <ChevronLeft className="size-6" />
              </button>
              <button type="button" onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20 sm:right-4" aria-label="Next photo">
                <ChevronRight className="size-6" />
              </button>
            </div>
            <p className="p-4 text-center text-sm text-white/75">{images[open].alt}</p>
          </div>
        )}
      </dialog>
    </>
  );
}

/* ---------------- hero depth: layers move at different speeds as you scroll ---------------- */

/**
 * Moves its children by `speed` × scroll while the hero is on screen.
 * The photo uses a slow speed and the text a faster one, so they separate like layers.
 */
export function Depth({ speed, fade = false, className = "", children }: { speed: number; fade?: boolean; className?: string; children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const y = Math.min(window.scrollY, window.innerHeight);
      node.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
      if (fade) node.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.6)));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [speed, fade]);
  return (
    <div ref={el} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
