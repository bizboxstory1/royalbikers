/* Road route between stops. The car map is missing some mountain tracks (Upper Mustang, for one) and answers with
   a detour of a thousand kilometres, so a much shorter route from the track-friendly map wins. */

type Osrm = { code: string; routes?: { distance: number; legs: { distance: number }[]; geometry: { coordinates: number[][] } }[]; waypoints?: { distance: number }[] };
export type RoadRoute = { km: number; legsKm: number[]; line: number[][]; snapM: number[] };

const CAR = "https://router.project-osrm.org/route/v1/driving";
const TRACKS = "https://routing.openstreetmap.de/routed-bike/route/v1/driving";

async function ask(base: string, coords: string): Promise<RoadRoute | null> {
  const res = await fetch(`${base}/${coords}?overview=full&geometries=geojson`, { signal: AbortSignal.timeout(15000) });
  const json = (await res.json()) as Osrm;
  const r = json.routes?.[0];
  if (json.code !== "Ok" || !r) return null;
  return { km: r.distance / 1000, legsKm: r.legs.map((l) => l.distance / 1000), line: r.geometry.coordinates, snapM: (json.waypoints ?? []).map((w) => w.distance) };
}

/** null when no road joins the stops. Throws when the route service can't be reached. */
export async function roadRoute(stops: { lat: number; lng: number }[]): Promise<RoadRoute | null> {
  const coords = stops.map((s) => `${s.lng},${s.lat}`).join(";");
  const [car, tracks] = await Promise.allSettled([ask(CAR, coords), ask(TRACKS, coords)]);
  const a = car.status === "fulfilled" ? car.value : null;
  const b = tracks.status === "fulfilled" ? tracks.value : null;
  if (a && b) return a.km > b.km * 1.6 ? b : a;
  if (a) return a;
  if (car.status === "rejected") throw car.reason;
  return b;
}
