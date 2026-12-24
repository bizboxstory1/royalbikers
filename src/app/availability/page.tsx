/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Saira } from "next/font/google";
import { ChevronRight } from "lucide-react";
import SiteMenu from "@/components/design/SiteMenu";
import { SiteFooter } from "@/components/design/Brand";
import { getAvailability, getTourCards } from "@/lib/tours/data";
import { withSamples } from "@/lib/tours/cards";
import Checker, { CheckerView } from "./Checker";
import { onlineBooking } from "@/lib/payments/settings";
import { SITE_URL as SITE } from "@/lib/site";

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });
const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";

const title = "Tour Dates and Availability | Royal Bikers";
const description = "Pick a motorcycle tour and a date to see the seats left. If no ride starts that day, you get the closest dates that do.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE}/availability` },
  openGraph: { type: "website", url: `${SITE}/availability`, title, description, siteName: "Royal Bikers" },
};

export default async function AvailabilityPage() {
  const [rides, { tours }, online] = await Promise.all([getAvailability(), getTourCards(), onlineBooking().catch(() => false)]);
  const data = { ...rides, online };
  return (
    <div className={`${saira.className} min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <section className="bg-[#1C2226] pb-40 text-white sm:pb-44">
        <header className={`${wrap} relative z-40 flex items-center justify-between gap-6 py-5`}>
          <a href="/design/home">
            <img src="/brand/logo.png" alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
          </a>
          <SiteMenu />
        </header>
        <div className={`${wrap} pt-6 sm:pt-12`}>
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-white/75">
            <a href="/design/home" className="hover:text-white">Home</a>
            <ChevronRight className="size-3.5" />
            <Link href="/tours" className="hover:text-white">Tours</Link>
            <ChevronRight className="size-3.5" />
            <span aria-current="page">Availability</span>
          </nav>
          <h1 className={`${display} text-[clamp(2.9rem,7vw,6rem)] leading-[0.88]`}>When can you ride?</h1>
          <p className="mt-3 max-w-xl text-lg leading-snug text-white/80 sm:mt-4">Choose a tour and the day you want to start. You will see the seats left, or the closest dates if nothing leaves that day.</p>
        </div>
      </section>
      <main className={`${wrap} -mt-32 pb-16 sm:-mt-36 sm:pb-24`}>
        <Suspense fallback={<CheckerView {...data} query={{ tour: "", date: "", riders: 1 }} />}>
          <Checker {...data} />
        </Suspense>
      </main>
      <SiteFooter font={display} tours={withSamples(tours)} />
    </div>
  );
}
