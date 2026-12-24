/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { Saira } from "next/font/google";
import SiteMenu from "@/components/design/SiteMenu";
import TourSlider from "@/components/design/TourSlider";
import TourCategories from "@/components/design/TourCategories";
import TrackingPromo from "@/components/design/TrackingPromo";
import TestimonialCards from "@/components/design/TestimonialCards";
import { PartnersStrip, RePartnerBadge, SiteFooter } from "@/components/design/Brand";
import { Team } from "@/components/design/People";
import { Topo } from "@/components/design/Sections";
import { photos, stats } from "../data";
import { Departures, HeroSearch } from "./finder";
import { getPostCards } from "@/lib/blog/data";
import { getTeam, getTestimonials } from "@/lib/people/data";
import { getTourCards } from "@/lib/tours/data";
import { withSamples } from "@/lib/tours/cards";

export const metadata: Metadata = { title: "Home page | Royal Bikers" };

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });

const c = {
  stone: "#E4E7E5",
  graphite: "#1C2226",
  orange: "#EF7F1A",
  saffron: "#F4B223",
  oxblood: "#7B1E2A",
  spruce: "#1E3B34",
};
const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto max-w-[90rem] px-4 sm:px-8";

const nav = [["Tours", "/tours"], ["Dates", "/availability"], ["Track my tour", "#"], ["About", "#"], ["Blog", "/blog"]];

