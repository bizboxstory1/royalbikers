/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Suspense } from "react";
import { Saira } from "next/font/google";
import { ChevronRight } from "lucide-react";
import SiteMenu from "@/components/design/SiteMenu";
import { SiteFooter } from "@/components/design/Brand";
import { getTourCards } from "@/lib/tours/data";
import { withSamples } from "@/lib/tours/cards";
import TourFinder, { TourList } from "./TourFinder";

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });
const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://royalbikers.com";

const title = "Motorcycle Tours in India, Nepal and Bhutan | Royal Bikers";
const description = "Guided Royal Enfield tours with dates, prices and seats left. Filter by destination, month and the kind of riding you like.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE}/tours` },
  openGraph: { type: "website", url: `${SITE}/tours`, title, description, siteName: "Royal Bikers" },
};

export default async function ToursPage() {
  const { tours, categories } = await getTourCards();
  const cover = tours.find((t) => t.image)?.image.replace("c_fill,w_900", "c_fill,g_auto,w_2000");
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "ItemList", itemListElement: tours.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE}/tours/${t.slug}` })) },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Tours", item: `${SITE}/tours` },
      ],
    },
  ];
  return (
    <div className={`${saira.className} min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden bg-[#1C2226] text-white">
        {cover && <img src={cover} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/25 to-black/75" />
        <header className={`${wrap} relative z-40 flex items-center justify-between gap-6 py-5`}>
          <a href="/design/home">
            <img src="/brand/logo.png" alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
          </a>
          <SiteMenu />
        </header>
        <div className={`${wrap} relative z-10 pb-10 pt-14 sm:pb-16 sm:pt-32`}>
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-white/85">
            <a href="/design/home" className="hover:text-white">Home</a>
            <ChevronRight className="size-3.5" />
            <span aria-current="page">Tours</span>
          </nav>
          <h1 className={`${display} max-w-4xl text-[clamp(2.9rem,7vw,6.5rem)] leading-[0.88]`}>Pick your road</h1>
          <p className="mt-3 max-w-xl text-lg leading-snug text-white/90 sm:mt-5 sm:text-xl">Guided Royal Enfield tours in India, Nepal and Bhutan. Choose by month, by place or by the kind of riding you like.</p>
        </div>
      </section>

      <main className={`${wrap} py-10 sm:py-16`}>
        <Suspense fallback={<TourList tours={tours} categories={categories} filters={{ type: "", where: "", when: "" }} />}>
          <TourFinder tours={tours} categories={categories} />
        </Suspense>
      </main>

      <SiteFooter font={display} tours={withSamples(tours)} />
    </div>
  );
}
