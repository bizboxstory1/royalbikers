/* Heights for a route line from the Open-Meteo elevation service.
   It allows about 600 points a minute, so we ask for up to `samples` points and fill the rest in between. */

const r5 = (n: number) => Number(n.toFixed(5));

export async function addElevation(line: number[][], samples = 300): Promise<number[][]> {
  if (line.length < 2 || line.every((p) => p.length >= 3 && Number.isFinite(p[2]))) return line;
  const n = line.length;
  const count = Math.min(samples, n);
  const idx = [...new Set(Array.from({ length: count }, (_, i) => Math.round((i * (n - 1)) / (count - 1))))];

  const eles: number[] = [];
  for (let i = 0; i < idx.length; i += 100) {
    const pts = idx.slice(i, i + 100).map((k) => line[k]);
    const url = `https://api.open-meteo.com/v1/elevation?latitude=${pts.map((p) => p[1].toFixed(4)).join(",")}&longitude=${pts.map((p) => p[0].toFixed(4)).join(",")}`;
    let res = await fetch(url);
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 2500));
      res = await fetch(url);
    }
    const json = await res.json();
    if (!res.ok || !Array.isArray(json.elevation)) throw new Error(json.reason ?? "Altitude service unavailable");
    eles.push(...json.elevation);
  }

  const out = line.map((p) => [r5(p[0]), r5(p[1])]);
  for (let s = 0; s < idx.length - 1; s++) {
    const a = idx[s];
    const b = idx[s + 1];
    for (let k = a; k <= b; k++) {
      const t = b === a ? 0 : (k - a) / (b - a);
      out[k][2] = Math.round(eles[s] + (eles[s + 1] - eles[s]) * t);
    }
  }
  return out;
}
