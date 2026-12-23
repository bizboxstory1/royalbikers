"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, Map as MLMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// the map draws tiles in a background worker, served from /public (copied there on npm install)
maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
import { ArrowDown, ArrowUp, FileUp, Loader2, MapPin, MousePointerClick, Route as RouteIcon, Search, Sparkles, Trash2, TriangleAlert, X } from "lucide-react";
import ElevationChart from "@/components/tour/ElevationChart";
import { brandStyle, MAP_COLORS } from "@/lib/map/style";
import { bounds, mToFt, stats, stopIndexes, type Pt } from "@/lib/map/route";
import type { RouteStop, TourDay, TourInput } from "@/lib/tours/schema";
import { buildRoadRoute, prepareTrack } from "../actions";
import { inputCls } from "./fields";

type Route = TourInput["route"];
type Place = { name: string; detail: string; lat: number; lng: number };

const KINDS = [
  { value: "stop", label: "Night stop" },
  { value: "pass", label: "Pass" },
  { value: "lake", label: "Lake" },
  { value: "sight", label: "Sight" },
] as const;

async function searchPlaces(q: string, near?: { lat: number; lng: number }): Promise<Place[]> {
  const bias = near ? `&lat=${near.lat}&lon=${near.lng}` : "&lat=31&lon=78";
  const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lang=en${bias}`);
  const json = await res.json();
  return (json.features ?? []).map((f: { properties: Record<string, string>; geometry: { coordinates: [number, number] } }) => ({
    name: f.properties.name,
    detail: [f.properties.county ?? f.properties.city, f.properties.state, f.properties.country].filter(Boolean).join(", "),
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
  }));
}

async function placeName(lat: number, lng: number) {
  try {
    const res = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&lang=en`);
    const p = (await res.json()).features?.[0]?.properties;
    return p?.name ?? p?.city ?? p?.county ?? "New stop";
  } catch {
    return "New stop";
  }
}

const guessKind = (name: string): RouteStop["kind"] => (/\bla\b|pass|top$/i.test(name) ? "pass" : /lake|tso\b|\btal\b/i.test(name) ? "lake" : "stop");

function parseGpx(text: string) {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const pts = [...doc.querySelectorAll("trkpt, rtept")].map((n) => {
    const ele = n.querySelector("ele")?.textContent;
    const p = [Number(n.getAttribute("lon")), Number(n.getAttribute("lat"))];
    return ele ? [...p, Number(ele)] : p;
  });
  const wpts = [...doc.querySelectorAll("wpt")].map((n) => ({ name: n.querySelector("name")?.textContent?.trim() || "Waypoint", lat: Number(n.getAttribute("lat")), lng: Number(n.getAttribute("lon")) }));
  return { pts, wpts };
}

