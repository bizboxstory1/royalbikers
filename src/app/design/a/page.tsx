import Image from "@/components/Image";
import type { Metadata } from "next";
import { Saira } from "next/font/google";
import SiteMenu from "@/components/design/SiteMenu";
import TourCategories from "@/components/design/TourCategories";
import TrackingPromo from "@/components/design/TrackingPromo";
import { PartnersStrip, RePartnerBadge, SiteFooter } from "@/components/design/Brand";
import { Team } from "@/components/design/People";
import { QuoteSpotlight } from "@/components/design/SectionsClient";
import { getTeam, getTestimonials } from "@/lib/people/data";
import { photos, stats, tours } from "../data";
import { Departures, HeroSearch } from "../home/finder";

export const metadata: Metadata = { title: "Direction A: Livery | Royal Bikers" };

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], variable: "--font-saira" });

/* Palette taken from the logo and the Himalayan tank livery */
const c = {
  stone: "#E4E7E5",
  graphite: "#1C2226",
  orange: "#EF7F1A",
  saffron: "#F4B223",
  oxblood: "#7B1E2A",
};

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto max-w-[90rem] px-4 sm:px-8";

export default async function DirectionA() {
  const [team, quotes] = await Promise.all([getTeam(), getTestimonials()]);
  return (
    <div className={`${saira.className} min-h-screen`} style={{ background: c.stone, color: c.graphite }}>
      <style>{`
        @keyframes a-in { from { clip-path: polygon(100% 0, 100% 0, 100% 100%, 100% 100%) } to { clip-path: polygon(30% 0, 100% 0, 100% 100%, 0 100%) } }
        @keyframes a-ride { from { transform: translateX(40vw); opacity: 0 } to { transform: none; opacity: 1 } }
        .a-panel { clip-path: polygon(30% 0, 100% 0, 100% 100%, 0 100%) }
        @media (prefers-reduced-motion: no-preference) {
          .a-panel { animation: a-in 1.1s cubic-bezier(.7,0,.2,1) both }
          .a-ride { animation: a-ride 1.2s .3s cubic-bezier(.2,.8,.2,1) both }
        }
      `}</style>

      {/* ============ HERO: slanted video panel + search ============ */}
      <section className="relative min-h-[100svh] overflow-hidden">
        {/* video: slanted panel on desktop, full-bleed on phones */}
        <div className="a-panel absolute inset-y-0 right-0 w-full max-md:[clip-path:none] md:w-[64%]" style={{ background: c.graphite }}>
          <video className="size-full object-cover" src="https://res.cloudinary.com/dnd8u5sll/video/upload/so_18,du_20,q_auto,w_1280,vc_h264,ac_none/v1797510471/hero_vog54b.mp4" poster={photos.hero1} autoPlay muted loop playsInline preload="metadata" aria-hidden />
          <div className="absolute inset-0 bg-[#E4E7E5]/75 md:bg-transparent" />
        </div>

        <header className={`relative z-40 flex items-center justify-between py-5 ${wrap}`}>
          <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
          <div className="flex items-center gap-3">
            <SiteMenu trigger="dark" />
          </div>
        </header>

        <div className={`relative z-10 flex min-h-[calc(100svh-88px)] flex-col justify-center pb-16 ${wrap}`}>
          <RePartnerBadge tone="light" className="mb-6 self-start" />
          <p className="max-w-sm text-lg font-semibold">Guided Royal Enfield tours in India, Nepal and Bhutan since 2013</p>
          <h1 className={`${display} mt-3 max-w-[10ch] text-[clamp(3.5rem,9vw,8.5rem)] leading-[0.86]`}>Ride the Himalaya with us</h1>
          <div className="mt-10 max-w-3xl">
            <HeroSearch />
          </div>
        </div>

        {/* one bike, used as a design element at the edge of the panel */}
        <Image
          src="/bikes/himalayan-450.png" width={700} height={450}
          alt=""
          className="a-ride pointer-events-none absolute -bottom-4 right-[-4%] z-10 hidden w-[min(560px,38vw)] drop-shadow-[0_24px_24px_rgba(0,0,0,.45)] lg:block"
        />
      </section>

      {/* ============ DEPARTURES ============ */}
      <section id="departures" className="scroll-mt-4 py-24">
        <div className={wrap}>
          <Departures layout="tickets" />
          <p className="mt-6 text-sm text-[#1C2226]/50">Dates, seats and prices on this preview are sample data.</p>
        </div>
      </section>

      {/* ============ TOUR CATEGORIES ============ */}
      <section className="pb-24">
        <div className={wrap}>
          <TourCategories look="livery" font={display} />
        </div>
      </section>

      {/* ============ TOURS as livery rows ============ */}
      <section id="tours" className="py-24" style={{ background: c.graphite, color: c.stone }}>
        <div className={wrap}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={`${display} text-6xl sm:text-8xl`}>Pick your road</h2>
            <a href="#" className="font-semibold underline decoration-[#EF7F1A] decoration-2 underline-offset-8">
              All tours and dates
            </a>
          </div>
          <ul className="rb-rail mt-14">
            {tours.map((t) => (
              <li key={t.slug} className="border-t border-white/15 last:border-b">
                <a href="#" className="group grid items-center gap-x-8 gap-y-3 py-6 md:grid-cols-[220px_1fr_auto]">
                  <div className="aspect-[16/9] overflow-hidden" style={{ clipPath: "polygon(12% 0,100% 0,88% 100%,0 100%)" }}>
                    <Image src={t.image} width={900} height={675} sizes="(min-width: 640px) 320px, 45vw" alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div>
                    <h3 className={`${display} text-4xl transition-colors group-hover:text-[#EF7F1A] sm:text-5xl`}>{t.name}</h3>
                    <p className="mt-1 text-white/60">{t.places}</p>
                  </div>
                  <p className="text-lg">
                    <span className={`${display} text-5xl`} style={{ color: c.saffron }}>
                      {t.nights}
                    </span>{" "}
                    nights
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ TEAM ============ */}
      <Team variant="livery" font={display} team={team} />

      {/* ============ LIVE TRACKING (3D) ============ */}
      <TrackingPromo font={display} tone="light" flip />

      {/* ============ TESTIMONIAL with the 750 ============ */}
      {quotes.length > 0 && <section className="relative overflow-hidden py-24">
        <div className={`grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] ${wrap}`}>
          <div>
            <h2 className={`${display} text-6xl sm:text-8xl`}>Riders say it best</h2>
            <div className="mt-10">
              <QuoteSpotlight font={display} quotes={quotes} />
            </div>
          </div>
          <div className="relative">
            <div aria-hidden className="absolute inset-x-6 bottom-6 h-1/2 -skew-x-[18deg]" style={{ background: c.orange }} />
            <Image src="/bikes/himalayan-750.png" width={700} height={450} alt="Royal Enfield Himalayan 750" className="relative w-full" />
          </div>
        </div>
      </section>}

      {/* ============ PARTNERS ============ */}
      <PartnersStrip font={display} layout="grid" />

      {/* ============ NUMBERS ============ */}
      <section className="py-16 text-white" style={{ background: c.oxblood }}>
        <dl className={`grid grid-cols-2 gap-8 md:grid-cols-4 ${wrap}`}>
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-white/70">{s.label}</dt>
              <dd className={`${display} text-6xl`} style={{ color: c.saffron }}>
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <SiteFooter font={display} look="slant" />
    </div>
  );
}
