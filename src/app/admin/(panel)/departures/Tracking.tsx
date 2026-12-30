"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, ExternalLink } from "lucide-react";
import { Card, Toggle } from "../tours/editor/fields";
import { newFamilyLink, setTracking } from "./actions";

type Last = { at: number; lat: number; lng: number; battery: number | null };
const btn = "flex items-center gap-2 rounded-xl border border-[#1C2226]/20 px-4 py-2.5 text-sm font-bold hover:border-[#1C2226]";

function heard(last: Last, now: number) {
  const min = Math.max(0, Math.round((now - last.at) / 60e3));
  const when = min < 2 ? "just now" : min < 60 ? `${min} minutes ago` : min < 2880 ? `${Math.round(min / 60)} hours ago` : `${Math.round(min / 1440)} days ago`;
  return `Last location ${when}${last.battery !== null ? `, phone battery ${Math.round(last.battery)}%` : ""}`;
}

/** Live tracking of one departure: on or off, the guide's phone, and the family's link. */
export default function Tracking({ id, on, last, familyUrl, qr, setupLink, localOnly }: { id: string; on: boolean; last: Last | null; familyUrl: string; qr: string; setupLink: string; localOnly: boolean }) {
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

  return (
    <Card title="Live tracking">
      <div className={busy ? "pointer-events-none opacity-60" : ""}>
        <Toggle label={on ? "Tracking is on" : "Tracking is off"} hint={on ? "Families can see the group on the map." : "Nobody can see a location, and nothing is saved."} checked={on} onChange={(v) => run(() => setTracking(id, v))} />
      </div>
      {error && <p role="alert" className="mt-3 font-semibold text-[#B42318]">{error}</p>}
      {on && <p role="status" className="mt-3 font-semibold">{last ? (now ? heard(last, now) : "") : "No location received yet"}</p>}

      {on && (
        <div className="mt-5 border-t border-[#1C2226]/10 pt-5">
          <h3 className="font-bold">Set up the guide&apos;s phone</h3>
          <div className="mt-3 grid grid-cols-1 items-start gap-5 sm:grid-cols-[11rem_minmax(0,1fr)]">
            <div className="w-44 rounded-xl border border-[#1C2226]/10 p-2 [&_svg]:h-auto [&_svg]:w-full" role="img" aria-label="QR code for the Traccar Client app" dangerouslySetInnerHTML={{ __html: qr }} />
            <div>
              <ol className="grid list-decimal gap-2 pl-5">
                <li>Install <b>Traccar Client</b> from the Play Store or App Store.</li>
                <li>In the app, open Settings and scan this code. The address and phone key fill in by themselves.</li>
                <li>Switch on continuous tracking, and allow location &quot;all the time&quot;.</li>
              </ol>
              <p className="mt-3 text-sm text-[#1C2226]/65">Is the guide somewhere else? Send them this setup link on WhatsApp. It opens a page with these steps.</p>
              <button type="button" className={`${btn} mt-2`} onClick={() => copy("setup", setupLink)}>
                {copied === "setup" ? <Check className="size-4" /> : <Copy className="size-4" />} {copied === "setup" ? "Copied" : "Copy setup link"}
              </button>
              {localOnly && <p className="mt-3 font-semibold text-[#B42318]">This code points to your own computer, so a phone can&apos;t use it. Open this page in the live admin to set up a phone.</p>}
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 border-t border-[#1C2226]/10 pt-5">
        <h3 className="font-bold">Link for the families</h3>
        <p className="mt-1 text-sm text-[#1C2226]/65">Customers also find it on their booking page. Anyone with the link can see the group while tracking is on.</p>
        <p className="mt-2 break-all">{familyUrl}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={() => copy("family", familyUrl)}>
            {copied === "family" ? <Check className="size-4" /> : <Copy className="size-4" />} {copied === "family" ? "Copied" : "Copy link"}
          </button>
          <a href={familyUrl} target="_blank" rel="noreferrer" className={btn}><ExternalLink className="size-4" /> Open</a>
          {ask ? (
            <>
              <button type="button" className={`${btn} text-[#B42318]`} onClick={() => run(() => newFamilyLink(id))}>Yes, stop the old link</button>
              <button type="button" className={btn} onClick={() => setAsk(false)}>Keep it</button>
            </>
          ) : (
            <button type="button" className={btn} onClick={() => setAsk(true)}>Make a new link</button>
          )}
        </div>
      </div>
    </Card>
  );
}
