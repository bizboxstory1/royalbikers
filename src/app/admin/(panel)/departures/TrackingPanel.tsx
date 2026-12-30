import QRCode from "qrcode";
import { SITE_URL } from "@/lib/site";
import { adminTracking } from "@/lib/tracking/data";
import { phoneSettings } from "@/lib/tracking/types";
import { dates } from "../bookings/bits";
import Tracking from "./Tracking";

type Rider = { name: string; phone: string };

/** Live tracking of one departure, with its links. Call requireAdmin() first. */
export default async function TrackingPanel({ d }: { d: { id: string; tour: string; start: string; end: string; bookings: (Rider & { status: string })[] } }) {
  const track = await adminTracking(d.id);
  // the app reads its settings from this address; in a browser it opens the setup page
  const setup = `${SITE_URL}/api/track?${phoneSettings(track.key)}`;
  const qr = track.on ? await QRCode.toString(setup, { type: "svg", margin: 1 }) : "";
  const riders = d.bookings.filter((b) => b.status === "confirmed").map((b) => ({ name: b.name, phone: b.phone }));
  return <Tracking key={d.id} id={d.id} trip={`${d.tour}, ${dates(d.start, d.end)}`} on={track.on} last={track.last} familyUrl={`${SITE_URL}/track/${track.code}`} qr={qr} setupLink={track.on ? setup : ""} riders={riders} localOnly={/\/\/(localhost|127\.)/.test(SITE_URL)} />;
}
