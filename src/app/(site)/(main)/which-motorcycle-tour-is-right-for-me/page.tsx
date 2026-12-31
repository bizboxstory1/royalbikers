import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Link from "@/components/Link";
import { CurrencySwitch, PriceFrom } from "@/components/tour/TourClient";
import { languageLinks } from "@/lib/i18n/paths";
import { SITE_URL as SITE } from "@/lib/site";
import { pricedIn, type ChooserTour } from "@/lib/tours/cards";
import { getChooserTours } from "@/lib/tours/data";
import { CURRENCIES } from "@/lib/tours/schema";
import Chooser from "./Chooser";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";
const PATH = "/which-motorcycle-tour-is-right-for-me";

const title = "Which Motorcycle Tour Is Right for Me? India, Nepal and Bhutan";
const description = "Answer four questions to find your Royal Enfield tour, or compare every Royal Bikers ride by difficulty, altitude, distance, season and price.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: SITE + PATH, languages: languageLinks(SITE, PATH) },
  openGraph: { type: "website", url: SITE + PATH, title, description, siteName: "Royal Bikers" },
};

const DIFFICULTY = { easy: "Easy", moderate: "Moderate", challenging: "Challenging", expert: "Expert" } as const;

/** Short answers worked out from the tours themselves, so they stay right when a tour changes. */
function answers(tours: ChooserTour[]) {
  const least = Math.min(...tours.map((t) => t.nights));
  const list = [
    { q: "Which tours are easiest for a first trip?", tours: tours.filter((t) => t.difficulty === "easy") },
    { q: "Which tours cross the highest passes?", tours: tours.filter((t) => (t.altFt ?? 0) >= 17000) },
    { q: "Where can I ride in December and January?", tours: tours.filter((t) => t.months.includes(12) && t.months.includes(1)) },
    { q: "Which tours are the shortest?", tours: tours.filter((t) => t.nights === least) },
  ];
  return list.filter((a) => a.tours.length > 0 && a.tours.length < tours.length);
}

export default async function WhichTourPage() {
  const tours = await getChooserTours();
  const cur = CURRENCIES.filter((c) => tours.some((t) => pricedIn(t.prices).includes(c)));
  const quick = answers(tours);
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "ItemList", name: "Royal Bikers motorcycle tours compared", itemListElement: tours.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE}/tours/${t.slug}` })) },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Tours", item: `${SITE}/tours` },
        { "@type": "ListItem", position: 3, name: "Which tour is right for me", item: SITE + PATH },
      ],
    },
  ];
  const cell = "max-lg:flex max-lg:justify-between max-lg:gap-4 max-lg:py-1.5 lg:py-5 lg:pr-6 lg:align-top";
  const tag = "shrink-0 text-[#1C2226]/70 lg:hidden";
  return (
    <div className="min-h-screen bg-[#E4E7E5] text-[#1C2226]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Chooser tours={tours}>
        <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-white/85">
          <Link href="/" className="hover:text-white">Home</Link>
          <ChevronRight className="size-3.5" />
          <Link href="/tours" className="hover:text-white">Tours</Link>
          <ChevronRight className="size-3.5" />
          <span aria-current="page">Which tour is right for me</span>
        </nav>
        <h1 className={`${display} max-w-5xl text-[clamp(2.05rem,6vw,5.5rem)] leading-[0.9]`}>Which motorcycle tour is right for me?</h1>
        <p className="mt-3 max-w-xl text-lg leading-snug text-white/85">Answer what you can. The best matches appear as you choose.</p>
      </Chooser>

      <main className={`${wrap} pb-16 sm:pb-24`}>
        <section className="border-t border-[#1C2226]/20 pt-10 sm:pt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={`${display} text-[clamp(1.8rem,4.5vw,3.8rem)] leading-[0.92]`}>All our tours side by side</h2>
            <CurrencySwitch available={cur} />
          </div>
          <table className="mt-6 w-full text-left max-lg:block">
            <thead className="max-lg:hidden">
              <tr className="border-b-2 border-[#1C2226] text-sm">
                {["Tour", "Difficulty", "Roads", "Nights", "Distance", "Highest point", "Best months", "Price per rider"].map((h) => <th key={h} scope="col" className="py-3 pr-6 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody className="max-lg:grid max-lg:gap-x-10 max-lg:sm:grid-cols-2">
              {tours.map((t) => (
                <tr key={t.slug} className="border-b border-[#1C2226]/20 max-lg:block max-lg:py-5">
                  <th scope="row" className="font-bold max-lg:mb-2 max-lg:block max-lg:text-xl lg:py-5 lg:pr-6 lg:align-top">
                    <Link href={`/tours/${t.slug}`} className="underline decoration-[#EF7F1A] decoration-2 underline-offset-4 hover:text-[#7B1E2A]">{t.name}</Link>
                  </th>
                  <td className={cell}><span className={tag}>Difficulty</span><span className="font-semibold">{DIFFICULTY[t.difficulty]}</span></td>
                  <td className={cell}><span className={tag}>Roads</span><span className="max-lg:text-right">{t.rideLevel}</span></td>
                  <td className={cell}><span className={tag}>Nights</span><span translate="no" className="tabular-nums">{t.nights}</span></td>
                  <td className={`${cell} whitespace-nowrap`}><span className={tag}>Distance</span><span className="tabular-nums">{t.distanceKm ? `${t.distanceKm.toLocaleString("en-GB")} km` : ""}</span></td>
                  <td className={`${cell} whitespace-nowrap`}><span className={tag}>Highest point</span><span className="tabular-nums">{t.altFt ? `${t.altFt.toLocaleString("en-GB")} ft` : ""}</span></td>
                  <td className={cell}><span className={tag}>Best months</span><span className="max-lg:text-right">{t.monthsText}</span></td>
                  <td className={cell}><span className={tag}>Price per rider</span><PriceFrom prices={t.prices} available={cur} className="font-bold tabular-nums" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mt-14 grid gap-8 sm:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-14">
          <h2 className={`${display} text-[clamp(1.8rem,4.5vw,3.8rem)] leading-[0.92]`}>Quick answers</h2>
          <dl>
            {quick.map((a) => (
              <div key={a.q} className="border-t border-[#1C2226]/20 py-5">
                <dt className="text-xl font-bold">{a.q}</dt>
                <dd className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                  {a.tours.map((t) => <Link key={t.slug} href={`/tours/${t.slug}`} className="underline decoration-[#EF7F1A] decoration-2 underline-offset-4">{t.name}</Link>)}
                </dd>
              </div>
            ))}
            <div className="border-t border-[#1C2226]/20 py-5">
              <dt className="text-xl font-bold">What if none of these fits?</dt>
              <dd className="mt-2">
                <span className="mr-2 text-[#1C2226]/80">We also run private tours on your own dates and route.</span>
                <Link href="/customise-my-tours" className="font-semibold underline decoration-[#EF7F1A] decoration-2 underline-offset-4">Customise my tour</Link>
              </dd>
            </div>
          </dl>
        </section>
      </main>
    </div>
  );
}
