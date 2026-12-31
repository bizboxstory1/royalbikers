import { businessLd } from "@/lib/blog/jsonld";
import { getContact } from "@/lib/contact/data";
import { languageLinks } from "@/lib/i18n/paths";
import { SITE_URL as SITE } from "@/lib/site";
import HeroVideo from "@/components/design/HeroVideo";
import Image from "@/components/Image";
import type { Metadata } from "next";
import Link from "@/components/Link";
import TourSlider from "@/components/design/TourSlider";
import TourCategories from "@/components/design/TourCategories";
import TrackingPromo from "@/components/design/TrackingPromo";
import TestimonialCards from "@/components/design/TestimonialCards";
import { PartnersStrip, RePartnerBadge } from "@/components/design/Brand";
import { Team } from "@/components/design/People";
import { Topo } from "@/components/design/Sections";
import { photos, stats } from "@/app/design/data";
import { Departures, HeroSearch } from "@/app/design/home/finder";
import { getPostCards } from "@/lib/blog/data";
import { getTeam, getTestimonials } from "@/lib/people/data";
import { getTourCards } from "@/lib/tours/data";
import { withSamples } from "@/lib/tours/cards";

const title = "Royal Enfield Motorcycle Tours in India, Nepal and Bhutan | Royal Bikers";
const description = "Guided Royal Enfield tours through Ladakh, Spiti, Rajasthan, Kerala, Nepal and Bhutan since 2013. See dates, prices and seats left, with a team in the UK and India.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE}/`, languages: languageLinks(SITE, "/") },
  openGraph: { type: "website", url: `${SITE}/`, title, description, siteName: "Royal Bikers" },
};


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

export default async function HomePreview() {
  const [cards, team, quotes, allPosts, contact] = await Promise.all([getTourCards(), getTeam(), getTestimonials(), getPostCards(), getContact()]);
  const jsonLd = { "@context": "https://schema.org", "@graph": [businessLd(SITE, contact), { "@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: "Royal Bikers", publisher: { "@id": `${SITE}/#business` } }] };
  const posts = allPosts.slice(0, 3);
  const tours = withSamples(cards.tours);
  const pending = tours.filter((t) => !t.href);
  return (
    <div className="min-h-screen" style={{ background: c.stone, color: c.graphite }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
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
        <HeroVideo poster={photos.hero1} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/0 via-45% to-black/75" />


        <div className={`relative z-10 flex flex-1 flex-col justify-end pb-[5.5rem] pt-24 sm:pb-10 ${wrap} w-full`}>
          <RePartnerBadge className="rb-in mb-1.5 origin-left self-start scale-[.72] sm:mb-2 sm:scale-[.8]" />
          <p className="rb-in max-w-xl text-sm text-white [text-shadow:0_1px_8px_rgba(0,0,0,.7)] max-sm:order-1 max-sm:mt-2 sm:text-base">Guided Royal Enfield tours in India, Nepal and Bhutan since 2013</p>
          <h1 className={`rb-in max-w-4xl [text-shadow:0_2px_14px_rgba(0,0,0,.45)] text-[clamp(2.1rem,4.4vw,4.25rem)] leading-[0.95] sm:mt-1.5 ${display}`} style={{ animationDelay: ".1s" }}>
            Ride the Himalaya with people who live there
          </h1>
          <div className="rb-in mt-4 max-sm:order-2 sm:mt-5" style={{ animationDelay: ".25s" }}>
            <HeroSearch tours={tours} />
          </div>
          <ul className="rb-in mt-4 flex flex-wrap max-sm:hidden gap-x-6 gap-y-2 text-sm text-white/80" style={{ animationDelay: ".35s" }}>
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
      <section className="overflow-hidden py-14 sm:py-24" style={{ background: c.graphite, color: c.stone }}>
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
      <section id="departures" className="scroll-mt-4 py-14 sm:py-24">
        <div className={wrap}>
          <Departures tours={tours} />
          {pending.length > 0 && <p className="mt-6 text-sm text-[#1C2226]/65">Dates, seats and prices are samples for: {pending.map((t) => t.name).join(", ")}.</p>}
        </div>
      </section>

      {/* ================= TOUR CATEGORIES ================= */}
      <section className="py-14 sm:py-24">
        <div className={wrap}>
          <TourCategories look="trail" font={display} tours={tours} />
        </div>
      </section>

      {/* ================= LIVE TRACKING (3D) ================= */}
      <div id="track">
        <TrackingPromo font={display} tone="light" />
      </div>

      {/* ================= WHY RIDE WITH US (bike as design element) ================= */}
      <section className="relative overflow-hidden py-14 sm:py-24 text-white" style={{ background: c.graphite }}>
        <Topo color="#ffffff" opacity={0.09} />
        <div aria-hidden className="absolute -right-40 top-1/2 hidden h-[140%] w-[45%] -translate-y-1/2 -skew-x-[18deg] lg:block" style={{ background: c.oxblood }} />
        <Image
          src="/bikes/himalayan-450.png" width={700} height={450}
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
      <div id="team">
        <Team variant="trail" team={team} font={display} />
      </div>

      {/* ================= TESTIMONIALS: stacked 3D cards ================= */}
      {quotes.length > 0 && <section className="overflow-hidden py-14 sm:py-24">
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
      {posts.length > 0 && <section className="py-14 sm:py-24">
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
                <Link href={`/blog/${p.slug}`} className={`group grid h-full gap-4 ${i === 0 ? "" : "sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-center"}`}>
                  <div className={`overflow-hidden rounded-2xl ${i === 0 ? "aspect-[16/10]" : "aspect-[16/10] sm:aspect-[4/3]"}`}>
                    <Image src={p.image} width={900} height={675} sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 640px) 240px, 100vw"} alt="" className="size-full object-cover transition duration-700 group-hover:scale-105" />
                  </div>
                  <div>
                    <h3 className={`font-bold leading-snug group-hover:text-[#7B1E2A] ${i === 0 ? "text-2xl sm:text-3xl" : "text-lg"}`}>{p.title}</h3>
                    <p className="mt-3 inline-flex items-center gap-2 font-semibold text-[#7B1E2A]">
                      Read the guide <span aria-hidden className="transition group-hover:translate-x-1">›</span>
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>}

    </div>
  );
}
