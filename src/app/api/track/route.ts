import { SITE_URL } from "@/lib/site";
import { savePoint } from "@/lib/tracking/data";
import { phoneSettings } from "@/lib/tracking/types";

/* The Traccar Client app on the guide's phone sends its location here. It tries again until it gets a 2xx
   answer, so only a real fault on our side may answer with an error. */

const num = (v: unknown) => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
/** Seconds, milliseconds or a written date. */
const time = (v: unknown) => {
  const n = num(v);
  if (n !== null) return n < 1e11 ? n * 1000 : n;
  return Date.parse(String(v ?? "")) || Date.now();
};

/** The same address opened in a browser: a small page that sets up the guide's phone. */
function setupPage(id: string) {
  const app = `org.traccar.client://config?${new URLSearchParams([["url", `${SITE_URL}/api/track`], ...phoneSettings(id)])}`.replaceAll("&", "&amp;");
  const step = (n: number, text: string, links: string) => `<li><p><b>${n}.</b> ${text}</p>${links}</li>`;
  const a = (href: string, text: string) => `<a href="${href}">${text}</a>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>Set up the guide's phone | Royal Bikers</title><style>body{margin:0;background:#E4E7E5;color:#1C2226;font:17px/1.5 system-ui,sans-serif}main{max-width:30rem;margin:auto;padding:28px 18px}h1{font-size:28px;line-height:1.15}ol{list-style:none;padding:0;display:grid;gap:14px}li{background:#fff;border-radius:18px;padding:16px 18px}p{margin:0 0 10px}a{display:block;margin-top:8px;padding:13px;border-radius:99px;background:#EF7F1A;color:#1C2226;font-weight:700;text-align:center;text-decoration:none}</style></head><body><main><h1>Set up the guide's phone</h1><p>Do this on the phone that rides with the group.</p><ol>${step(1, "Install the Traccar Client app.", a("https://play.google.com/store/apps/details?id=org.traccar.client", "Android: Play Store") + a("https://apps.apple.com/app/traccar-client/id843156974", "iPhone: App Store"))}${step(2, "Come back to this page and send the settings to the app. Say OK when it asks.", a(app, "Send settings to the app"))}${step(3, "Start tracking, and allow location all the time.", a("org.traccar.client://action/start", "Start tracking"))}${step(4, "At the end of the tour, stop it.", a("org.traccar.client://action/stop", "Stop tracking"))}</ol></main></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

async function handle(p: URLSearchParams) {
  const id = p.get("id") ?? p.get("deviceid") ?? "";
  const lat = num(p.get("lat"));
  const lng = num(p.get("lon"));
  if (lat === null || lng === null) return new Response(null, { status: 200 });
  const knots = num(p.get("speed"));
  const known = await savePoint({ id, lat, lng, at: time(p.get("timestamp")), alt: num(p.get("altitude")), kmh: knots === null ? null : Math.round(knots * 1.852), accuracy: num(p.get("accuracy")), battery: num(p.get("batt")) });
  return new Response(null, { status: known ? 200 : 404 });
}

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const id = p.get("id") ?? "";
  if (!p.has("lat") && /^[\w-]{16,40}$/.test(id)) return setupPage(id);
  return handle(p);
}

export async function POST(req: Request) {
  const query = new URL(req.url).searchParams;
  const body = (await req.text()).slice(0, 5000);
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    for (const [k, v] of new URLSearchParams(body)) query.set(k, v);
    return handle(query);
  }
  // app versions from 2025 send JSON
  try {
    const j = JSON.parse(body);
    const c = j.location?.coords ?? {};
    const set = (k: string, v: unknown) => v !== null && v !== undefined && query.set(k, String(v));
    set("id", j.device_id);
    set("timestamp", j.location?.timestamp);
    set("lat", c.latitude);
    set("lon", c.longitude);
    set("altitude", c.altitude);
    set("accuracy", c.accuracy);
    if (c.speed >= 0) set("speed", c.speed * 1.94384);
    if (j.location?.battery?.level >= 0) set("batt", j.location.battery.level * 100);
  } catch {
    return new Response(null, { status: 200 });
  }
  return handle(query);
}