export default function RouteBuilder({
  route,
  onChange,
  itinerary,
  onUseStats,
}: {
  route: Route;
  onChange: (r: Route) => void;
  itinerary: TourDay[];
  onUseStats: (s: { distanceKm: number; maxAltitudeFt: number | null }) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState<string>("");
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [stale, setStale] = useState(false);
  const [clickAdd, setClickAdd] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const latest = useRef(route);
  useEffect(() => {
    latest.current = route;
  }, [route]);

  const stops = route.stops;
  const line = route.line as Pt[];
  const s = line.length > 1 ? stats(line) : null;

  const setStops = useCallback(
    (next: RouteStop[], markStale = true) => {
      onChange({ ...latest.current, stops: next });
      if (markStale && latest.current.line.length) setStale(true);
    },
    [onChange],
  );

  const fit = useCallback((pts: number[][]) => {
    const b = bounds(pts);
    if (b && map.current) map.current.fitBounds(b, { padding: 60, duration: 800, maxZoom: 11 });
  }, []);

  /* map */
  useEffect(() => {
    let m: MLMap | null = null;
    let cancelled = false;
    brandStyle().then((style) => {
      if (cancelled || !box.current) return;
      const mm = new maplibregl.Map({ container: box.current, style, center: [77.6, 34.1], zoom: 6, attributionControl: { compact: true }, cooperativeGestures: window.matchMedia("(pointer: coarse)").matches });
      m = mm;
      mm.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      mm.on("load", () => {
        const m = mm;
        m.addSource("route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        m.addLayer({ id: "route-casing", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": MAP_COLORS.routeCasing, "line-width": 7 } });
        m.addLayer({ id: "route-line", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": MAP_COLORS.route, "line-width": 4 } });
        m.addSource("hover", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        m.addLayer({ id: "hover", type: "circle", source: "hover", paint: { "circle-radius": 7, "circle-color": MAP_COLORS.route, "circle-stroke-color": "#fff", "circle-stroke-width": 2.5 } });
        map.current = mm;
        setReady(true);
        const r = latest.current;
        fit(r.line.length ? r.line : r.stops.map((x) => [x.lng, x.lat]));
      });
    });
    return () => {
      cancelled = true;
      m?.remove();
      map.current = null;
    };
  }, [fit]);

  /* line */
  useEffect(() => {
    if (!ready) return;
    (map.current!.getSource("route") as GeoJSONSource).setData({
      type: "FeatureCollection",
      features: line.length > 1 ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: line.map((p) => [p[0], p[1]]) } }] : [],
    });
  }, [ready, line]);

  /* hover dot from the chart */
  useEffect(() => {
    if (!ready) return;
    const p = hover != null ? line[hover] : null;
    (map.current!.getSource("hover") as GeoJSONSource).setData({
      type: "FeatureCollection",
      features: p ? [{ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [p[0], p[1]] } }] : [],
    });
  }, [ready, hover, line]);

  /* stop markers */
  useEffect(() => {
    if (!ready) return;
    markers.current.forEach((mk) => mk.remove());
    markers.current = stops.map((st, i) => {
      const el = document.createElement("div");
      const pass = st.kind === "pass";
      el.className = `grid size-7 cursor-grab place-items-center text-[11px] font-bold shadow-md ring-2 ring-white ${pass ? "rotate-45 rounded-md bg-[#7B1E2A] text-white" : st.kind === "lake" ? "rounded-full bg-[#3E7C8C] text-white" : "rounded-full bg-[#1C2226] text-white"}`;
      el.innerHTML = `<span class="${pass ? "-rotate-45" : ""}">${i + 1}</span>`;
      el.title = `${st.name} (day ${st.day})`;
      const mk = new maplibregl.Marker({ element: el, draggable: true }).setLngLat([st.lng, st.lat]).addTo(map.current!);
      mk.on("dragend", () => {
        const { lng, lat } = mk.getLngLat();
        setStops(latest.current.stops.map((x, k) => (k === i ? { ...x, lng: Number(lng.toFixed(5)), lat: Number(lat.toFixed(5)) } : x)));
      });
      return mk;
    });
  }, [ready, stops, setStops]);

  /* click on the map to add a stop */
  useEffect(() => {
    if (!ready || !clickAdd) return;
    const m = map.current!;
    m.getCanvas().style.cursor = "crosshair";
    const onClick = async (e: maplibregl.MapMouseEvent) => {
      const { lat, lng } = e.lngLat;
      const name = await placeName(lat, lng);
      const cur = latest.current.stops;
      setStops([...cur, { name, lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)), day: cur.at(-1)?.day ?? 1, kind: guessKind(name), altitudeFt: null }]);
    };
    m.on("click", onClick);
    return () => {
      m.off("click", onClick);
      m.getCanvas().style.cursor = "";
    };
  }, [ready, clickAdd, setStops]);

  /* actions */
  async function fillFromItinerary() {
    const wanted: { name: string; day: number; kind: RouteStop["kind"] }[] = [];
    itinerary.forEach((d, i) => {
      const day = i + 1;
      if (i === 0 && d.from) wanted.push({ name: d.from, day, kind: "stop" });
      if (d.highPoint) d.highPoint.split(/,|&| and /).map((x) => x.trim()).filter(Boolean).forEach((hp) => wanted.push({ name: hp, day, kind: guessKind(hp) === "stop" ? "pass" : guessKind(hp) }));
      if (d.to && !d.restDay) wanted.push({ name: d.to, day, kind: guessKind(d.to) });
    });
    const deduped = wanted.filter((w, i) => i === 0 || w.name.toLowerCase() !== wanted[i - 1].name.toLowerCase());
    if (!deduped.length) return setMsg({ tone: "err", text: "Add “from” and “to” places in the itinerary first." });
    if (stops.length && !window.confirm(`Replace the ${stops.length} stops on the map with ${deduped.length} stops from the itinerary?`)) return;
    setMsg(null);
    const found: RouteStop[] = [];
    const missed: string[] = [];
    for (let i = 0; i < deduped.length; i++) {
      setBusy(`Finding ${deduped[i].name} (${i + 1} of ${deduped.length})`);
      const prev = found.at(-1);
      const [hit] = await searchPlaces(deduped[i].name, prev).catch(() => []);
      if (hit) found.push({ ...deduped[i], lat: hit.lat, lng: hit.lng, altitudeFt: null });
      else missed.push(deduped[i].name);
    }
    setBusy("");
    onChange({ stops: found, line: [], source: "none" });
    setStale(false);
    fit(found.map((x) => [x.lng, x.lat]));
    setMsg(missed.length ? { tone: "err", text: `Couldn't find ${missed.join(", ")}. Add them with search or by clicking the map.` } : { tone: "ok", text: `Placed ${found.length} stops. Check them, then press “Follow the roads”.` });
  }

  async function followRoads() {
    setBusy("Following the roads and reading the altitude…");
    setMsg(null);
    const res = await buildRoadRoute(stops);
    setBusy("");
    if (!res.ok) return setMsg({ tone: "err", text: res.error });
    applyLine(res.line, "auto");
  }

  function applyLine(newLine: number[][], source: Route["source"], newStops = latest.current.stops) {
    const idx = newStops.length ? stopIndexes(newLine as Pt[], newStops) : [];
    const withAlt = newStops.map((st, i) => (st.altitudeFt == null && newLine[idx[i]]?.[2] != null ? { ...st, altitudeFt: mToFt(newLine[idx[i]][2]) } : st));
    onChange({ stops: withAlt, line: newLine, source });
    setStale(false);
    fit(newLine);
    const st = stats(newLine as Pt[]);
    setMsg({ tone: "ok", text: `Route ready: ${st.distanceKm.toLocaleString("en-GB")} km${st.maxAltM ? `, highest point ${mToFt(st.maxAltM).toLocaleString("en-GB")} ft` : ""}.` });
  }

  async function onGpx(file: File) {
    setBusy("Reading the GPX file…");
    setMsg(null);
    const { pts, wpts } = parseGpx(await file.text());
    if (pts.length < 2) {
      setBusy("");
      return setMsg({ tone: "err", text: "This file has no track. Export it as GPX with a track or route." });
    }
    const res = await prepareTrack(pts);
    setBusy("");
    if (!res.ok) return setMsg({ tone: "err", text: res.error });
    const newStops = stops.length ? stops : wpts.map((w, i) => ({ name: w.name.replace(/^day\s*\d+\s*[:-]\s*/i, ""), lat: w.lat, lng: w.lng, day: Number(w.name.match(/day\s*(\d+)/i)?.[1]) || i + 1, kind: guessKind(w.name), altitudeFt: null }));
    applyLine(res.line, "gpx", newStops);
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        {/* stops */}
        <div className="flex flex-col gap-4">
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            <button type="button" disabled={!!busy} onClick={fillFromItinerary} className="flex items-center gap-2 rounded-xl bg-[#1C2226] px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60">
              <Sparkles className="size-4 shrink-0 text-[#F4B223]" /> Place stops from the itinerary
            </button>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#1C2226]/15 bg-white px-4 py-3 text-sm font-semibold transition hover:border-[#1C2226]/40">
              <FileUp className="size-4 shrink-0" /> Upload a GPX file
              <input type="file" accept=".gpx,application/gpx+xml" hidden onChange={(e) => (e.target.files?.[0] && onGpx(e.target.files[0]), (e.target.value = ""))} />
            </label>
          </div>

          <PlaceSearch near={stops.at(-1)} onPick={(p) => setStops([...stops, { name: p.name, lat: p.lat, lng: p.lng, day: stops.at(-1)?.day ?? 1, kind: guessKind(p.name), altitudeFt: null }])} />

          <ol className="grid max-h-[24rem] gap-1.5 sm:max-h-[26rem] overflow-y-auto pr-1">
            {stops.map((st, i) => (
              <li key={i} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-[#1C2226]/10 bg-white p-2">
                <span className="text-center text-sm font-bold tabular-nums text-[#1C2226]/50">{i + 1}</span>
                <div className="grid grid-cols-1 gap-1.5">
                  <input value={st.name} onChange={(e) => setStops(stops.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)), false)} className="w-full rounded-lg px-2 py-1 font-semibold outline-none hover:bg-[#1C2226]/5 focus:bg-[#EF7F1A]/5" aria-label="Stop name" />
                  <div className="flex flex-wrap items-center gap-1.5 px-1 text-sm">
                    <label className="flex items-center gap-1 text-[#1C2226]/60">
                      Day
                      <input type="number" min={1} value={st.day} onChange={(e) => setStops(stops.map((x, k) => (k === i ? { ...x, day: Math.max(1, Number(e.target.value) || 1) } : x)), false)} className="w-12 rounded-md border border-[#1C2226]/15 px-1.5 py-0.5 text-[#1C2226]" />
                    </label>
                    <select value={st.kind} onChange={(e) => setStops(stops.map((x, k) => (k === i ? { ...x, kind: e.target.value as RouteStop["kind"] } : x)), false)} className="rounded-md border border-[#1C2226]/15 px-1 py-0.5" aria-label="Type">
                      {KINDS.map((k) => (
                        <option key={k.value} value={k.value}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1 text-[#1C2226]/60">
                      <input type="number" min={0} value={st.altitudeFt ?? ""} placeholder="auto" onChange={(e) => setStops(stops.map((x, k) => (k === i ? { ...x, altitudeFt: e.target.value === "" ? null : Number(e.target.value) } : x)), false)} className="w-20 rounded-md border border-[#1C2226]/15 px-1.5 py-0.5 text-[#1C2226]" aria-label="Altitude in feet" />
                      ft
                    </label>
                  </div>
                </div>
                <div className="flex flex-col">
                  <button type="button" onClick={() => i > 0 && setStops(stops.map((x, k) => (k === i - 1 ? stops[i] : k === i ? stops[i - 1] : x)))} className="rounded-md p-2 sm:p-1 hover:bg-[#1C2226]/5" aria-label="Move up">
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => i < stops.length - 1 && setStops(stops.map((x, k) => (k === i + 1 ? stops[i] : k === i ? stops[i + 1] : x)))} className="rounded-md p-2 sm:p-1 hover:bg-[#1C2226]/5" aria-label="Move down">
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => setStops(stops.filter((_, k) => k !== i))} className="rounded-md p-2 sm:p-1 text-[#B42318] hover:bg-[#B42318]/10" aria-label="Remove stop">
                    <X className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
          {!stops.length && <p className="rounded-xl bg-[#1C2226]/[0.03] p-4 text-sm text-[#1C2226]/60">No stops yet. Place them from the itinerary, search for a place, upload a GPX file, or click the map.</p>}
        </div>

        {/* map */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={!!busy || stops.length < 2} onClick={followRoads} className="flex items-center gap-2 rounded-xl bg-[#EF7F1A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#d96f10] disabled:opacity-50">
              <RouteIcon className="size-4" /> Follow the roads
            </button>
            <button type="button" aria-pressed={clickAdd} onClick={() => setClickAdd((v) => !v)} className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${clickAdd ? "border-[#1C2226] bg-[#1C2226] text-white" : "border-[#1C2226]/15 bg-white hover:border-[#1C2226]/40"}`}>
              <MousePointerClick className="size-4" /> {clickAdd ? "Click the map to add stops" : "Add stops by clicking"}
            </button>
            {(stops.length > 0 || line.length > 0) && (
              <button
                type="button"
                onClick={() => window.confirm("Remove all stops and the route line?") && (onChange({ stops: [], line: [], source: "none" }), setStale(false), setMsg(null))}
                className="ml-auto flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#B42318] hover:bg-[#B42318]/10"
              >
                <Trash2 className="size-4" /> Clear
              </button>
            )}
          </div>

          {(busy || msg || stale) && (
            <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${busy ? "bg-[#1C2226]/5" : stale || msg?.tone === "err" ? "bg-[#F4B223]/20" : "bg-[#1E3B34]/10 text-[#1E3B34]"}`} role="status">
              {busy ? <Loader2 className="size-4 shrink-0 animate-spin" /> : stale || msg?.tone === "err" ? <TriangleAlert className="size-4 shrink-0" /> : <MapPin className="size-4 shrink-0" />}
              {busy || (stale ? "Stops changed. Press “Follow the roads” to redraw the route." : msg?.text)}
            </div>
          )}

          <div className="relative h-80 overflow-hidden rounded-2xl border border-[#1C2226]/10 bg-[#E4E7E5] sm:h-[28rem] xl:h-[32rem]">
            {/* inline position: the map library's own CSS would override a class here */}
            <div ref={box} style={{ position: "absolute", inset: 0 }} />
            {!ready && (
              <div className="absolute inset-0 grid place-items-center text-sm text-[#1C2226]/50">
                <Loader2 className="size-5 animate-spin" />
              </div>
            )}
          </div>
          <p className="text-sm text-[#1C2226]/55">Drag a numbered marker to move a stop. Passes show as diamonds, lakes in blue.</p>
        </div>
      </div>

      {s && (
        <div className="rounded-2xl border border-[#1C2226]/10 bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-2">
            <p>
              <span className="text-2xl font-bold tabular-nums">{s.distanceKm.toLocaleString("en-GB")}</span> <span className="text-[#1C2226]/60">km</span>
            </p>
            {s.maxAltM != null && (
              <p>
                <span className="text-2xl font-bold tabular-nums">{mToFt(s.maxAltM).toLocaleString("en-GB")}</span> <span className="text-[#1C2226]/60">ft highest point</span>
              </p>
            )}
            <p className="text-sm text-[#1C2226]/60">From {route.source === "gpx" ? "your GPX file" : "the road network"}</p>
            <button type="button" onClick={() => onUseStats({ distanceKm: s.distanceKm, maxAltitudeFt: s.maxAltM != null ? mToFt(s.maxAltM) : null })} className="ml-auto rounded-xl border border-[#1C2226]/15 px-3.5 py-2 text-sm font-semibold hover:border-[#1C2226]/40">
              Use these on the tour
            </button>
          </div>
          {s.hasElevation ? <ElevationChart line={line} stops={stops} hoverIndex={hover} onHover={setHover} height={160} /> : <p className="text-sm text-[#1C2226]/55">Altitude wasn&apos;t available for this route.</p>}
        </div>
      )}
    </div>
  );
}

function PlaceSearch({ near, onPick }: { near?: { lat: number; lng: number }; onPick: (p: Place) => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (q.trim().length < 3) return;
    const t = setTimeout(async () => {
      setLoading(true);
      setResults(await searchPlaces(q.trim(), near).catch(() => []));
      setLoading(false);
    }, 350);
    return () => clearTimeout(t);
  }, [q, near]);
  const shown = q.trim().length < 3 ? [] : results;
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-3 size-4 text-[#1C2226]/40" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a place to add, e.g. Khardung La" className={`${inputCls} pl-10`} aria-label="Search a place" />
      {loading && <Loader2 className="absolute right-3.5 top-3 size-4 animate-spin text-[#1C2226]/40" />}
      {shown.length > 0 && (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-[#1C2226]/10 bg-white shadow-xl">
          {shown.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => {
                  onPick(p);
                  setQ("");
                  setResults([]);
                }}
                className="w-full px-4 py-2.5 text-left hover:bg-[#EF7F1A]/8"
              >
                <span className="block font-semibold">{p.name}</span>
                <span className="block text-sm text-[#1C2226]/55">{p.detail}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
