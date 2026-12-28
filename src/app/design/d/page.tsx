import Image from "@/components/Image";
import type { Metadata } from "next";
import { Saira } from "next/font/google";
import LocaleSwitch from "@/components/locale/LocaleSwitch";
import FullMenu from "@/components/design/FullMenu";
import { phone, photos, stats, testimonial, tours } from "../data";
import BikePicker from "./BikePicker";

export const metadata: Metadata = { title: "Direction D: Combined | Royal Bikers" };

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });

/* Livery palette from A, spruce from B for the route section */
const c = {
  stone: "#E4E7E5",
  graphite: "#1C2226",
  orange: "#EF7F1A",
  saffron: "#F4B223",
  oxblood: "#7B1E2A",
  spruce: "#1E3B34",
};

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";

function Stripes({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`} aria-hidden>
      <span className="block flex-1 -skew-x-[30deg]" style={{ background: c.orange }} />
      <span className="block flex-1 -skew-x-[30deg]" style={{ background: c.saffron }} />
      <span className="block flex-1 -skew-x-[30deg]" style={{ background: c.oxblood }} />
    </div>
  );
}

/* ---- Route map (from B): Ultimate Himalayan Adventure, approximate altitudes ---- */
function ring(cx: number, cy: number, r: number, seed: number) {
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const k = 1 + 0.16 * Math.sin(3 * t + seed) + 0.07 * Math.sin(5 * t + seed * 2);
    pts.push(`${(cx + Math.cos(t) * r * k).toFixed(1)},${(cy + Math.sin(t) * r * 0.72 * k).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}
const contours = [
  { x: 300, y: 160, s: 1.1 },
  { x: 950, y: 120, s: 2.3 },
  { x: 1350, y: 480, s: 0.4 },
].flatMap((p) => Array.from({ length: 9 }, (_, i) => ring(p.x, p.y, 40 + i * 44, p.s + i * 0.18)));

const days = [
  { day: 1, name: "Leh", alt: 3500, x: 140, y: 420 },
  { day: 3, name: "Khardung La", alt: 5359, x: 400, y: 230 },
  { day: 4, name: "Nubra Valley", alt: 3048, x: 640, y: 130 },
  { day: 6, name: "Pangong Tso", alt: 4350, x: 930, y: 250 },
  { day: 8, name: "Hanle", alt: 4500, x: 1160, y: 390 },
  { day: 9, name: "Tso Moriri", alt: 4522, x: 1360, y: 470 },
];
const route = `M${days.map((d) => `${d.x},${d.y}`).join(" L")}`;

const prof = (() => {
  const w = 1500;
  const h = 160;
  const [min, max] = [2800, 5600];
  const pts = days.map((d) => ({ ...d, px: d.x, py: h - ((d.alt - min) / (max - min)) * h }));
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p.px},${p.py.toFixed(0)}`).join(" ");
  return { w, h, pts, line, area: `${line} L${pts.at(-1)!.px},${h} L${pts[0].px},${h} Z` };
})();

export default function DirectionD() {
  return (
    <div className={`${saira.className} min-h-screen`} style={{ background: c.stone, color: c.graphite }}>
      <style>{`
        @keyframes d-sweep { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @keyframes d-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
        @media (prefers-reduced-motion: no-preference) {
          .d-sweep { transform-origin: left; animation: d-sweep .9s .2s cubic-bezier(.7,0,.2,1) both }
          .d-route { stroke-dasharray: 1; animation: d-draw 2.6s cubic-bezier(.6,0,.2,1) both; animation-timeline: view(); animation-range: entry 10% cover 45% }
        }
      `}</style>

      {/* ---------- Hero: video (old site) + livery band (A) ---------- */}
      <section className="relative h-[100svh] min-h-[620px] overflow-hidden text-white" style={{ background: c.graphite }}>
        <video
          className="absolute inset-0 size-full object-cover"
          src="https://res.cloudinary.com/dnd8u5sll/video/upload/so_18,du_20,q_auto,w_1280,vc_h264,ac_none/v1797510471/hero_vog54b.mp4"
          poster={photos.hero1}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/70" />

        <header className="relative z-40 mx-auto flex max-w-[90rem] items-center justify-between px-4 py-5 sm:px-8">
          <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
          <div className="flex items-center gap-3">
            <LocaleSwitch />
            <FullMenu
              phone={phone}
              theme={{
                panel: "bg-[#1C2226] text-[#E4E7E5]",
                link: `${display} text-5xl sm:text-7xl group-hover:text-[#EF7F1A]`,
                tile: "-skew-x-12 bg-[#EF7F1A] text-[#1C2226]",
                note: "text-[#E4E7E5]/60",
                accent: "bg-[#EF7F1A] text-[#1C2226]",
              }}
              triggerClass="flex items-center gap-3 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#1C2226] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              triggerLabel={
                <>
                  <span className="flex flex-col gap-1" aria-hidden>
                    <span className="block h-0.5 w-6 -skew-x-[30deg]" style={{ background: c.orange }} />
                    <span className="block h-0.5 w-6 -skew-x-[30deg]" style={{ background: c.saffron }} />
                    <span className="block h-0.5 w-6 -skew-x-[30deg]" style={{ background: c.oxblood }} />
                  </span>
                  Menu
                </>
              }
            />
          </div>
        </header>

        <div className="relative z-10 mx-auto flex h-[calc(100%-88px)] max-w-[90rem] flex-col justify-end px-4 pb-40 sm:px-8 sm:pb-44">
          <h1 className={`${display} max-w-[12ch] text-[clamp(3.4rem,9vw,9rem)] leading-[0.86] drop-shadow-[0_2px_20px_rgba(0,0,0,.35)]`}>
            Ride the Himalaya on a Royal Enfield
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
            <p className="max-w-md text-lg leading-relaxed text-white/90">
              Guided motorcycle tours across Ladakh, Spiti, Nepal and Bhutan. Small groups, riding since 2013.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#tours" className="-skew-x-12 px-7 py-3.5 font-bold text-[#1C2226]" style={{ background: c.orange }}>
                <span className="inline-block skew-x-12">See all tours</span>
              </a>
              <a href="#" className="-skew-x-12 border-2 border-white px-7 py-3 font-bold">
                <span className="inline-block skew-x-12">Check availability</span>
              </a>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-8 z-10 h-16 sm:h-20">
          <Stripes className="d-sweep absolute inset-x-[-5%] bottom-0 h-full" />
        </div>
      </section>

      {/* ---------- Tours (A rows) ---------- */}
      <section id="tours" className="py-24">
        <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={`${display} text-6xl sm:text-8xl`}>Pick your road</h2>
            <a href="#" className="font-semibold underline decoration-[#EF7F1A] decoration-2 underline-offset-8">
              All tours and dates
            </a>
          </div>
          <ul className="mt-12 grid gap-x-10 lg:grid-cols-2">
            {tours.map((t) => (
              <li key={t.slug} className="border-t border-[#1C2226]/15">
                <a href="#" className="group grid grid-cols-[120px_1fr] items-center gap-5 py-5 sm:grid-cols-[180px_1fr_auto]">
                  <div className="aspect-[16/10] overflow-hidden" style={{ clipPath: "polygon(12% 0,100% 0,88% 100%,0 100%)" }}>
                    <Image src={t.image} width={900} height={675} sizes="(min-width: 640px) 280px, 45vw" alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div>
                    <h3 className={`${display} text-3xl transition-colors group-hover:text-[#EF7F1A] sm:text-4xl`}>{t.name}</h3>
                    <p className="mt-1 text-sm text-[#1C2226]/60">{t.places}</p>
                  </div>
                  <p className="col-start-2 sm:col-start-auto">
                    <span className={`${display} text-4xl`} style={{ color: c.oxblood }}>
                      {t.nights}
                    </span>{" "}
                    nights
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Route map + elevation (B) ---------- */}
      <section className="relative overflow-hidden py-24 text-white" style={{ background: c.spruce }}>
        <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className={`${display} text-5xl sm:text-7xl`}>Every tour, drawn day by day</h2>
              <p className="mt-4 text-lg text-white/75">
                Ultimate Himalayan Adventure: 10 nights from Leh to Tso Moriri. Each tour page has its own route and altitude profile.
              </p>
            </div>
            <a href="#" className="-skew-x-12 px-7 py-3.5 font-bold text-[#1C2226]" style={{ background: c.orange }}>
              <span className="inline-block skew-x-12">View this tour</span>
            </a>
          </div>

          <svg viewBox="0 0 1500 560" className="mt-10 w-full" role="img" aria-label="Route from Leh to Tso Moriri">
            <g fill="none" stroke="#fff" strokeOpacity=".14">
              {contours.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
            <path d={route} fill="none" stroke={c.orange} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="d-route" />
            {days.map((d) => {
              const end = d.x > 1250;
              const tx = end ? d.x - 30 : d.x + 30;
              return (
              <g key={d.name}>
                <circle cx={d.x} cy={d.y} r="20" fill={c.saffron} stroke={c.spruce} strokeWidth="4" />
                <text x={d.x} y={d.y + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill={c.graphite}>
                  {d.day}
                </text>
                <text x={tx} y={d.y - 6} textAnchor={end ? "end" : "start"} fontSize="24" fontWeight="700" fontStyle="italic" fill="#fff">
                  {d.name}
                </text>
                <text x={tx} y={d.y + 20} textAnchor={end ? "end" : "start"} fontSize="18" fill="#fff" fillOpacity=".65">
                  Day {d.day}, {d.alt.toLocaleString("en-IN")} m
                </text>
              </g>
              );
            })}
          </svg>

          <svg viewBox={`0 -30 ${prof.w} ${prof.h + 40}`} className="mt-4 w-full" role="img" aria-label="Altitude profile">
            <path d={prof.area} fill={c.orange} fillOpacity=".2" />
            <path d={prof.line} fill="none" stroke={c.orange} strokeWidth="3" />
            {prof.pts.map((p) => (
              <g key={p.name}>
                <line x1={p.px} x2={p.px} y1={p.py} y2={prof.h} stroke="#fff" strokeOpacity=".25" strokeDasharray="3 4" />
                <text x={p.px} y={p.py - 12} textAnchor="middle" fontSize="18" fontWeight="700" fill="#fff">
                  {p.alt.toLocaleString("en-IN")} m
                </text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      {/* ---------- Bike chooser (C idea, A look) ---------- */}
      <section className="relative overflow-hidden py-24">
        <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
          <p className="text-lg text-[#1C2226]/70">The bikes you ride. Pick yours when you book.</p>
          <div className="mt-4">
            <BikePicker display={display} />
          </div>
        </div>
      </section>

      {/* ---------- Numbers (A) ---------- */}
      <section className="py-16 text-white" style={{ background: c.oxblood }}>
        <dl className="mx-auto grid max-w-[90rem] grid-cols-2 gap-8 px-4 sm:px-8 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-white/70">{s.label}</dt>
              <dd className={`${display} text-6xl`} style={{ color: c.saffron }}>
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------- Testimonial over a ride photo (C) ---------- */}
      <section className="relative overflow-hidden text-white" style={{ background: c.graphite }}>
        <Image src={photos.ride1} width={900} height={675} sizes="100vw" alt="" className="absolute inset-0 size-full object-cover opacity-30" />
        <figure className="relative mx-auto max-w-5xl px-4 py-28 sm:px-8">
          <blockquote className={`${display} text-5xl leading-[0.95] sm:text-7xl`}>&ldquo;{testimonial.quote}&rdquo;</blockquote>
          <figcaption className="mt-8 text-white/75">
            {testimonial.name}, {testimonial.from}
          </figcaption>
        </figure>
      </section>

      <footer className="py-12" style={{ background: c.graphite, color: c.stone }}>
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-6 px-4 sm:px-8">
          <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers" className="h-10 w-auto" />
          <a href={`tel:${phone.replace(/\s/g, "")}`} className="text-lg font-semibold">
            {phone}
          </a>
        </div>
      </footer>
    </div>
  );
}