export default async function HomePreview() {
  const [cards, team, quotes, allPosts] = await Promise.all([getTourCards(), getTeam(), getTestimonials(), getPostCards()]);
  const posts = allPosts.slice(0, 3);
  const tours = withSamples(cards.tours);
  const pending = tours.filter((t) => !t.href);
  return (
    <div className={`${saira.className} min-h-screen`} style={{ background: c.stone, color: c.graphite }}>
      <style>{`
        @keyframes rb-in { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
        @keyframes rb-pulse { 0%,100% { transform: scale(1); opacity: .6 } 50% { transform: scale(1.6); opacity: 0 } }
        @media (prefers-reduced-motion: no-preference) {
          .rb-in { animation: rb-in .9s cubic-bezier(.2,.8,.2,1) both }
          .rb-pulse { transform-box: fill-box; transform-origin: center; animation: rb-pulse 2s ease-out infinite }
        }
      `}</style>

      {/* ================= HERO: video + tour search ================= */}
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden text-white" style={{ background: c.graphite }}>
        <video
          className="absolute inset-0 size-full object-cover"
          src="https://res.cloudinary.com/dnd8u5sll/video/upload/so_18,du_20,q_auto,w_1280,vc_h264,ac_none/v1797510471/hero_vog54b.mp4"
          poster={photos.hero1}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/15 to-black/75" />

        <header className={`relative z-40 flex items-center justify-between gap-6 py-5 ${wrap} w-full`}>
          <img src="/brand/logo.png" alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
          <nav className="hidden items-center gap-7 font-semibold lg:flex" aria-label="Main">
            {nav.map(([n, href]) => (
              <a key={n} href={href} className="hover:text-[#F4B223]">
                {n}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <select aria-label="Currency" className="hidden rounded-full border border-white/40 bg-transparent px-3 py-2 text-sm font-semibold sm:block [&>option]:text-black">
              <option>GBP £</option>
              <option>USD $</option>
              <option>EUR €</option>
              <option>INR ₹</option>
            </select>
            <SiteMenu />
          </div>
        </header>

        <div className={`relative z-10 flex flex-1 flex-col justify-end pb-14 sm:pb-20 ${wrap} w-full`}>
          <RePartnerBadge className="rb-in mb-5 self-start" />
          <p className="rb-in max-w-xl text-lg text-white/90">Guided Royal Enfield tours in India, Nepal and Bhutan since 2013</p>
          <h1 className={`rb-in mt-2 max-w-5xl text-[clamp(3rem,7vw,6.5rem)] leading-[0.9] ${display}`} style={{ animationDelay: ".1s" }}>
            Ride the Himalaya with people who live there
          </h1>
          <div className="rb-in mt-8" style={{ animationDelay: ".25s" }}>
            <HeroSearch tours={tours} />
          </div>
          <ul className="rb-in mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80" style={{ animationDelay: ".35s" }}>
            <li>Pay in £, $, € or ₹</li>
            <li>Founder-led rides</li>
            <li>Family can follow your ride live</li>
          </ul>
        </div>
      </section>

      {/* ================= NUMBERS ================= */}
      <section style={{ background: c.graphite, color: c.stone }}>
        <dl className={`grid grid-cols-2 gap-6 py-10 md:grid-cols-5 ${wrap}`}>
          {[...stats.slice(0, 3), { value: "5,798 m", label: "highest pass on tour, Umling La" }, stats[3]].map((s) => (
            <div key={s.label}>
              <dd className={`${display} text-5xl`} style={{ color: c.saffron }}>
                {s.value}
              </dd>
              <dt className="mt-1 text-sm text-white/60">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* ================= TOURS: 3D slider ================= */}
      <section className="overflow-hidden py-24" style={{ background: c.graphite, color: c.stone }}>
        <div className={wrap}>
          <div className="max-w-2xl">
            <h2 className={`${display} text-5xl sm:text-7xl`}>Pick your road</h2>
            <p className="mt-3 text-lg text-white/70">Guided tours across the Himalaya, the North-East and the south. Swipe through them.</p>
          </div>
          <div className="mt-6">
            <TourSlider font={display} dark tours={tours} />
          </div>
        </div>
      </section>

      {/* ================= DEPARTURES (search results) ================= */}
      <section id="departures" className="scroll-mt-4 py-24">
        <div className={wrap}>
          <Departures tours={tours} />
          {pending.length > 0 && <p className="mt-6 text-sm text-[#1C2226]/65">Dates, seats and prices are samples for: {pending.map((t) => t.name).join(", ")}.</p>}
        </div>
      </section>

      {/* ================= TOUR CATEGORIES ================= */}
      <section className="py-24">
        <div className={wrap}>
          <TourCategories look="trail" font={display} tours={tours} />
        </div>
      </section>

      {/* ================= LIVE TRACKING (3D) ================= */}
      <TrackingPromo font={display} tone="light" />

      {/* ================= WHY RIDE WITH US (bike as design element) ================= */}
      <section className="relative overflow-hidden py-24 text-white" style={{ background: c.graphite }}>
        <Topo color="#ffffff" opacity={0.09} />
        <div aria-hidden className="absolute -right-40 top-1/2 hidden h-[140%] w-[45%] -translate-y-1/2 -skew-x-[18deg] lg:block" style={{ background: c.oxblood }} />
        <img
          src="/bikes/himalayan-450.png"
          alt="Royal Enfield Himalayan 450"
          className="pointer-events-none absolute -right-10 bottom-10 hidden w-[44%] max-w-[720px] drop-shadow-[0_30px_30px_rgba(0,0,0,.5)] lg:block"
        />
        <div className={`relative ${wrap}`}>
          <h2 className={`${display} max-w-3xl text-5xl sm:text-7xl`}>Why riders come back to Royal Bikers</h2>
          <div className="mt-12 grid max-w-3xl gap-10 sm:grid-cols-2">
            <div>
              <h3 className={`${display} text-3xl`} style={{ color: c.saffron }}>
                Led by the founder
              </h3>
              <p className="mt-2 text-white/75">
                Manish Bhaskar started Royal Bikers with the first One Ride in 2013 and still leads tours himself.
              </p>
            </div>
            <div>
              <h3 className={`${display} text-3xl`} style={{ color: c.saffron }}>
                Rides that give back
              </h3>
              <p className="mt-2 text-white/75">Royal Bikers supports projects in Ladakh, like warm clothes for children in Puga and the Hanle monastery school.</p>
            </div>
            <div>
              <h3 className={`${display} text-3xl`} style={{ color: c.saffron }}>
                Easy from the UK
              </h3>
              <p className="mt-2 text-white/75">See prices and pay in pounds. Read our guides on flights, visas and what&apos;s included before you book.</p>
            </div>
            <div>
              <h3 className={`${display} text-3xl`} style={{ color: c.saffron }}>
                1,450+ riders so far
              </h3>
              <p className="mt-2 text-white/75">Over 1,24,000 km ridden together across India, Nepal and Bhutan.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= TEAM ================= */}
      <Team variant="trail" team={team} font={display} />

      {/* ================= TESTIMONIALS: stacked 3D cards ================= */}
      {quotes.length > 0 && <section className="overflow-hidden py-24">
        <div className={`grid items-center gap-16 lg:grid-cols-2 ${wrap}`}>
          <div>
            <h2 className={`${display} text-5xl sm:text-7xl`}>From riders who did it</h2>
            <p className="mt-4 max-w-md text-lg text-[#1C2226]/70">
              Over 1,450 riders have ridden with Royal Bikers since 2013. Swipe the cards to read a few of them.
            </p>
          </div>
          <div className="flex justify-center lg:justify-end lg:pr-10">
            <TestimonialCards font={display} quotes={quotes} />
          </div>
        </div>
      </section>}

      {/* ================= PARTNERS ================= */}
      <PartnersStrip font={display} />

      {/* ================= BLOG: one lead story, two beside it ================= */}
      {posts.length > 0 && <section className="py-24">
        <div className={wrap}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={`${display} text-5xl sm:text-7xl`}>Plan your ride</h2>
            <Link href="/blog" className="font-semibold underline decoration-[#EF7F1A] decoration-2 underline-offset-8">
              All articles
            </Link>
          </div>
          <ul className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            {posts.map((p, i) => (
              <li key={p.id} className={i === 0 ? "lg:row-span-2" : ""}>
                <a href={`/blog/${p.slug}`} className={`group grid h-full gap-4 ${i === 0 ? "" : "sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-center"}`}>
                  <div className={`overflow-hidden rounded-2xl ${i === 0 ? "aspect-[16/10]" : "aspect-[16/10] sm:aspect-[4/3]"}`}>
                    <img src={p.image} alt="" className="size-full object-cover transition duration-700 group-hover:scale-105" />
                  </div>
                  <div>
                    <h3 className={`font-bold leading-snug group-hover:text-[#7B1E2A] ${i === 0 ? "text-2xl sm:text-3xl" : "text-lg"}`}>{p.title}</h3>
                    <p className="mt-3 inline-flex items-center gap-2 font-semibold text-[#7B1E2A]">
                      Read the guide <span aria-hidden className="transition group-hover:translate-x-1">›</span>
                    </p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>}

      <SiteFooter font={display} tours={tours} />
    </div>
  );
}
