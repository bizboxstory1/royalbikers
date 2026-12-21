/* Route maths shared by the admin route builder and the public tour map. No browser or server APIs here. */

export type Pt = number[]; // [lng, lat, elevation metres?]
export type Stop = { name: string; lat: number; lng: number; day: number; kind: string; altitudeFt: number | null };

const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

export function km(a: Pt, b: Pt) {
  const dLat = rad(b[1] - a[1]);
  const dLng = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Distance from the start, in km, at every point. */
export function cumulative(line: Pt[]) {
  const out = [0];
  for (let i = 1; i < line.length; i++) out.push(out[i - 1] + km(line[i - 1], line[i]));
  return out;
}

export const mToFt = (m: number) => Math.round(m * 3.28084);
export const ftToM = (ft: number) => Math.round(ft / 3.28084);

/** Keep at most `max` points, always keeping the first and last. */
export function thin(line: Pt[], max = 1500): Pt[] {
  if (line.length <= max) return line;
  const step = (line.length - 1) / (max - 1);
  const out: Pt[] = [];
  for (let i = 0; i < max; i++) out.push(line[Math.round(i * step)]);
  return out;
}

export function stats(line: Pt[]) {
  const dist = cumulative(line);
  const eles = line.map((p) => p[2]).filter((e): e is number => typeof e === "number");
  return {
    distanceKm: Math.round(dist[dist.length - 1] ?? 0),
    maxAltM: eles.length ? Math.max(...eles) : null,
    minAltM: eles.length ? Math.min(...eles) : null,
    hasElevation: eles.length > line.length * 0.5,
  };
}

/** Index of the line point nearest to each stop, searching forward so loops (Leh → … → Leh) resolve in order. */
export function stopIndexes(line: Pt[], stops: Stop[]) {
  const out: number[] = [];
  let from = 0;
  for (const s of stops) {
    let best = from;
    let bestD = Infinity;
    for (let i = from; i < line.length; i++) {
      const d = km(line[i], [s.lng, s.lat]);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    out.push(best);
    from = best;
  }
  return out;
}

/** For each day number, the [start, end] indexes of its part of the line. */
export function daySegments(line: Pt[], stops: Stop[]) {
  const idx = stopIndexes(line, stops);
  const lastOfDay = new Map<number, number>();
  stops.forEach((s, i) => lastOfDay.set(s.day, Math.max(lastOfDay.get(s.day) ?? 0, idx[i])));
  const days = [...lastOfDay.keys()].sort((a, b) => a - b);
  const seg = new Map<number, [number, number]>();
  let start = 0;
  for (const d of days) {
    const end = lastOfDay.get(d)!;
    seg.set(d, [start, Math.max(start, end)]);
    start = end;
  }
  return seg;
}

export function bounds(points: Pt[]): [[number, number], [number, number]] | null {
  if (!points.length) return null;
  let w = Infinity,
    s = Infinity,
    e = -Infinity,
    n = -Infinity;
  for (const p of points) {
    w = Math.min(w, p[0]);
    e = Math.max(e, p[0]);
    s = Math.min(s, p[1]);
    n = Math.max(n, p[1]);
  }
  return [
    [w, s],
    [e, n],
  ];
}

export function toGPX(name: string, line: Pt[], stops: Stop[]) {
  const esc = (t: string) => t.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);
  const wpts = stops.map((s) => `<wpt lat="${s.lat}" lon="${s.lng}"><name>${esc(`Day ${s.day}: ${s.name}`)}</name></wpt>`).join("");
  const trk = line.map((p) => `<trkpt lat="${p[1]}" lon="${p[0]}">${p[2] != null ? `<ele>${p[2]}</ele>` : ""}</trkpt>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="Royal Bikers" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>${esc(name)}</name></metadata>${wpts}<trk><name>${esc(name)}</name><trkseg>${trk}</trkseg></trk></gpx>`;
}
