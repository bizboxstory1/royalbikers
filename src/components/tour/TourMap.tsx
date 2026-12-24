"use client";

import { getImageProps } from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, Map as MLMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// the map draws tiles in a background worker, served from /public (copied there on npm install)
maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
import { Box, Download, Maximize2, Route as RouteIcon } from "lucide-react";
import { brandStyle, DEM_URL, MAP_COLORS } from "@/lib/map/style";
import { bounds, daySegments, toGPX, type Pt, type Stop } from "@/lib/map/route";

type Props = {
  line: Pt[];
  stops: Stop[];
  activeDay: number | null;
  hoverIndex: number | null;
  name: string;
  slug: string;
};

const fc = (features: GeoJSON.Feature[] = []): GeoJSON.FeatureCollection => ({ type: "FeatureCollection", features });
const lineFeature = (pts: Pt[]): GeoJSON.Feature[] => (pts.length > 1 ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: pts.map((p) => [p[0], p[1]]) } }] : []);

/* mountains in 3D: terrain plus a tilted camera */
function applyTerrain(m: MLMap, on: boolean, instant: boolean) {
  if (on) {
    if (!m.getSource("terrain")) m.addSource("terrain", { type: "raster-dem", tiles: [DEM_URL], encoding: "terrarium", tileSize: 256, maxzoom: 13 });
    m.setTerrain({ source: "terrain", exaggeration: 1.5 });
    m.easeTo({ pitch: 55, bearing: -12, duration: instant ? 0 : 1600 });
  } else {
    m.setTerrain(null);
    m.easeTo({ pitch: 0, bearing: 0, duration: instant ? 0 : 800 });
  }
}

