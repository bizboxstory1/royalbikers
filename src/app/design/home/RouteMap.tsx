/* Route section: topographic lines across the whole background, a road that draws itself as you scroll,
   and a smooth altitude profile. Static preview; the real tour page uses an interactive MapLibre map. */

const c = { orange: "#EF7F1A", saffron: "#F4B223", spruce: "#1E3B34", night: "#132823", graphite: "#1C2226" };

/* ---------- helpers ---------- */
type P = { x: number; y: number };

/** Smooth curve through points (Catmull-Rom converted to cubic Bezier) */
export function smooth(pts: P[]) {
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p2.x},${p2.y}`;
  }
  return d;
}

/** Flowing topographic lines that span the full width, bunching up around two "ridges" */
export function topoLines(width = 1600, height = 1100, count = 34) {
  const lines: { d: string; dashed: boolean }[] = [];
  const gap = height / (count - 6);
  for (let i = 0; i < count; i++) {
    const pts: P[] = [];
    for (let x = -40; x <= width + 40; x += 40) {
      const ridgeA = 0.14 * height * Math.exp(-(((x - width * 0.28) / (width * 0.16)) ** 2));
      const ridgeB = 0.19 * height * Math.exp(-(((x - width * 0.74) / (width * 0.2)) ** 2));
      const k = Math.sin((i / count) * Math.PI); // ridges strongest in the middle lines
      const y =
        -gap * 2 +
        i * gap +
        0.024 * height * Math.sin(x / (width * 0.18) + i * 0.21) +
        0.011 * height * Math.sin(x / (width * 0.07) + i * 0.6) -
        (ridgeA + ridgeB) * k;
      pts.push({ x, y: Math.round(y) });
    }
    lines.push({ d: smooth(pts), dashed: i % 9 === 4 });
  }
  return lines;
}

/* ---------- data: Ultimate Himalayan Adventure, approximate altitudes ---------- */
const stops = [
  { day: 1, name: "Leh", alt: 3500, x: 110, y: 470 },
  { day: 3, name: "Khardung La", alt: 5359, x: 340, y: 250 },
  { day: 4, name: "Nubra Valley", alt: 3048, x: 590, y: 140 },
  { day: 6, name: "Pangong Tso", alt: 4350, x: 850, y: 300 },
  { day: 8, name: "Hanle", alt: 4500, x: 1080, y: 450 },
  { day: 9, name: "Tso Moriri", alt: 4522, x: 1300, y: 250 },
];
const road = smooth(stops);
const bg = topoLines();
const stars = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 389) % 1600,
  y: (i * 263) % 1100,
  r: i % 5 === 0 ? 2.2 : 1.2,
}));

const profile = (() => {
  const w = 1400;
  const h = 170;
  const [min, max] = [2600, 5700];
  const pts = stops.map((s) => ({ ...s, px: s.x, py: Math.round(h - ((s.alt - min) / (max - min)) * h) }));
  const line = smooth(pts.map((p) => ({ x: p.px, y: p.py })));
  return { w, h, pts, line, area: `${line} L${pts.at(-1)!.px},${h} L${pts[0].px},${h} Z` };
})();

/* ---------- section ---------- */
export default function RouteSection({ display, wrap }: { display: string; wrap: string }) {
  return (
    <section className="relative overflow-hidden py-24 text-white sm:py-32" style={{ background: `linear-gradient(180deg, ${c.night}, ${c.spruce})` }}>
      {/* full-bleed topographic background */}
      <svg viewBox="0 0 1600 1100" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
        <g fill="none" stroke="#fff" strokeWidth="1.1">
          {bg.map((l, i) => (
            <path key={i} d={l.d} strokeOpacity={l.dashed ? 0.28 : 0.12} strokeDasharray={l.dashed ? "6 9" : undefined} />
          ))}
        </g>
        <g fill="#fff">
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fillOpacity={0.35} />
          ))}
        </g>
      </svg>

      <div className={`relative ${wrap}`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className={`${display} text-5xl sm:text-7xl`}>Every tour, drawn day by day</h2>
            <p className="mt-4 text-lg text-white/75">
              See the road, the stops and how high you climb before you book. This is the Ultimate Himalayan Adventure, 10 nights from Leh.
            </p>
          </div>
          <a href="#" className="rounded-full px-6 py-3.5 font-bold text-[#1C2226]" style={{ background: c.orange }}>
            View this tour
          </a>
        </div>

        {/* the road */}
        <svg viewBox="0 0 1400 560" className="mt-10 w-full overflow-visible" role="img" aria-label="Road from Leh over Khardung La to Nubra, Pangong Tso, Hanle and Tso Moriri">
          <defs>
            <mask id="rb-road-reveal" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1500" height="660">
              <path d={road} fill="none" stroke="#fff" strokeWidth="40" strokeLinecap="round" pathLength={1} className="rb-route" />
            </mask>
          </defs>
          {/* faint planned road */}
          <path d={road} fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="22" strokeLinecap="round" />
          {/* ridden road, revealed on scroll */}
          <g mask="url(#rb-road-reveal)">
            <path d={road} fill="none" stroke={c.orange} strokeWidth="26" strokeLinecap="round" />
            <path d={road} fill="none" stroke="#0E1A17" strokeWidth="19" strokeLinecap="round" />
            <path d={road} fill="none" stroke={c.saffron} strokeWidth="2.5" strokeDasharray="16 14" strokeLinecap="round" />
          </g>
          {stops.map((s) => {
            const top = s.name === "Nubra Valley";
            const end = s.x > 1200;
            const tx = top ? s.x : end ? s.x - 34 : s.x + 34;
            const anchor = top ? "middle" : end ? "end" : "start";
            const ty = top ? s.y - 66 : s.y - 6;
            return (
              <g key={s.name}>
                <circle cx={s.x} cy={s.y} r="24" fill={c.saffron} stroke={c.night} strokeWidth="5" />
                <text x={s.x} y={s.y + 8} textAnchor="middle" fontSize="22" fontWeight="800" fill={c.graphite}>
                  {s.day}
                </text>
                <g className="max-sm:hidden">
                  <text x={tx} y={ty} textAnchor={anchor} fontSize="26" fontWeight="700" fontStyle="italic" fill="#fff">
                    {s.name}
                  </text>
                  <text x={tx} y={ty + 28} textAnchor={anchor} fontSize="19" fill="#fff" fillOpacity=".7">
                    Day {s.day}, {s.alt.toLocaleString("en-IN")} m
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* stop list for phones */}
        <ol className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 sm:hidden">
          {stops.map((s) => (
            <li key={s.name} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full text-sm font-extrabold text-[#1C2226]" style={{ background: c.saffron }}>
                {s.day}
              </span>
              <span>
                <span className="block font-bold leading-tight">{s.name}</span>
                <span className="text-sm text-white/65">{s.alt.toLocaleString("en-IN")} m</span>
              </span>
            </li>
          ))}
        </ol>

        {/* altitude profile */}
        <div className="mt-14 border-t border-white/15 pt-6">
          <p className="font-semibold text-white/80">How high you ride</p>
          <svg viewBox={`0 -40 ${profile.w} ${profile.h + 40}`} className="mt-2 w-full" role="img" aria-label="Altitude profile, highest point Khardung La at 5,359 m">
            <defs>
              <linearGradient id="rb-alt" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor={c.orange} stopOpacity=".45" />
                <stop offset="1" stopColor={c.orange} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={profile.area} fill="url(#rb-alt)" />
            <path d={profile.line} fill="none" stroke={c.orange} strokeWidth="3" />
            {profile.pts.map((p) => (
              <g key={p.name}>
                <circle cx={p.px} cy={p.py} r="6" fill={c.night} stroke={c.orange} strokeWidth="3" />
                <text x={p.px} y={p.py - 16} textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff" className="max-sm:hidden">
                  {p.alt.toLocaleString("en-IN")} m
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}

/* Small map used inside the phone mock-up of the family tracking page */
export function TrackingMap() {
  const done = [
    { x: 40, y: 430 },
    { x: 110, y: 330 },
    { x: 180, y: 260 },
    { x: 235, y: 300 },
  ];
  const ahead = [done[3], { x: 300, y: 210 }, { x: 330, y: 120 }];
  const lines = topoLines(370, 520, 18);
  const bike = done.at(-1)!;
  return (
    <svg viewBox="0 0 370 520" className="size-full" aria-hidden>
      <rect width="370" height="520" fill={c.spruce} />
      <g fill="none" stroke="#fff" strokeOpacity=".13">
        {lines.map((l, i) => (
          <path key={i} d={l.d} />
        ))}
      </g>
      <path d={smooth(ahead)} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeDasharray="2 9" strokeLinecap="round" />
      <path d={smooth(done)} fill="none" stroke={c.orange} strokeWidth="6" strokeLinecap="round" />
      <circle cx={bike.x} cy={bike.y} r="26" fill={c.orange} fillOpacity=".25" className="rb-pulse" />
      <circle cx={bike.x} cy={bike.y} r="15" fill={c.orange} stroke="#fff" strokeWidth="3" />
      <circle cx={ahead.at(-1)!.x} cy={ahead.at(-1)!.y} r="8" fill="#fff" />
    </svg>
  );
}
