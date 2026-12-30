"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, ExternalLink, MessageCircle } from "lucide-react";
import { Card, Toggle } from "../tours/editor/fields";
import { newFamilyLink, setTracking } from "./actions";

type Last = { at: number; lat: number; lng: number; battery: number | null };
const btn = "flex items-center gap-2 rounded-xl border border-[#1C2226]/20 px-4 py-2.5 text-sm font-bold hover:border-[#1C2226]";
const send = "flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-[#1C2226] hover:brightness-95";

function heard(last: Last, now: number) {
  const min = Math.max(0, Math.round((now - last.at) / 60e3));
  const when = min < 2 ? "just now" : min < 60 ? `${min} minutes ago` : min < 2880 ? `${Math.round(min / 60)} hours ago` : `${Math.round(min / 1440)} days ago`;
  return `Last location ${when}${last.battery !== null ? `, phone battery ${Math.round(last.battery)}%` : ""}`;
}

const whatsapp = (text: string, phone = "") => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

/** Live tracking of one departure: on or off, the guide's phone, and the family's link. */
export default function Tracking({ id, trip, on, last, familyUrl, qr, setupLink, riders, localOnly }: { id: string; trip: string; on: boolean; last: Last | null; familyUrl: string; qr: string; setupLink: string; riders: { name: string; phone: string }[]; localOnly: boolean }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [ask, setAsk] = useState(false);
  const [now, setNow] = useState<number | null>(null);

  // while tracking is on, look for a new location every half minute
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(() => {
      tick();
      if (on && !document.hidden) router.refresh();
    }, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [on, router]);

  const run = (job: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      setError("");
      const r = await job().catch(() => ({ ok: false, error: "That didn't work. Please try again." }));
      if (!r.ok) return setError(r.error ?? "");
      setAsk(false);
      router.refresh();
    });
  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 2500);
    } catch {
      setError("Copying is blocked in this browser. Select the link and copy it by hand.");
    }
  };

  const familyText = `Follow the ride live on the map: ${trip}\n\nNo app or login needed.\n${familyUrl}`;

  return (
    <Card title="Live tracking">
      <div className={busy ? "pointer-events-none opacity-60" : ""}>
        <Toggle label={on ? "Tracking is on" : "Tracking is off"} hint={on ? "Families can see the group on the map." : "Nobody can see a location, and nothing is saved."} checked={on} onChange={(v) => run(() => setTracking(id, v))} />
      </div>
      {error && <p role="alert" className="mt-3 font-semibold text-[#B42318]">{error}</p>}
      {on && <p role="status" className="mt-3 font-semibold">{last ? (now ? heard(last, now) : "") : "No location received yet"}</p>}

      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
        <section className="rounded-2xl border-2 border-[#EF7F1A] p-4 sm:p-5">
          <h3 className="text-lg font-bold">1. Send this to the guide</h3>
          <p className="mt-1 text-sm text-[#1C2226]/65">Only for the phone that rides with the group. That phone&apos;s location goes on the map, so never send it to a customer.</p>
          {on ? (
            <>
              <p className="mt-3 break-all rounded-xl bg-[#1C2226]/5 px-3 py-2 text-sm">{setupLink}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={whatsapp(`Royal Bikers live tracking: ${trip}\n\nOpen this link on the phone that rides with the group and follow the steps. Please don't forward it.\n${setupLink}`)} target="_blank" rel="noreferrer" className={send}><MessageCircle className="size-4" /> Send on WhatsApp</a>
                <button type="button" className={btn} onClick={() => copy("setup", setupLink)}>
                  {copied === "setup" ? <Check className="size-4" /> : <Copy className="size-4" />} {copied === "setup" ? "Copied" : "Copy link"}
                </button>
              </div>
              <ol className="mt-4 grid list-decimal gap-1.5 pl-5">
                <li>The guide opens the link and installs <b>Traccar Client</b>.</li>
                <li>They tap &quot;Send settings to the app&quot;, then &quot;Start tracking&quot;.</li>
                <li>They allow location &quot;all the time&quot;.</li>
              </ol>
              <details className="mt-4">
                <summary className="cursor-pointer font-bold">Is the guide next to you? Scan a code instead</summary>
                <div className="mt-3 w-44 rounded-xl border border-[#1C2226]/10 p-2 [&_svg]:h-auto [&_svg]:w-full" role="img" aria-label="QR code for the Traccar Client app" dangerouslySetInnerHTML={{ __html: qr }} />
                <p className="mt-2 text-sm text-[#1C2226]/65">In the app, open Settings and scan it.</p>
              </details>
            </>
          ) : (
            <p className="mt-3 rounded-xl bg-[#1C2226]/5 px-3 py-2 font-semibold">Switch tracking on to get this link.</p>
          )}
        </section>

        <section className="rounded-2xl border-2 border-[#1E3B34] p-4 sm:p-5">
          <h3 className="text-lg font-bold">2. Send this to customers and families</h3>
          <p className="mt-1 text-sm text-[#1C2226]/65">It opens the live map. They need no app and no login. Anyone with the link can see the group while tracking is on.</p>
          <p className="mt-3 break-all rounded-xl bg-[#1C2226]/5 px-3 py-2 text-sm">{familyUrl}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={whatsapp(familyText)} target="_blank" rel="noreferrer" className={send}><MessageCircle className="size-4" /> Send on WhatsApp</a>
            <button type="button" className={btn} onClick={() => copy("family", familyUrl)}>
              {copied === "family" ? <Check className="size-4" /> : <Copy className="size-4" />} {copied === "family" ? "Copied" : "Copy link"}
            </button>
            <a href={familyUrl} target="_blank" rel="noreferrer" className={btn}><ExternalLink className="size-4" /> Open map</a>
          </div>
          {riders.length > 0 && (
            <>
              <h4 className="mt-4 font-bold">Booked on this date</h4>
              <ul className="mt-2 grid gap-2">
                {riders.map((r, n) => (
                  <li key={n} className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate">{r.name}</span>
                    {r.phone.startsWith("+") ? <a href={whatsapp(familyText, r.phone)} target="_blank" rel="noreferrer" aria-label={`Send the map to ${r.name} on WhatsApp`} className="shrink-0 font-bold underline decoration-[#EF7F1A] decoration-2 underline-offset-4">Send on WhatsApp</a> : <span className="shrink-0 text-sm text-[#1C2226]/65">{r.phone}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-4 text-sm text-[#1C2226]/65">Customers who book on the website also find this map on their booking page.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {ask ? (
              <>
                <button type="button" className={`${btn} text-[#B42318]`} onClick={() => run(() => newFamilyLink(id))}>Yes, stop the old link</button>
                <button type="button" className={btn} onClick={() => setAsk(false)}>Keep it</button>
              </>
            ) : (
              <button type="button" className="text-sm font-bold underline underline-offset-4" onClick={() => setAsk(true)}>Sent to the wrong person? Make a new link</button>
            )}
          </div>
        </section>
      </div>
      {localOnly && <p className="mt-4 font-semibold text-[#B42318]">These links point to your own computer, so a phone can&apos;t open them. Use the live admin to send links.</p>}
    </Card>
  );
}
