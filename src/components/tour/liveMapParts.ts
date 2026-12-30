"use client";

import { getImageProps } from "next/image";
import * as maplibregl from "maplibre-gl";
import type { Map as MLMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Pt, Stop } from "@/lib/map/route";
import { MAP_COLORS } from "@/lib/map/style";

/* The look of the live map, shared by the families' page and the phone on the home page. */

maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
export { maplibregl };

export const line = (pts: Pt[]): GeoJSON.FeatureCollection => ({ type: "FeatureCollection", features: pts.length > 1 ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: pts.map((p) => [p[0], p[1]]) } }] : [] });
const round = { "line-cap": "round", "line-join": "round" } as const;

/** The plan, empty lines for what has been ridden ("earlier" and "today"), and the names of the stops. */
export function drawRoute(m: MLMap, route: Pt[], stops: Stop[]) {
  for (const id of ["earlier", "today"]) m.addSource(id, { type: "geojson", data: line([]) });
  m.addSource("plan", { type: "geojson", data: line(route) });
  m.addLayer({ id: "plan", type: "line", source: "plan", layout: round, paint: { "line-color": MAP_COLORS.routeCasing, "line-opacity": 0.7, "line-width": 3, "line-dasharray": [1.2, 1.4] } });
  m.addLayer({ id: "earlier", type: "line", source: "earlier", layout: round, paint: { "line-color": MAP_COLORS.route, "line-width": 4 } });
  m.addLayer({ id: "today-casing", type: "line", source: "today", layout: round, paint: { "line-color": "#fff", "line-width": 9 } });
  m.addLayer({ id: "today", type: "line", source: "today", layout: round, paint: { "line-color": MAP_COLORS.today, "line-width": 5 } });
  const seen = new Set<string>();
  for (const s of stops) {
    if (seen.has(s.name)) continue;
    seen.add(s.name);
    const el = document.createElement("div");
    el.className = "pointer-events-none flex items-center gap-1.5";
    el.translate = false;
    const dot = document.createElement("span");
    dot.className = `block size-2.5 ring-2 ring-white ${s.kind === "pass" ? "rotate-45 bg-[#7B1E2A]" : s.kind === "lake" ? "rounded-full bg-[#3E7C8C]" : "rounded-full bg-[#1C2226]"}`;
    const name = document.createElement("span");
    name.className = "whitespace-nowrap rounded bg-white/90 px-1 py-px text-[10px] font-semibold leading-tight text-[#1C2226] shadow-sm sm:px-1.5 sm:py-0.5 sm:text-[11px]";
    name.textContent = s.name;
    el.append(dot, name);
    new maplibregl.Marker({ element: el, anchor: "left", offset: [-6, 0] }).setLngLat([s.lng, s.lat]).addTo(m);
  }
}

export function bikeMarker() {
  const el = document.createElement("div");
  el.className = "z-10 grid size-10 place-items-center rounded-full bg-[#EF7F1A] shadow-lg ring-4 ring-white";
  const img = document.createElement("img");
  img.src = getImageProps({ src: "/brand/moto-icon.png", alt: "", width: 54, height: 36 }).props.src;
  img.alt = "";
  img.className = "size-7 object-contain brightness-0 invert";
  el.append(img);
  return new maplibregl.Marker({ element: el });
}
