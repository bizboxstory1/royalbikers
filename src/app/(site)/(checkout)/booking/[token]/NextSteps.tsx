"use client";

import { useState } from "react";
import Link from "@/components/Link";
import { CalendarPlus, Check, Link2, ListChecks, MapPinned } from "lucide-react";

const chip = "flex items-center gap-2 rounded-full border border-[#1C2226]/25 px-5 py-2.5 font-bold transition hover:border-[#1C2226] hover:bg-white";

/** Things worth doing right after booking. */
export default function NextSteps({ calendar, file, track }: { calendar: string; file: string; track: string | null }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <a href={calendar} download={file} className={chip}>
        <CalendarPlus className="size-5" /> <span>Add to calendar</span>
      </a>
      <button
        type="button"
        className={chip}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          } catch {
            window.prompt("Copy this link", window.location.origin + window.location.pathname);
          }
        }}
      >
        {copied ? <Check className="size-5" /> : <Link2 className="size-5" />} <span>{copied ? "Link copied" : "Copy booking link"}</span>
      </button>
      {track && (
        <Link href={`/track/${track}`} className={chip}>
          <MapPinned className="size-5" /> <span>Live map for your family</span>
        </Link>
      )}
      <Link href="/account" className={chip}>
        <ListChecks className="size-5" /> <span>All my bookings</span>
      </Link>
    </div>
  );
}
