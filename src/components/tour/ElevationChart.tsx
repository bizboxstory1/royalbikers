"use client";

import { useMemo, useRef } from "react";
import { cumulative, mToFt, type Pt, type Stop, stopIndexes } from "@/lib/map/route";

type Props = {
  line: Pt[];
  stops?: Stop[];
  /** [start, end] point indexes to highlight, e.g. the day in view */
  highlight?: [number, number] | null;
  hoverIndex?: number | null;
  onHover?: (i: number | null) => void;
  height?: number;
  tone?: "light" | "dark";
};

const W = 1000;

export default function ElevationChart({ line, stops = [], highlight, hoverIndex, onHover, height = 180, tone = "light" }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const data = useMemo(() => {
    const dist = cumulative(line);
    const total = dist[dist.length - 1] || 1;
    const eles = line.map((p) => (typeof p[2] === "number" ? mToFt(p[2]) : null));
    const known = eles.filter((e): e is number => e != null);
    if (known.length < 2) return null;
    const min = Math.floor((Math.min(...known) - 500) / 1000) * 1000;
    const max = Math.ceil((Math.max(...known) + 300) / 1000) * 1000;
    const H = height;
    const pad = { t: 18, b: 26 };
    const x = (d: number) => (d / total) * W;
    const y = (ft: number) => pad.t + (1 - (ft - min) / (max - min)) * (H - pad.t - pad.b);
    let last = known[0];
    const pts = eles.map((e, i) => {
      if (e != null) last = e;
      return [x(dist[i]), y(last)] as const;
    });
    const path = (from = 0, to = pts.length - 1) => {
      const seg = pts.slice(from, to + 1);
      if (seg.length < 2) return "";
      return `M${seg[0][0]},${H - pad.b} ` + seg.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + ` L${seg[seg.length - 1][0]},${H - pad.b} Z`;
    };
    const ticks = [];
    for (let v = min; v <= max; v += max - min > 8000 ? 4000 : 2000) ticks.push(v);
    const idx = stops.length ? stopIndexes(line, stops) : [];
    const passes = stops
      .map((s, i) => ({ s, i: idx[i] }))
      .filter((p) => p.s.kind === "pass")
      .map((p) => ({ name: p.s.name, x: pts[p.i][0], y: pts[p.i][1], ft: eles[p.i] ?? (p.s.altitudeFt || 0) }));
    return { pts, path, ticks, y, total, H, pad, passes, peak: Math.max(...known) };
  }, [line, stops, height]);

  if (!data) return null;
  const ink = tone === "dark" ? "#E4E7E5" : "#1C2226";
  const hov = hoverIndex != null ? data.pts[hoverIndex] : null;

  const pick = (clientX: number) => {
    const r = svg.current!.getBoundingClientRect();
    const fx = ((clientX - r.left) / r.width) * W;
    let best = 0;
    for (let i = 0; i < data.pts.length; i++) if (Math.abs(data.pts[i][0] - fx) < Math.abs(data.pts[best][0] - fx)) best = i;
    return best;
  };

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const label = "text-[11px] tabular-nums";

  return (
    <div className="relative" style={{ height: data.H, color: ink }}>
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${data.H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 block size-full touch-none select-none"
        onPointerMove={(e) => onHover?.(pick(e.clientX))}
        onPointerLeave={() => onHover?.(null)}
        role="img"
        aria-label={`Altitude along the route, highest point ${data.peak.toLocaleString("en-GB")} ft over ${Math.round(data.total)} km`}
      >
        {data.ticks.map((t) => (
          <line key={t} x1={0} x2={W} y1={data.y(t)} y2={data.y(t)} stroke={ink} strokeOpacity={0.08} vectorEffect="non-scaling-stroke" />
        ))}
        <path d={data.path()} fill={ink} fillOpacity={0.1} />
        {highlight && <path d={data.path(highlight[0], highlight[1])} fill="#EF7F1A" fillOpacity={0.55} />}
        {hov && <line x1={hov[0]} x2={hov[0]} y1={data.pad.t} y2={data.H - data.pad.b} stroke="#EF7F1A" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />}
      </svg>
      {data.ticks.map((t) => (
        <span key={t} className={`pointer-events-none absolute left-1 -translate-y-full pb-0.5 opacity-50 ${label}`} style={{ top: pct(data.y(t), data.H) }}>
          {t.toLocaleString("en-GB")} ft
        </span>
      ))}
      {data.passes.map((p) => (
        <span key={p.name + p.x} className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7B1E2A] ring-2 ring-white" style={{ left: pct(p.x, W), top: pct(p.y, data.H) }} title={p.name} />
      ))}
      {hov && <span className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#EF7F1A]" style={{ left: pct(hov[0], W), top: pct(hov[1], data.H) }} />}
      <span className={`pointer-events-none absolute bottom-1 left-0 opacity-50 ${label}`}>0 km</span>
      <span className={`pointer-events-none absolute bottom-1 right-0 opacity-50 ${label}`}>{Math.round(data.total).toLocaleString("en-GB")} km</span>
    </div>
  );
}
