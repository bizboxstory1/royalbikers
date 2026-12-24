"use client";

import Image from "@/components/Image";
import { useState } from "react";
import { bikes } from "../data";

/* Bike chooser (from C) restyled for the light livery look (from A) */
export default function BikePicker({ display }: { display: string }) {
  const [active, setActive] = useState(1);

  return (
    <div>
      <div role="tablist" aria-label="Choose a bike" className="flex flex-wrap gap-x-8 gap-y-1">
        {bikes.map((b, i) => (
          <button
            key={b.id}
            role="tab"
            aria-selected={active === i}
            onClick={() => setActive(i)}
            className={`${display} text-4xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-6xl ${
              active === i ? "text-[#1C2226]" : "text-[#1C2226]/25 hover:text-[#1C2226]/50"
            }`}
          >
            {b.name}
          </button>
        ))}
      </div>

      <div className="relative mx-auto mt-6 aspect-[700/450] max-w-4xl">
        {/* livery floor */}
        <div aria-hidden className="absolute inset-x-[4%] bottom-[6%] flex h-[12%] flex-col gap-1.5">
          <span className="block flex-1 -skew-x-[30deg] bg-[#EF7F1A]" />
          <span className="block flex-1 -skew-x-[30deg] bg-[#F4B223]" />
          <span className="block flex-1 -skew-x-[30deg] bg-[#7B1E2A]" />
        </div>
        {bikes.map((b, i) => (
          <Image
            key={b.id}
            src={b.image} width={700} height={450}
            alt={`Royal Enfield ${b.name}`}
            className={`absolute inset-0 size-full object-contain transition duration-700 motion-reduce:transition-none ${
              active === i ? "translate-x-0 opacity-100" : i < active ? "-translate-x-16 opacity-0" : "translate-x-16 opacity-0"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