export default function TourMap({ line, stops, activeDay, hoverIndex, name, slug }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const bike = useRef<maplibregl.Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [is3d, setIs3d] = useState(false);
  const is3dRef = useRef(false);
  const segs = useMemo(() => daySegments(line, stops), [line, stops]);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* where the camera should look for a day */
  const focusFor = (day: number | null) => {
    if (day == null) return { b: bounds(line) };
    const seg = segs.get(day);
    if (seg && seg[1] > seg[0]) return { b: bounds(line.slice(seg[0], seg[1] + 1)) };
    // rest day: look at where the group is sleeping
    const here = [...stops].reverse().find((s) => s.day <= day) ?? stops[0];
    return here ? { c: [here.lng, here.lat] as [number, number] } : { b: bounds(line) };
  };

  /* create the map once */
  useEffect(() => {
    let mm: MLMap | null = null;
    let cancelled = false;
    brandStyle().then((style) => {
      if (cancelled || !box.current) return;
      mm = new maplibregl.Map({
        container: box.current,
        style,
        bounds: bounds(line) ?? undefined,
        fitBoundsOptions: { padding: 50 },
        cooperativeGestures: true,
        attributionControl: { compact: true },
        maxPitch: 70,
      });
      const m = mm;
      m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
      m.on("load", () => {
        // keep the map credits folded into the small "i" button so they do not cover the legend
        box.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
        m.addSource("all", { type: "geojson", data: fc(lineFeature(line)) });
        m.addSource("done", { type: "geojson", data: fc() });
        m.addSource("day", { type: "geojson", data: fc() });
        m.addSource("hover", { type: "geojson", data: fc() });
        m.addLayer({ id: "all", type: "line", source: "all", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": MAP_COLORS.routeCasing, "line-opacity": 0.7, "line-width": 3, "line-dasharray": [1.2, 1.4] } });
        m.addLayer({ id: "done", type: "line", source: "done", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": MAP_COLORS.route, "line-width": 3.5, "line-opacity": 0.75 } });
        m.addLayer({ id: "day-casing", type: "line", source: "day", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#ffffff", "line-width": 10 } });
        m.addLayer({ id: "day", type: "line", source: "day", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": MAP_COLORS.today, "line-width": 5.5 } });
        m.addLayer({ id: "hover", type: "circle", source: "hover", paint: { "circle-radius": 7, "circle-color": MAP_COLORS.route, "circle-stroke-color": "#fff", "circle-stroke-width": 2.5 } });

        // places: one marker per name, passes and lakes labelled with their height
        const seen = new Set<string>();
        for (const s of stops) {
          if (seen.has(s.name)) continue;
          seen.add(s.name);
          const el = document.createElement("div");
          const big = s.kind === "pass" || s.kind === "lake";
          el.className = "pointer-events-none flex items-center gap-1.5";
          el.innerHTML =
            (s.kind === "pass"
              ? `<span class="block size-3 rotate-45 bg-[#7B1E2A] ring-2 ring-white"></span>`
              : s.kind === "lake"
                ? `<span class="block size-3 rounded-full bg-[#3E7C8C] ring-2 ring-white"></span>`
                : `<span class="block size-2.5 rounded-full bg-[#1C2226] ring-2 ring-white"></span>`) +
            `<span class="${big ? "" : "max-sm:hidden "}whitespace-nowrap rounded bg-white/90 px-1 py-px text-[9px] font-semibold leading-tight text-[#1C2226] shadow-sm sm:rounded-md sm:px-1.5 sm:py-0.5 sm:text-[11px]">${s.name}${big && s.altitudeFt ? `<span class="hidden text-[10px] font-normal text-[#1C2226]/60 sm:block">${s.altitudeFt.toLocaleString("en-GB")} ft</span>` : ""}</span>`;
          new maplibregl.Marker({ element: el, anchor: "left", offset: [-6, 0] }).setLngLat([s.lng, s.lat]).addTo(m);
        }

        const b = document.createElement("div");
        b.className = "grid size-7 place-items-center rounded-full bg-[#EF7F1A] shadow-lg ring-[3px] ring-white sm:size-9";
        b.innerHTML = `<img src="${getImageProps({ src: "/brand/moto-icon.png", alt: "", width: 54, height: 36 }).props.src}" alt="" class="size-5 object-contain brightness-0 invert sm:size-6" />`;
        bike.current = new maplibregl.Marker({ element: b }).setLngLat([line[0][0], line[0][1]]).addTo(m);

        map.current = m;
        // big screens open in 3D; phones stay flat (lighter, and easier to read on a small map)
        if (window.innerWidth >= 1024) {
          applyTerrain(m, true, true);
          is3dRef.current = true;
          setIs3d(true);
        }
        setReady(true);
      });
    });
    return () => {
      cancelled = true;
      mm?.remove();
      map.current = null;
    };
  }, [line, stops]);

  /* follow the day in view */
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    const seg = activeDay != null ? segs.get(activeDay) : null;
    const lastDone = activeDay == null ? -1 : Math.max(-1, ...[...segs.entries()].filter(([d]) => d <= activeDay).map(([, s]) => s[1]));
    (m.getSource("done") as GeoJSONSource).setData(fc(lineFeature(lastDone > 0 ? line.slice(0, lastDone + 1) : [])));
    (m.getSource("day") as GeoJSONSource).setData(fc(seg ? lineFeature(line.slice(seg[0], seg[1] + 1)) : []));
    const at = activeDay == null ? 0 : seg ? seg[1] : Math.max(0, lastDone);
    bike.current?.setLngLat([line[at][0], line[at][1]]);

    const f = focusFor(activeDay);
    const pad = window.innerWidth < 1024 ? 40 : 70;
    if (f.b) m.fitBounds(f.b, { padding: pad, maxZoom: 10, duration: reduce ? 0 : 1400, pitch: is3dRef.current ? 50 : 0, bearing: is3dRef.current ? -12 : 0 });
    else if (f.c) m.easeTo({ center: f.c, zoom: 10, duration: reduce ? 0 : 1400, pitch: is3dRef.current ? 50 : 0, bearing: is3dRef.current ? -12 : 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, activeDay, segs, line]);

  /* hover from the altitude chart */
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    const p = hoverIndex != null ? line[hoverIndex] : null;
    (m.getSource("hover") as GeoJSONSource).setData(fc(p ? [{ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [p[0], p[1]] } }] : []));
  }, [ready, hoverIndex, line]);

  const toggle3d = () => {
    const m = map.current;
    if (m) set3d(m, !is3dRef.current, reduce);
  };

  function set3d(m: MLMap, on: boolean, instant: boolean) {
    applyTerrain(m, on, instant);
    is3dRef.current = on;
    setIs3d(on);
  }

  const download = () => {
    const blob = new Blob([toGPX(name, line, stops)], { type: "application/gpx+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${slug}.gpx`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const btn = "flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-2 text-xs font-bold text-[#1C2226] shadow-md backdrop-blur transition hover:bg-white sm:text-sm";

  return (
    <div className="relative size-full overflow-hidden rounded-[1.25rem] bg-[#E4E7E5]">
      {/* inline position: the map library's own CSS would override a class here */}
      <div ref={box} style={{ position: "absolute", inset: 0 }} />
      {/* what the three line styles mean */}
      {activeDay != null && (
        <ul style={{ position: "absolute", top: "auto", bottom: 10, left: 12 }} className="pointer-events-none z-10 max-w-[calc(100%-4rem)] flex flex-wrap gap-x-3 gap-y-1 rounded-xl bg-white/90 px-3 py-2 text-xs font-semibold text-[#1C2226] shadow-sm backdrop-blur">
          <li className="flex items-center gap-1.5"><span className="h-1 w-5 rounded-full" style={{ background: MAP_COLORS.route }} />Ridden</li>
          <li className="flex items-center gap-1.5"><span className="h-1.5 w-5 rounded-full" style={{ background: MAP_COLORS.today }} />Day {activeDay}</li>
          <li className="flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed" style={{ borderColor: MAP_COLORS.routeCasing }} />Still to ride</li>
        </ul>
      )}
      <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={() => map.current?.fitBounds(bounds(line)!, { padding: 50, duration: reduce ? 0 : 1000, pitch: is3d ? 55 : 0 })}>
          <RouteIcon className="size-4" /> Whole route
        </button>
        <button type="button" className={`${btn} ${is3d ? "!bg-[#1C2226] !text-white" : ""}`} aria-pressed={is3d} onClick={toggle3d}>
          <Box className="size-4" /> 3D
        </button>
        <button type="button" className={`${btn} hidden sm:flex`} onClick={download}>
          <Download className="size-4" /> GPX
        </button>
        <button type="button" className={btn} onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.parentElement?.requestFullscreen())} aria-label="Full screen">
          <Maximize2 className="size-4" />
        </button>
      </div>
    </div>
  );
}
