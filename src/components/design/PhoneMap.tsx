"use client";

import { useEffect, useRef, useState } from "react";
import type { GeoJSONSource, Map as MLMap } from "maplibre-gl";
import { bikeMarker, drawRoute, line, maplibregl } from "@/components/tour/liveMapParts";
import { bounds, cumulative, km, type Pt } from "@/lib/map/route";
import { brandStyle } from "@/lib/map/style";
import type { SampleDay } from "@/lib/tracking/types";

const LAP = 50_000; // one day's ride, in milliseconds
const REST = 3_000; // the pause at the end of the day

/** The live map as families see it, with the bike riding one day of a real tour over and over. */
export default function PhoneMap({ day, onNear, onFail }: { day: SampleDay; onNear: (place: string) => void; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let m: MLMap | null = null;
    let stop = false;
    let frame = 0;
    let watch: IntersectionObserver | null = null;
    const path = day.today;
    const dist = cumulative(path);
    const length = dist[dist.length - 1];

    /** The road ridden after this share of the day; its last point is the bike. */
    const ridden = (share: number): Pt[] => {
      const target = share * length;
      let i = 1;
      while (i < path.length - 1 && dist[i] < target) i++;
      const f = Math.min(1, Math.max(0, (target - dist[i - 1]) / (dist[i] - dist[i - 1] || 1)));
      const [a, b] = [path[i - 1], path[i]];
      return [...path.slice(0, i), [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]];
    };

    brandStyle()
      .then((style) => {
        if (stop || !box.current) return;
        const map = (m = new maplibregl.Map({ container: box.current, style, interactive: false, attributionControl: false, bounds: bounds(path)!, fitBoundsOptions: { padding: { top: 140, bottom: 290, left: 45, right: 75 } } }));
        map.once("style.load", () => {
          drawRoute(map, day.route, day.stops);
          (map.getSource("earlier") as GeoJSONSource).setData(line(day.earlier));
          const today = map.getSource("today") as GeoJSONSource;
          const bike = bikeMarker();
          let place: string | null = null;
          const show = (share: number, withLine: boolean) => {
            const pts = ridden(share);
            const at = pts[pts.length - 1];
            bike.setLngLat([at[0], at[1]]);
            if (!withLine) return;
            today.setData(line(pts));
            const close = day.stops.map((s) => ({ name: s.name, d: km(at, [s.lng, s.lat]) })).sort((a, b) => a.d - b.d)[0];
            const next = close && close.d < 25 ? close.name : "";
            if (next !== place) onNear((place = next));
          };
          show(0.4, true);
          bike.addTo(map);
          setShown(true);
          if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

          let ridingFor = LAP * 0.4;
          let before = 0;
          let drawn = 0;
          const ride = (t: number) => {
            ridingFor = (ridingFor + (before ? Math.min(100, t - before) : 0)) % (LAP + REST);
            before = t;
            const due = t - drawn > 200;
            if (due) drawn = t;
            show(Math.min(1, ridingFor / LAP), due);
            frame = requestAnimationFrame(ride);
          };
          // it only rides while somebody can see it
          watch = new IntersectionObserver(([e]) => {
            cancelAnimationFrame(frame);
            before = 0;
            if (e.isIntersecting) frame = requestAnimationFrame(ride);
          });
          if (box.current) watch.observe(box.current);
        });
      })
      .catch(() => !stop && onFail());
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      watch?.disconnect();
      m?.remove();
      setShown(false);
    };
  }, [day, onNear, onFail]);

  return <div ref={box} className={`transition-opacity duration-500 ${shown ? "" : "opacity-0"}`} style={{ position: "absolute", inset: 0 }} />;
}
