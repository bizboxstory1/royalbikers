"use client";

import { useEffect, useRef, useState } from "react";
import Image from "@/components/Image";

const BASE = "https://res.cloudinary.com/dnd8u5sll/video/upload/so_18,du_20,q_auto";
const FILE = "vc_h264,ac_none/v1797510471/hero_vog54b.mp4";

/** The photo shows at once. The film is fetched after the page has loaded, upright and smaller on phones,
    and not at all when the visitor saves data or prefers less motion. */
export default function HeroVideo({ poster, className }: { poster: string; className: string }) {
  const [src, setSrc] = useState("");
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = () => setSrc(`${BASE},${matchMedia("(max-width: 767px)").matches ? "c_fill,ar_9:16,h_960" : "w_1280"},${FILE}`);
    if (document.readyState === "complete") {
      const t = setTimeout(start, 0);
      return () => clearTimeout(t);
    }
    // On a slow connection one late file can hold the load event back for a long time
    const t = setTimeout(start, 3000);
    window.addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("load", start);
    };
  }, []);
  // React leaves the muted attribute out, and phones only start a silent film by themselves
  useEffect(() => {
    const film = video.current;
    if (!src || !film) return;
    film.muted = true;
    const play = () => {
      if (film.paused && !document.hidden) film.play().catch(() => {});
    };
    play();
    // A browser that refuses at first (low battery, hidden tab) allows it after a touch or on return
    const events = ["pointerdown", "touchend", "keydown", "visibilitychange"];
    events.forEach((e) => document.addEventListener(e, play, { passive: true }));
    return () => events.forEach((e) => document.removeEventListener(e, play));
  }, [src]);

  return (
    <div aria-hidden className={`overflow-hidden ${className}`}>
      <Image src={poster} alt="" fill loading="eager" fetchPriority="high" sizes="(max-width: 767px) 210vw, 100vw" className="object-cover" />
      {src && <video ref={video} src={src} autoPlay muted loop playsInline onPlaying={() => setPlaying(true)} className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${playing ? "" : "opacity-0"}`} />}
    </div>
  );
}
