"use client";

import Link from "@/components/Link";
import Image from "@/components/Image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { MapPin } from "lucide-react";
import type { SampleDay } from "@/lib/tracking/types";
import { WhatsAppIcon } from "./Floating";

const PhoneMap = dynamic(() => import("./PhoneMap"), { ssr: false });
/** Shown until the real day has loaded */
const FIRST = { name: "Ultimate Himalayan Adventure", day: 4, total: 11, title: "Nubra Valley to Pangong Tso", km: 200, overnight: "Pangong lake campsite" };

type Tone = "light" | "dark" | "spruce";

const tones: Record<Tone, { bg: string; text: string; muted: string; card: string; ring: string }> = {
  light: { bg: "#E4E7E5", text: "#1C2226", muted: "rgba(28,34,38,.7)", card: "#fff", ring: "rgba(28,34,38,.12)" },
  dark: { bg: "#0B0D0E", text: "#F2F2F2", muted: "rgba(255,255,255,.68)", card: "#1A1E21", ring: "rgba(255,255,255,.12)" },
  spruce: { bg: "#1E3B34", text: "#F4F7F6", muted: "rgba(255,255,255,.72)", card: "#24463E", ring: "rgba(255,255,255,.14)" },
};

const steps = [
  { title: "Book your tour", text: "Your private tracking link arrives with the booking email." },
  { title: "Share it with family", text: "Forward it on WhatsApp. No app or login needed." },
  { title: "They follow the ride", text: "The map shows where the group is, today's route and the day's plan." },
];

/** A drawn map, for visitors who save data or whose map did not load */
function MiniMap() {
  return (
    <svg viewBox="0 0 300 420" className="size-full" aria-hidden>
      <rect width="300" height="420" fill="#ECE6D8" />
      {/* terrain patches */}
      <path d="M0 60 C60 40 120 90 180 60 S280 40 300 70 V0 H0Z" fill="#E2DACA" />
      <path d="M0 300 C70 280 110 330 190 300 S270 270 300 290 V420 H0Z" fill="#E2DACA" />
      {/* lake */}
      <path d="M205 70 C235 60 280 75 290 95 C280 110 240 112 220 100 C205 92 196 80 205 70Z" fill="#A9CFDB" />
      {/* river */}
      <path d="M-10 250 C60 230 90 180 150 190 S240 150 310 160" fill="none" stroke="#A9CFDB" strokeWidth="7" strokeLinecap="round" />
      {/* minor roads */}
      <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round">
        <path d="M0 140 C80 150 120 120 300 130" />
        <path d="M120 420 C130 330 100 260 140 200" />
      </g>
      {/* route ridden */}
      <path d="M30 380 C60 330 80 300 95 260 S150 205 175 190" fill="none" stroke="#EF7F1A" strokeWidth="6" strokeLinecap="round" />
      {/* route ahead */}
      <path d="M175 190 C200 170 215 130 240 95" fill="none" stroke="#1C2226" strokeOpacity=".45" strokeWidth="4" strokeDasharray="2 8" strokeLinecap="round" />
      {/* towns */}
      <g fontSize="12" fontWeight="700" fill="#1C2226">
        <circle cx="30" cy="380" r="5" fill="#1C2226" />
        <text x="42" y="384">Leh</text>
        <text x="100" y="246" fillOpacity=".7">Khardung La</text>
        <text x="236" y="122" fillOpacity=".7">Pangong Tso</text>
      </g>
      {/* group position */}
      <circle cx="175" cy="190" r="22" fill="#EF7F1A" fillOpacity=".25" className="rb-track-pulse" />
      <circle cx="175" cy="190" r="15" fill="#fff" stroke="#EF7F1A" strokeWidth="3" />
      <image href="/brand/moto-icon.png" x="164" y="182" width="22" height="16" />
    </svg>
  );
}

