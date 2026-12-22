"use client";

import { useSearchParams } from "next/navigation";
import TourCard, { CategoryChips } from "@/components/design/TourCard";
import { CurrencySwitch } from "@/components/tour/TourClient";
import { openEnquiry } from "@/components/design/Floating";
import { CURRENCIES, DESTINATIONS } from "@/lib/tours/schema";
import type { CardCategory, TourCardData } from "@/lib/tours/cards";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
type Props = { tours: TourCardData[]; categories: CardCategory[] };
type Filters = { type: string; where: string; when: string };

const monthName = (key: string) => new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

/** Reads the filters from the address, so a filtered list can be shared as a link. */
export default function TourFinder(props: Props) {
  const p = useSearchParams();
  return <TourList {...props} filters={{ type: p.get("type") ?? "", where: p.get("where") ?? "", when: p.get("when") ?? "" }} />;
}

/** Also rendered on the server without filters, so every tour is in the page's HTML. */
export function TourList({ tours, categories, filters }: Props & { filters: Filters }) {
  const types = categories.filter((c) => tours.some((t) => t.categories.includes(c.key)));
  const places = DESTINATIONS.filter((d) => tours.some((t) => t.dest === d.key));
  const months = [...new Set(tours.flatMap((t) => t.departures.map((d) => d.start.slice(0, 7))))].sort();
  // a filter that no longer exists (an old link) is ignored
  const type = types.some((c) => c.key === filters.type) ? filters.type : "";
  const where = places.some((d) => d.key === filters.where) ? filters.where : "";
  const when = months.includes(filters.when) ? filters.when : "";

  const list = tours
    .filter((t) => (!type || t.categories.includes(type)) && (!where || t.dest === where))
    .map((t) => (when ? { ...t, departures: t.departures.filter((d) => d.start.startsWith(when)) } : t))
    .filter((t) => !when || t.departures.length > 0);

  const go = (next: Partial<Filters>) => {
    const p = new URLSearchParams(Object.entries({ type, where, when, ...next }).filter(([, v]) => v));
    window.history.replaceState(null, "", p.size ? `?${p}` : window.location.pathname);
  };
  const currencies = CURRENCIES.filter((c) => tours.some((t) => t.prices[c] != null));
  const select = "w-full rounded-full border-2 border-[#1C2226]/15 bg-white px-4 py-2.5 font-semibold outline-none focus:border-[#EF7F1A] sm:w-auto";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        {types.length > 1 && (
          <div className="min-w-0 max-w-full">
            <CategoryChips options={types} active={type || "all"} onPick={(k) => go({ type: k === "all" ? "" : k })} />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:flex-nowrap">
          {places.length > 1 && (
            <select aria-label="Destination" value={where} onChange={(e) => go({ where: e.target.value })} className={select}>
              <option value="">Anywhere</option>
              {places.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
          {months.length > 1 && (
            <select aria-label="Month" value={when} onChange={(e) => go({ when: e.target.value })} className={select}>
              <option value="">Any month</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthName(m)}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="mt-6 flex min-h-10 flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-[#1C2226]/70">
          {list.length} {list.length === 1 ? "tour" : "tours"}
          {when ? ` leaving in ${monthName(when)}` : ""}
          {(type || where || when) && (
            <button type="button" onClick={() => go({ type: "", where: "", when: "" })} className="ml-4 font-semibold text-[#1C2226] underline decoration-[#EF7F1A] decoration-2 underline-offset-4">
              Clear filters
            </button>
          )}
        </p>
        <CurrencySwitch available={currencies} />
      </div>

      {list.length ? (
        <ul className={`mt-6 grid gap-6 ${list.length > 1 ? "sm:grid-cols-2" : ""} ${list.length > 2 ? "lg:grid-cols-3" : ""}`}>
          {list.map((t) => (
            <li key={t.slug}>
              <TourCard tour={t} font={display} wide={list.length === 1} showDate />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-3xl bg-white p-8 sm:p-12">
          <h2 className={`${display} text-4xl leading-none`}>{tours.length ? "No tour matches all of that" : "New tours are on the way"}</h2>
          <p className="mt-3 max-w-xl text-[#1C2226]/70">{tours.length ? "Try another month or destination, or tell us your dates and we will plan a private ride." : "Tell us where and when you want to ride and we will plan it with you."}</p>
          <button type="button" onClick={() => openEnquiry({ tour: "custom" })} className="mt-6 rounded-full bg-[#1C2226] px-6 py-3 font-bold text-white hover:bg-black">
            Ask for a private ride
          </button>
        </div>
      )}
    </div>
  );
}
