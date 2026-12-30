"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import Link from "@/components/Link";
import { MAP_COLORS } from "@/lib/map/style";
import type { LiveTour, LiveView } from "@/lib/tracking/types";

const LiveMap = dynamic(() => import("./LiveMap"), { ssr: false });
const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const QUIET = 30; // minutes without news before we explain why

function ago(min: number) {
  if (min < 2) return "Updated just now";
  if (min < 60) return `Updated ${min} minutes ago`;
  const h = Math.round(min / 60);
  if (h < 24) return h === 1 ? "Updated 1 hour ago" : `Updated ${h} hours ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "Updated 1 day ago" : `Updated ${d} days ago`;
}

export default function LiveTrack({ code, tour, first, url, phone, phoneLink }: { code: string; tour: LiveTour; first: LiveView; url: string; phone: string; phoneLink: string }) {
  const [live, setLive] = useState(first);
  const [now, setNow] = useState(first.now);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let stop = false;
    const ask = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch(`/api/track/live/${code}`);
        if (!r.ok) throw new Error(String(r.status));
        const next = (await r.json()) as LiveView;
        if (stop) return;
        setLive(next);
        setOffline(false);
      } catch {
        if (!stop) setOffline(true);
      }
      if (!stop) setNow(Date.now());
    };
    const t = setInterval(ask, 30_000);
    document.addEventListener("visibilitychange", ask);
    return () => {
      stop = true;
      clearInterval(t);
      document.removeEventListener("visibilitychange", ask);
    };
  }, [code]);

  const total = tour.days.length;
  const plan = live.day ? tour.days[live.day - 1] : null;
  const minutes = live.last ? Math.max(0, Math.round((now - live.last.at) / 60e3)) : 0;
  const head = {
    live: live.last?.near ? `Near ${live.last.near}` : "On the road",
    waiting: "Waiting for the first location",
    before: `The ride starts on ${day(tour.start)}`,
    off: "Live tracking is off right now",
    over: "This ride has finished",
  }[live.state];
  const about = {
    live: "",
    waiting: "The map will show the group as soon as the guide's phone sends its location.",
    before: "Come back to this same page then. Until that day you can look at the route.",
    off: "The team can switch it on during the tour. Message us if you need to reach the group.",
    over: "Everybody is back. Thank you for riding along.",
  }[live.state];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
      <div className="lg:order-2">
        {tour.sample && <p className="mb-4 rounded-xl bg-[#FBE6B4] px-4 py-3 font-medium">This is a sample. The bike on this map is not real.</p>}
        <p className="text-lg" translate="no">{tour.name}</p>
        <h1 className={`${display} mt-1 text-4xl leading-[0.95] sm:text-5xl`}>{head}</h1>
        {live.state === "live" ? (
          <p role="status" className="mt-3 flex items-center gap-2.5 font-bold">
            <span className={`size-3 rounded-full ${minutes < QUIET ? "bg-[#2E9E5B] motion-safe:animate-pulse" : "bg-[#F4B223]"}`} />
            <span>{ago(minutes)}</span>
          </p>
        ) : (
          <p className="mt-3 text-lg">{about}</p>
        )}
        {live.state === "live" && minutes >= QUIET && <p className="mt-2">The group may have stopped, or there is no phone signal on this part of the road. This is the last place we know.</p>}
        {offline && <p role="alert" className="mt-2 font-medium text-[#B42318]">We cannot reach the server. The page keeps trying by itself.</p>}

        {live.day !== null && total > 0 && live.state !== "over" && (
          <section className="mt-6 rounded-[1.75rem] bg-white p-5">
            <p className="font-bold">{`Day ${Math.min(live.day, total)} of ${total}`}</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#1C2226]/10">
              <div className="h-full rounded-full bg-[#EF7F1A]" style={{ width: `${(Math.min(live.day, total) / total) * 100}%` }} />
            </div>
            {plan && (
              <>
                <h2 className={`${display} mt-4 text-3xl leading-none`}>{plan.title}</h2>
                <dl className="mt-3 grid gap-1.5 [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&_dd]:text-right [&_dd]:font-bold">
                  {plan.km ? <div><dt>Distance today</dt><dd>{`${plan.km} km`}</dd></div> : null}
                  {plan.overnight ? <div><dt>Tonight</dt><dd translate="no">{plan.overnight}</dd></div> : null}
                </dl>
              </>
            )}
          </section>
        )}
      </div>

      <div className="lg:order-1 lg:row-span-2">
        <div className="h-[58svh] min-h-80 lg:h-[calc(100svh-12rem)]">
          <LiveMap route={tour.line} stops={tour.stops} live={live} />
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-semibold">
          {live.state === "live" && <li className="flex items-center gap-2"><span className="h-1.5 w-6 rounded-full" style={{ background: MAP_COLORS.today }} /><span>Latest day</span></li>}
          {live.earlier.length > 1 && <li className="flex items-center gap-2"><span className="h-1 w-6 rounded-full" style={{ background: MAP_COLORS.route }} /><span>Ridden before</span></li>}
          <li className="flex items-center gap-2"><span className="w-6 border-t-[3px] border-dashed" style={{ borderColor: MAP_COLORS.routeCasing }} /><span>Planned route</span></li>
        </ul>
      </div>

      <div className="flex flex-col gap-3 lg:order-3">
        <a href={`https://wa.me/?text=${encodeURIComponent(`Follow our ${tour.name} ride live: ${url}`)}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-[#1E3B34] px-6 py-3.5 text-lg font-bold text-white hover:bg-black">
          <MessageCircle className="size-5" /> <span>Share on WhatsApp</span>
        </a>
        {phone && (
          <a href={phoneLink} className="flex items-center justify-center gap-2 rounded-full border border-[#1C2226]/30 px-6 py-3.5 font-bold hover:border-[#1C2226] hover:bg-white">
            <Phone className="size-5" /> <span>Call the Royal Bikers team</span>
          </a>
        )}
        <Link href={`/tours/${tour.slug}`} className="mt-1 text-center font-bold underline decoration-[#EF7F1A] decoration-2 underline-offset-4">See the full plan of this tour</Link>
      </div>
    </div>
  );
}
