"use client";

import { useEffect, useRef, useState } from "react";
import type { GeoJSONSource, Map as MLMap } from "maplibre-gl";
import { Bike, Route as RouteIcon } from "lucide-react";
import { bikeMarker, drawRoute, line, maplibregl } from "@/components/tour/liveMapParts";
import { brandStyle } from "@/lib/map/style";
import { bounds, type Pt, type Stop } from "@/lib/map/route";
import type { LiveView } from "@/lib/tracking/types";

/** The planned route, what has been ridden, and the bike. */
export default function LiveMap({ route, stops, live }: { route: Pt[]; stops: Stop[]; live: LiveView }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const bike = useRef<maplibregl.Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const placed = useRef(false);

  useEffect(() => {
    let mm: MLMap | null = null;
    let stop = false;
    brandStyle()
      .then((style) => {
        if (stop || !box.current) return;
        const m = (mm = new maplibregl.Map({ container: box.current, style, bounds: bounds(route) ?? [[74, 8], [92, 35]], fitBoundsOptions: { padding: 40 }, cooperativeGestures: true, attributionControl: { compact: true } }));
        m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
        m.once("load", () => box.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show"));
        // not "load": that waits for every map tile, which takes long on a slow connection
        m.once("style.load", () => {
          box.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
          drawRoute(m, route, stops);
          map.current = m;
          setReady(true);
        });
      })
      .catch(() => setFailed(true));
    return () => {
      stop = true;
      mm?.remove();
      map.current = null;
      bike.current = null;
      placed.current = false;
      setReady(false);
    };
  }, [route, stops]);

  const toBike = (m: MLMap, instant = false) => {
    if (live.last) m.easeTo({ center: [live.last.lng, live.last.lat], zoom: Math.max(m.getZoom(), 9.5), duration: instant ? 0 : 900 });
  };

  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    (m.getSource("earlier") as GeoJSONSource).setData(line(live.earlier));
    (m.getSource("today") as GeoJSONSource).setData(line(live.today));
    if (!live.last) {
      bike.current?.remove();
      bike.current = null;
      return;
    }
    const at: [number, number] = [live.last.lng, live.last.lat];
    if (!bike.current) bike.current = bikeMarker().setLngLat(at).addTo(m);
    else bike.current.setLngLat(at);
    if (!placed.current) toBike(m, true);
    // keep the bike in sight, but leave the map alone while somebody looks at another part
    else if (m.getBounds().contains(at) && m.getZoom() > 8.5) m.easeTo({ center: at, duration: 900 });
    placed.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, live]);

  const btn = "flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-[#1C2226] shadow-md hover:bg-[#1C2226] hover:text-white";
  return (
    <div className="relative size-full overflow-hidden rounded-[1.75rem] bg-[#D6DDD5]">
      <div ref={box} style={{ position: "absolute", inset: 0 }} />
      {failed && <p className="absolute inset-0 grid place-items-center p-6 text-center">The map did not load. Check your connection and open this page again.</p>}
      <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-2">
        {live.last && (
          <button type="button" className={btn} onClick={() => map.current && toBike(map.current)}>
            <Bike className="size-4" /> <span>Find the bike</span>
          </button>
        )}
        {route.length > 1 && (
          <button type="button" className={btn} onClick={() => map.current?.fitBounds(bounds(route)!, { padding: 40, duration: 900 })}>
            <RouteIcon className="size-4" /> <span>Whole route</span>
          </button>
        )}
      </div>
    </div>
  );
}
