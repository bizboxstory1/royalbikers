import Image from "@/components/Image";
import { getTeam, getTestimonials } from "@/lib/people/data";
import type { Metadata } from "next";
import { Big_Shoulders, Hanken_Grotesk } from "next/font/google";
import SiteMenu from "@/components/design/SiteMenu";
import TourCategories from "@/components/design/TourCategories";
import TrackingPromo from "@/components/design/TrackingPromo";
import { PartnersStrip, RePartnerBadge, SiteFooter } from "@/components/design/Brand";
import { Team } from "@/components/design/People";
import { QuoteMarquee } from "@/components/design/Sections";
import { TourHoverList } from "@/components/design/SectionsClient";
import { photos, stats } from "../data";
import { Departures, HeroSearch } from "../home/finder";

export const metadata: Metadata = { title: "Direction C: Night ride | Royal Bikers" };

const shoulders = Big_Shoulders({ subsets: ["latin"], variable: "--font-shoulders" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });

const big = "font-[family-name:var(--font-shoulders)] font-black uppercase leading-[0.85]";
const orange = "#EF7F1A";

export default async function DirectionC() {
  const [team, quotes] = await Promise.all([getTeam(), getTestimonials()]);
  return (
    <div className={`${shoulders.variable} ${hanken.variable} min-h-screen bg-black font-[family-name:var(--font-hanken)] text-[#F2F2F2]`}>
      <style>{`
        @keyframes c-rise { from { transform: translateY(105%) } to { transform: none } }
        @keyframes c-dim { from { opacity: 1 } to { opacity: .5 } }
        @media (prefers-reduced-motion: no-preference) {
          .c-line > span { display: inline-block; animation: c-rise 1s cubic-bezier(.2,.8,.2,1) both }
          .c-line:nth-child(2) > span { animation-delay: .12s }
          .c-line:nth-child(3) > span { animation-delay: .24s }
          .c-photo { animation: c-dim 1.6s ease-out both }
        }
      `}</style>

      {/* Hero */}
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
        <video className="c-photo absolute inset-0 size-full object-cover opacity-50" src="https://res.cloudinary.com/dnd8u5sll/video/upload/so_18,du_20,q_auto,w_1280,vc_h264,ac_none/v1797510471/hero_vog54b.mp4" poster={photos.hero3} autoPlay muted loop playsInline preload="metadata" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-black/60" />

        <header className="relative z-40 flex items-center justify-between px-4 py-5 sm:px-8">
          <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
          <SiteMenu />
        </header>

        <div className="relative z-10 mt-auto px-4 pb-12 sm:px-8">
          <RePartnerBadge className="mb-6" />
          <h1 className={`${big} text-[clamp(3.6rem,10vw,9.5rem)]`}>
            <span className="c-line block overflow-hidden"><span>Ride to</span></span>
            <span className="c-line block overflow-hidden"><span style={{ color: orange }}>19,024 ft.</span></span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-white/75">
            Guided Royal Enfield tours to Umling La, the highest motorable pass in the world, and across Ladakh, Spiti, Nepal and Bhutan.
          </p>
          <div className="mt-8">
            <HeroSearch />
          </div>
        </div>
      </section>

      {/* Departures (search results) */}
      <section id="departures" className="scroll-mt-4 px-4 py-20 sm:px-8">
        <Departures font={`${big} normal-case`} dark />
        <p className="mt-6 text-sm text-white/40">Dates, seats and prices on this preview are sample data.</p>
      </section>

      {/* Tour categories */}
      <section className="px-4 py-20 sm:px-8">
        <TourCategories look="night" font={`${big} normal-case`} />
      </section>

      {/* One bike as a design element */}
      <section className="relative overflow-hidden px-4 py-16 sm:px-8">
        <p className={`${big} pointer-events-none absolute inset-x-0 bottom-10 select-none text-center text-[22vw] leading-none text-white/[0.06]`} aria-hidden>
          Himalayan
        </p>
        <Image src="/bikes/himalayan-750.png" width={700} height={450} alt="Royal Enfield Himalayan 750" className="relative mx-auto w-[min(760px,80vw)]" />
      </section>

      {/* Tours: 3D slider */}
      <section id="tours" className="overflow-hidden px-4 py-20 sm:px-8">
        <h2 className={`${big} text-6xl sm:text-8xl`}>Tours</h2>
        <div className="mt-10">
          <TourHoverList font={`${big} normal-case`} />
        </div>
      </section>

      {/* Live tracking (3D) */}
      <TrackingPromo font={`${big} normal-case`} tone="dark" />

      {/* Riders, with photos */}
      <QuoteMarquee quotes={quotes} font={big} />

      {/* Team */}
      <Team variant="night" team={team} font={big} />

      {/* Partners */}
      <PartnersStrip font={big} tone="dark" />

      <section className="border-t border-white/10 px-4 py-14 sm:px-8">
        <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className={`${big} text-6xl`}>{s.value}</dd>
              <dt className="mt-2 text-white/50">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>
      <SiteFooter font={big} tone="black" look="wordmark" />
    </div>
  );
}
