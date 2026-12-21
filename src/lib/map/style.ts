"use client";

import type { StyleSpecification } from "maplibre-gl";

/* Royal Bikers map look: a quiet, paper-like base with hill shading so the mountains read. */

export const MAP_COLORS = {
  land: "#E4E7E5",
  green: "#D6DDD5",
  water: "#A8C1C7",
  ink: "#1C2226",
  route: "#EF7F1A",
  routeCasing: "#7B1E2A",
  today: "#1F6FEB", // the day in view, so it stands apart from the orange ridden part
};

export const DEM_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

let cached: Promise<StyleSpecification> | null = null;

export function brandStyle(): Promise<StyleSpecification> {
  cached ??= fetch("https://tiles.openfreemap.org/styles/positron")
    .then((r) => r.json() as Promise<StyleSpecification>)
    .then((style) => {
      style.sources.dem = { type: "raster-dem", tiles: [DEM_URL], encoding: "terrarium", tileSize: 256, maxzoom: 13, attribution: "Terrain: Mapzen, AWS" };
      const layers = [];
      let shadeAdded = false;
      for (const l of style.layers) {
        const src = "source-layer" in l ? l["source-layer"] : "";
        if (l.type === "background") l.paint = { ...l.paint, "background-color": MAP_COLORS.land };
        if (l.type === "fill" && src === "water") l.paint = { ...l.paint, "fill-color": MAP_COLORS.water };
        if (l.type === "line" && src === "waterway") l.paint = { ...l.paint, "line-color": MAP_COLORS.water };
        if (l.type === "fill" && (src === "landcover" || src === "park" || src === "landuse")) l.paint = { ...l.paint, "fill-color": MAP_COLORS.green };
        if (l.type === "symbol") l.paint = { ...l.paint, "text-color": "#3A4347", "text-halo-color": "rgba(228,231,229,.9)" };
        // hill shading goes under roads and labels
        if (!shadeAdded && (src === "transportation" || l.type === "symbol")) {
          layers.push({
            id: "rb-hillshade",
            type: "hillshade" as const,
            source: "dem",
            paint: { "hillshade-shadow-color": "#2B3438", "hillshade-highlight-color": "#FFFFFF", "hillshade-accent-color": "#5B6468", "hillshade-exaggeration": 0.45 },
          });
          shadeAdded = true;
        }
        layers.push(l);
      }
      style.layers = layers;
      return style;
    })
    .catch((e) => {
      cached = null;
      throw e;
    });
  return cached;
}
