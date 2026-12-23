import { getTeam, getTestimonials } from "@/lib/people/data";
import type { Metadata } from "next";
import { Archivo, Newsreader } from "next/font/google";
import TourCategories from "@/components/design/TourCategories";
import TrackingPromo from "@/components/design/TrackingPromo";
import { PartnersStrip, RePartnerBadge, SiteFooter } from "@/components/design/Brand";
import { RiderQuotes, Team } from "@/components/design/People";
import { GlassHeader, Topo, TourAtlas } from "@/components/design/Sections";
import { photos, stats } from "../data";
import { Departures, HeroSearch } from "../home/finder";

export const metadata: Metadata = { title: "Direction B: Survey map | Royal Bikers" };

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-news" });

/* Palette from Himalayan survey sheets: spruce, glacier, lichen, with the logo orange as the route colour */
const c = {
  spruce: "#1E3B34",
  ink: "#13201C",
  glacier: "#D9E2E1",
  snow: "#F4F7F6",
  lichen: "#93A89B",
  route: "#EF7F1A",
};

const wide = "font-[family-name:var(--font-archivo)] [font-stretch:125%] font-extrabold tracking-[-0.02em]";
const serif = "font-[family-name:var(--font-news)]";

export default async function DirectionB() {
  const [team, quotes] = await Promise.all([getTeam(), getTestimonials()]);
  return (
    <div className={`${archivo.variable} ${newsreader.variable} ${serif} min-h-screen`} style={{ background: c.snow, color: c.ink }}>
      {/* Hero: clean video + search */}
      <section className="relative min-h-[100svh] overflow-hidden text-white" style={{ background: c.ink }}>
        <video className="absolute inset-0 size-full object-cover opacity-60" src="https://res.cloudinary.com/dnd8u5sll/video/upload/so_18,du_20,q_auto,w_1280,vc_h264,ac_none/v1797510471/hero_vog54b.mp4" poster={photos.hero1} autoPlay muted loop playsInline preload="metadata" aria-hidden />
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${c.ink}cc 0%, transparent 35%, transparent 55%, ${c.ink} 100%)` }} />

        <GlassHeader />

        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-4 pb-16 pt-32 sm:px-8">
          <RePartnerBadge className="mb-5 self-start" />
          <p className="max-w-xl text-xl text-white/85">Guided Royal Enfield tours in India, Nepal and Bhutan since 2013</p>
          <h1 className={`${wide} mt-3 max-w-4xl text-[clamp(2.6rem,6vw,5.6rem)] leading-[0.95]`}>Every road mapped. Every pass ridden.</h1>
          <div className="mt-8 font-[family-name:var(--font-archivo)]">
            <HeroSearch />
          </div>
        </div>
      </section>

      {/* Departures (search results) */}
      <section id="departures" className="relative scroll-mt-4 overflow-hidden py-24" style={{ background: c.glacier }}>
        <Topo color={c.spruce} opacity={0.16} />
        <div className="relative mx-auto max-w-7xl px-4 font-[family-name:var(--font-archivo)] sm:px-8">
          <Departures font={`${wide} [font-stretch:110%]`} layout="list" />
          <p className="mt-6 text-sm text-[#13201C]/50">Dates, seats and prices on this preview are sample data.</p>
        </div>
      </section>

      {/* Tour categories, over contour lines */}
      <section className="relative overflow-hidden py-24" style={{ background: c.glacier }}>
        <Topo color={c.spruce} opacity={0.12} />
        <div className="relative mx-auto max-w-7xl px-4 font-[family-name:var(--font-archivo)] sm:px-8">
          <TourCategories look="survey" font={`${wide} [font-stretch:110%]`} />
        </div>
      </section>

      {/* Tours */}
      <section id="tours" className="relative overflow-hidden py-24" style={{ background: c.snow }}>
        <Topo color={c.spruce} opacity={0.1} />
        <div className="relative mx-auto max-w-7xl px-4 font-[family-name:var(--font-archivo)] sm:px-8">
          <h2 className={`${wide} text-4xl sm:text-6xl`}>Where we ride</h2>
          <p className={`${serif} mt-3 max-w-xl text-xl text-[#13201C]/70`}>Seven guided tours, from the high passes of Ladakh to the backwaters of Kerala.</p>
          <TourAtlas font={`${wide} [font-stretch:110%]`} />
        </div>
      </section>

      {/* Live tracking (3D) */}
      <div className="font-[family-name:var(--font-archivo)]">
        <TrackingPromo font={`${wide} [font-stretch:110%]`} tone="spruce" backdrop={<Topo color="#ffffff" opacity={0.1} />} />
      </div>

      {/* Riders, with photos */}
      <div className="font-[family-name:var(--font-archivo)]">
        <RiderQuotes quotes={quotes} font={`${wide} [font-stretch:110%]`} />
        <Team variant="survey" team={team} font={`${wide} [font-stretch:110%]`} />
        <PartnersStrip font={`${wide} [font-stretch:110%]`} layout="grid" />
      </div>

      <section className="py-14" style={{ background: c.spruce, color: c.glacier }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className={`${wide} text-4xl text-white`}>{s.value}</dd>
                <dt className="mt-1 text-white/60">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <div className="font-[family-name:var(--font-archivo)]">
        <SiteFooter font={`${wide} [font-stretch:110%]`} tone="spruce" look="topo" backdrop={<Topo color="#ffffff" opacity={0.07} />} />
      </div>
    </div>
  );
}
