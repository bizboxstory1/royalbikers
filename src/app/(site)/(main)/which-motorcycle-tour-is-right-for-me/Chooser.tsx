"use client";

import { useState, type ReactNode } from "react";
import Image from "@/components/Image";
import Link from "@/components/Link";
import { PriceFrom } from "@/components/tour/TourClient";
import { pricedIn, type ChooserTour } from "@/lib/tours/cards";
import { MONTHS } from "@/lib/tours/schema";
import { match, NO_ANSWERS, type Answers } from "./match";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";

const skills = [
  { key: 1, name: "I ride on tarmac" },
  { key: 2, name: "I have ridden some gravel" },
  { key: 3, name: "Rough tracks are fine" },
] as const;
const lands = [
  { key: "high", name: "High mountains" },
  { key: "low", name: "Warm and low" },
] as const;
const lengths = [
  { key: "short", name: "Up to 10 nights" },
  { key: "long", name: "11 nights or more" },
] as const;

function Option({ on, pick, small, children }: { on: boolean; pick: () => void; small?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={pick} className={`rounded-full border border-white/35 font-semibold transition-colors hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4B223] aria-pressed:border-[#EF7F1A] aria-pressed:bg-[#EF7F1A] aria-pressed:text-[#1C2226] ${small ? "py-2.5" : "px-4 py-2.5"}`}>
      {children}
    </button>
  );
}

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={title}>
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      {children}
    </div>
  );
}

/** `children` is the page's heading. Pressing a chosen answer again clears it. */
export default function Chooser({ tours, children }: { tours: ChooserTour[]; children: ReactNode }) {
  const [a, setA] = useState<Answers>(NO_ANSWERS);
  const put = (p: Partial<Answers>) => setA((old) => ({ ...old, ...p }));
  const started = Boolean(a.month || a.skill || a.land || a.length);
  const found = match(tours, a);

  return (
    <>
      <section className="bg-[#1C2226] text-white">
        <div className="h-20 sm:h-[5.5rem]" />
        <div className={`${wrap} pb-10 pt-4 sm:pb-14 sm:pt-10`}>
          {children}
          <div className="mt-8 grid gap-8 border-t border-white/20 pt-8 sm:mt-10 md:grid-cols-2 md:gap-x-14">
            <Question title="When do you want to ride?">
              <div className="grid max-w-md grid-cols-6 gap-1.5">
                {MONTHS.map((m, i) => <Option key={m} small on={a.month === i + 1} pick={() => put({ month: a.month === i + 1 ? 0 : i + 1 })}>{m}</Option>)}
              </div>
            </Question>
            <Question title="How do you ride?">
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => <Option key={s.key} on={a.skill === s.key} pick={() => put({ skill: a.skill === s.key ? 0 : s.key })}>{s.name}</Option>)}
              </div>
            </Question>
            <Question title="What do you want around you?">
              <div className="flex flex-wrap gap-2">
                {lands.map((l) => <Option key={l.key} on={a.land === l.key} pick={() => put({ land: a.land === l.key ? "" : l.key })}>{l.name}</Option>)}
              </div>
            </Question>
            <Question title="How long can you stay?">
              <div className="flex flex-wrap gap-2">
                {lengths.map((l) => <Option key={l.key} on={a.length === l.key} pick={() => put({ length: a.length === l.key ? "" : l.key })}>{l.name}</Option>)}
              </div>
            </Question>
          </div>
        </div>
      </section>

      {started && (
        <section className={`${wrap} pb-12 pt-10 sm:pb-16 sm:pt-14`} aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 className={`${display} text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[0.92]`}>{found.missed ? "The closest we have" : "Your best matches"}</h2>
            <button type="button" onClick={() => setA(NO_ANSWERS)} className="font-semibold underline underline-offset-4">Start again</button>
          </div>
          {found.missed === "land" && <p className="mt-3 max-w-2xl text-lg">Nothing with that scenery is in season then, so these are the rides that run in your month.</p>}
          {found.missed === "month" && <p className="mt-3 max-w-2xl text-lg">No tour at your level is in season that month, so check the best months on these.</p>}
          <ul className="mt-6 grid gap-5 md:grid-cols-3">
            {found.tours.map((t) => (
              <li key={t.slug} className="overflow-hidden rounded-[1.75rem] bg-[#F6F5F2]">
                <Link href={`/tours/${t.slug}`} className="group block h-full">
                  <span className="relative block aspect-[16/9] overflow-hidden bg-[#1C2226]">
                    {t.image && <Image src={t.image} width={640} height={360} sizes="(max-width: 768px) 100vw, 33vw" alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />}
                  </span>
                  <span className="block p-5 sm:p-6">
                    <span className={`${display} block text-3xl leading-none`}>{t.name}</span>
                    <span className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5">
                      <span className="text-[#1C2226]/70">Best months</span>
                      <span className="font-semibold">{t.monthsText}</span>
                      <span className="text-[#1C2226]/70">Roads</span>
                      <span className="font-semibold">{t.rideLevel}</span>
                      {t.altFt != null && <span className="text-[#1C2226]/70">Highest point</span>}
                      {t.altFt != null && <span className="font-semibold">{`${t.altFt.toLocaleString("en-GB")} ft`}</span>}
                    </span>
                    <span className="mt-5 flex items-baseline justify-between border-t border-[#1C2226]/15 pt-4">
                      <span className="font-semibold">{`${t.nights} nights`}</span>
                      <PriceFrom prices={t.prices} available={pricedIn(t.prices)} className="text-xl font-bold" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!started && <div className="h-10 sm:h-14" />}
    </>
  );
}