export default function TrackingPromo({
  tone = "light",
  font,
  flip = false,
  backdrop,
}: {
  tone?: Tone;
  font: string;
  /** phone on the left, text on the right */
  flip?: boolean;
  /** optional background layer, such as contour lines */
  backdrop?: React.ReactNode;
}) {
  const t = tones[tone];
  const stage = useRef<HTMLDivElement>(null);
  const [sample, setSample] = useState<SampleDay | null>(null);
  const [drawn, setDrawn] = useState(false);
  const [near, setNear] = useState("");
  const fail = useCallback(() => setDrawn(true), []);
  const plan = sample ?? FIRST;

  // the map is heavy, so it loads only when the visitor gets close to it
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let stop = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return fail();
        fetch("/api/track/sample")
          .then((r) => (r.ok ? (r.json() as Promise<SampleDay>) : Promise.reject(new Error(String(r.status)))))
          .then((d) => !stop && setSample(d))
          .catch(() => !stop && fail());
      },
      { rootMargin: "500px 0px" },
    );
    io.observe(el);
    return () => {
      stop = true;
      io.disconnect();
    };
  }, [fail]);

  const onMove = (e: React.PointerEvent) => {
    const el = stage.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${-10 + x * 16}deg`);
    el.style.setProperty("--rx", `${6 - y * 10}deg`);
  };
  const onLeave = () => {
    stage.current?.style.setProperty("--ry", "-10deg");
    stage.current?.style.setProperty("--rx", "6deg");
  };

  const chip = "absolute flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold shadow-[0_20px_40px_rgba(0,0,0,.25)]";

  return (
    <section className="relative overflow-hidden py-24 sm:py-32" style={{ background: t.bg, color: t.text }}>
      <style>{`
        @keyframes rb-track-pulse { 0%,100% { transform: scale(1); opacity: .7 } 50% { transform: scale(1.8); opacity: 0 } }
        @keyframes rb-float { 0%,100% { translate: 0 0 } 50% { translate: 0 -10px } }
        .rb-track-stage { --rx: 6deg; --ry: -10deg }
        @media (max-width: 639px) { .rb-track-3d { transform: none !important } }
        @media (prefers-reduced-motion: no-preference) {
          .rb-track-pulse { transform-box: fill-box; transform-origin: center; animation: rb-track-pulse 2s ease-out infinite }
          .rb-float { animation: rb-float 5s ease-in-out infinite }
          .rb-track-3d { transition: transform .6s cubic-bezier(.2,.8,.2,1) }
        }
      `}</style>

      {backdrop}
      {/* soft glow behind the phone */}
      <div aria-hidden className={`absolute ${flip ? "left-[-10%]" : "right-[-10%]"} top-1/2 size-[46rem] -translate-y-1/2 rounded-full bg-[#EF7F1A] opacity-[.18] blur-[120px]`} />

      <div className={`relative mx-auto grid max-w-[90rem] items-center gap-16 px-4 max-sm:gap-10 sm:px-8 ${flip ? "lg:grid-cols-[1.2fr_1fr]" : "lg:grid-cols-[1fr_1.2fr]"}`}>
        <div className={flip ? "lg:order-2" : ""}>
          <p className="flex items-center gap-2 font-semibold" style={{ color: "#EF7F1A" }}>
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#EF7F1A] opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-[#EF7F1A]" />
            </span>
            Live tour tracking
          </p>
          <h2 className={`${font} mt-4 text-5xl leading-[0.95] sm:text-7xl`}>Your family rides along</h2>
          <p className="mt-5 max-w-lg text-lg" style={{ color: t.muted }}>
            The people at home see where you are on the map, every day of the tour. Every booking comes with its own private tracking link.
          </p>

          <ol className="mt-10 grid max-w-lg gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-5">
                <span className={`${font} grid size-12 shrink-0 place-items-center rounded-full text-2xl text-[#1C2226]`} style={{ background: "#EF7F1A" }}>
                  {i + 1}
                </span>
                <span>
                  <span className="block text-lg font-bold">{s.title}</span>
                  <span style={{ color: t.muted }}>{s.text}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap gap-3 font-bold">
            <Link href="/track" className="rounded-full px-6 py-3.5 text-[#1C2226]" style={{ background: "#EF7F1A" }}>
              Track my tour
            </Link>
            <Link href="/track/demo" className="rounded-full border px-6 py-3.5" style={{ borderColor: t.ring }}>
              See a sample map
            </Link>
          </div>
        </div>

        {/* 3D stage */}
        <div ref={stage} onPointerMove={onMove} onPointerLeave={onLeave} className="rb-track-stage relative mx-auto h-[540px] w-full max-w-[660px] [perspective:1600px] sm:h-[800px]">
          <div
            className="rb-track-3d absolute inset-0 [transform-style:preserve-3d]"
            style={{ transform: "rotateX(var(--rx)) rotateY(var(--ry))" } as CSSProperties}
          >
            {/* phone */}
            <div className="absolute left-1/2 top-1/2 h-[720px] w-[356px] -translate-x-1/2 -translate-y-1/2 rounded-[3.4rem] bg-[#111] p-[11px] ring-1 ring-white/10 max-sm:scale-[.72] shadow-[30px_40px_80px_rgba(0,0,0,.45)] [transform:translateZ(0)]">
              <div className="relative size-full overflow-hidden rounded-[2.4rem] bg-[#D6DDD5]">
                <div className="absolute inset-0" aria-hidden>
                  {drawn ? <MiniMap /> : sample && <PhoneMap day={sample} onNear={setNear} onFail={fail} />}
                </div>
                {/* status bar + island */}
                <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 pt-3 text-xs font-bold text-[#1C2226]">
                  <span>9:41</span>
                  <span className="h-6 w-24 rounded-full bg-[#111]" />
                  <span>4G</span>
                </div>
                <div className="absolute inset-x-3 top-12 z-20 flex items-center justify-between rounded-2xl bg-white/95 px-4 py-2.5 shadow">
                  <Image src="/brand/logo.png" width={135} height={48} alt="" className="h-6 w-auto" />
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1C2226]/70">
                    <span className="size-2 rounded-full bg-[#22C55E]" /> Live
                  </span>
                </div>
                {/* bottom sheet */}
                <div className="absolute inset-x-2 bottom-2 z-20 rounded-[1.8rem] bg-white p-4 text-[#1C2226] shadow-lg">
                  <p className="text-[11px] font-semibold text-[#1C2226]/70" translate="no">{plan.name}</p>
                  <p className={`${font} mt-0.5 truncate text-2xl leading-tight`}>{near ? `Near ${near}` : "On the road"}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] font-bold">
                    <span className="size-2 rounded-full bg-[#2E9E5B] motion-safe:animate-pulse" /> <span>Updated just now</span>
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-[#1C2226]/60">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E4E7E5]">
                      <span className="block h-full rounded-full bg-[#EF7F1A]" style={{ width: `${(plan.day / plan.total) * 100}%` }} />
                    </span>
                    <span>{`Day ${plan.day} of ${plan.total}`}</span>
                  </div>
                  <p className="mt-2.5 truncate text-sm font-bold">{plan.title}</p>
                  <dl className="mt-1.5 grid gap-1 text-xs [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&_dd]:truncate [&_dd]:font-bold">
                    {plan.km ? <div><dt>Distance today</dt><dd>{`${plan.km} km`}</dd></div> : null}
                    {plan.overnight ? <div><dt>Tonight</dt><dd translate="no">{plan.overnight}</dd></div> : null}
                  </dl>
                  <span className="mt-3 flex items-center justify-center gap-1.5 rounded-full bg-[#1E3B34] py-2.5 text-xs font-bold text-white">
                    <WhatsAppIcon className="size-3.5" /> <span>Share on WhatsApp</span>
                  </span>
                </div>
              </div>
            </div>

            {/* floating chips at different depths */}
            <div className={`${chip} rb-float left-0 top-3 bg-white text-[#1C2226] [transform:translateZ(90px)] max-sm:hidden`}>
              <span className="grid size-9 place-items-center rounded-full bg-[#25D366] text-white">
                <WhatsAppIcon className="size-5" />
              </span>
              <span>
                Link shared on WhatsApp
                <span className="block text-xs font-normal text-[#1C2226]/60">Opens without an app or login</span>
              </span>
            </div>
            <div className={`${chip} rb-float right-0 top-[50%] bg-[#1C2226] text-white [animation-delay:-2s] [transform:translateZ(140px)] max-sm:hidden`}>
              <span className="grid size-9 place-items-center rounded-full bg-[#EF7F1A] text-[#1C2226]">
                <MapPin className="size-5" />
              </span>
              <span>
                A new location every minute
                <span className="block text-xs font-normal text-white/60">From the guide&apos;s phone</span>
              </span>
            </div>
            <div className={`${chip} rb-float bottom-6 left-0 bg-white text-[#1C2226] [animation-delay:-3.5s] [transform:translateZ(60px)] max-sm:hidden`}>
              <span className="size-2.5 rounded-full bg-[#F4B223]" />
              No signal? Family sees the last known spot.
            </div>
          </div>
        </div>

        {sample && !drawn && (
          <p translate="no" className={`-mt-10 text-center text-xs max-sm:-mt-6 ${flip ? "lg:col-start-1" : "lg:col-start-2"}`} style={{ color: t.muted }}>
            Map: <a href="https://openfreemap.org" target="_blank" rel="noreferrer" className="underline">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer" className="underline">OpenMapTiles</a>, data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap</a>, terrain from Mapzen
          </p>
        )}

        {/* phones: the same updates, stacked under the phone instead of floating over it */}
        <ul className="-mt-4 grid gap-2.5 sm:hidden">
          <li className="flex items-center gap-3 rounded-2xl bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1C2226] shadow-[0_10px_24px_rgba(0,0,0,.18)]">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#25D366] text-white">
              <WhatsAppIcon className="size-4" />
            </span>
            <span>
              Link shared on WhatsApp
              <span className="block text-xs font-normal text-[#1C2226]/60">Opens without an app or login</span>
            </span>
          </li>
          <li className="flex items-center gap-3 rounded-2xl bg-[#1C2226] px-3.5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(0,0,0,.18)] ring-1 ring-white/10">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#EF7F1A] text-[#1C2226]">
              <MapPin className="size-4" />
            </span>
            <span>
              A new location every minute
              <span className="block text-xs font-normal text-white/60">From the guide&apos;s phone</span>
            </span>
          </li>
          <li className="flex items-center gap-3 rounded-2xl bg-white px-3.5 py-2.5 text-sm font-semibold text-[#1C2226] shadow-[0_10px_24px_rgba(0,0,0,.18)]">
            <span className="ml-3 mr-2 size-2.5 shrink-0 rounded-full bg-[#F4B223]" />
            No signal? Family sees the last known spot.
          </li>
        </ul>
      </div>
    </section>
  );
}
