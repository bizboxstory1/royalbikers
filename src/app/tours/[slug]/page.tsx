/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Saira } from "next/font/google";
import { Check, ChevronRight, Minus } from "lucide-react";
import SiteMenu from "@/components/design/SiteMenu";
import { RePartnerBadge, SiteFooter } from "@/components/design/Brand";
import RouteExperience from "@/components/tour/RouteExperience";
import { BookingBar, CurrencySwitch, Dates, Depth, EnquireButton, Gallery, PriceFrom, PriceTable, type Cur } from "@/components/tour/TourClient";
import { getPublishedTour, listCategoriesCached, listPublishedSlugs, listPublishedTours } from "@/lib/tours/data";
import { CURRENCIES, DESTINATIONS, MONTHS } from "@/lib/tours/schema";
import type { Pt } from "@/lib/map/route";

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });
const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://royalbikers.com";

const cld = (url: string, t: string) => (url.includes("res.cloudinary.com") ? url.replace("/upload/", `/upload/${t}/`) : url);
const strip = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const monthsText = (m: number[]) => {
  if (!m.length) return "";
  const contiguous = m.every((v, i) => i === 0 || v === m[i - 1] + 1);
  return contiguous && m.length > 2 ? `${MONTHS[m[0] - 1]} to ${MONTHS[m.at(-1)! - 1]}` : m.map((x) => MONTHS[x - 1]).join(", ");
};

export async function generateStaticParams() {
  const slugs = await listPublishedSlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/tours/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getPublishedTour(slug).catch(() => null);
  if (!t) return { title: "Tour not found | Royal Bikers" };
  const title = t.seo.metaTitle || `${t.title} | Royal Bikers`;
  const description = t.seo.metaDescription || t.summary || strip(t.overview).slice(0, 158);
  const img = t.seo.ogImage?.url ?? t.hero?.url;
  const url = t.seo.canonical || `${SITE}/tours/${t.slug}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: t.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: { type: "website", url, title, description, siteName: "Royal Bikers", images: img ? [{ url: cld(img, "f_jpg,q_auto,c_fill,w_1200,h_630"), width: 1200, height: 630, alt: t.title }] : undefined },
    twitter: { card: "summary_large_image", title, description },
  };
}

/* The page shell shows at once; the tour itself streams in, so links between tours stay instant. */
export default function TourPage({ params }: PageProps<"/tours/[slug]">) {
  return (
    <div id="top" className={`${saira.className} min-h-screen bg-[#E4E7E5] text-[#1C2226]`}>
      <Suspense fallback={<HeroSkeleton />}>
        <Tour params={params} />
      </Suspense>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <section className="flex min-h-[88svh] flex-col bg-[#1C2226]">
      <div className={`${wrap} py-5`}>
        <img src="/brand/logo.png" alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
      </div>
      <div className={`${wrap} mt-auto pb-12`}>
        <div className="h-20 max-w-3xl animate-pulse rounded-2xl bg-white/10" />
        <div className="mt-5 h-6 max-w-xl animate-pulse rounded-full bg-white/10" />
      </div>
    </section>
  );
}

async function Tour({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getPublishedTour(slug).catch(() => null);
  if (!t) notFound();
  const [all, cats] = await Promise.all([listPublishedTours().catch(() => []), listCategoriesCached().catch(() => [])]);

  const available = CURRENCIES.filter((c) => t.prices.rider[c] != null) as Cur[];
  // past and cancelled dates are already left out by getPublishedTour
  const deps = t.departures
    .filter((d) => d.status !== "cancelled")
    .map((d) => ({ id: d._id ?? d.startDate, startDate: d.startDate, endDate: d.endDate, status: d.status, seatsLeft: Math.max(0, d.totalSeats - d.bookedSeats) }));
  const next = deps.find((d) => d.status !== "sold_out" && d.seatsLeft > 0);
  const nextText = next ? new Date(`${next.startDate}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : null;
  const dest = DESTINATIONS.find((d) => d.key === t.destination)?.name ?? "";
  const catNames = cats.filter((c) => t.categories.includes(c.id)).map((c) => c.name);
  const related = all.filter((x) => x.slug !== t.slug).sort((a, b) => Number(b.destination === t.destination) - Number(a.destination === t.destination)).slice(0, 3);
  const line = t.route.line as Pt[];
  const photos = t.gallery.length ? t.gallery : t.hero ? [t.hero] : [];
  const priceRows = [
    { label: "Rider", hint: "On your own Royal Enfield", money: t.prices.rider },
    { label: "Pillion", hint: "Riding behind someone", money: t.prices.pillion },
    { label: "Seat in the support vehicle", hint: "For partners who'd rather not ride", money: t.prices.seat },
    { label: "Single room", hint: "Extra, for a room of your own", money: t.prices.singleRoom },
  ];

  const facts = [
    { k: "Length", v: `${t.nights + 1} days`, s: `${t.nights} nights` },
    t.distanceKm ? { k: "Distance", v: `${t.distanceKm.toLocaleString("en-GB")} km`, s: `${Math.round(t.distanceKm * 0.621).toLocaleString("en-GB")} miles` } : null,
    t.maxAltitudeFt ? { k: "Highest point", v: `${t.maxAltitudeFt.toLocaleString("en-GB")} ft`, s: `${Math.round(t.maxAltitudeFt / 3.28084).toLocaleString("en-GB")} m` } : null,
    t.startPoint ? { k: "Starts and ends", v: t.startPoint === t.endPoint || !t.endPoint ? t.startPoint : `${t.startPoint} to ${t.endPoint}`, s: dest } : null,
    t.bestMonths.length ? { k: "Best time", v: monthsText(t.bestMonths), s: "" } : null,
  ].filter(Boolean) as { k: string; v: string; s: string }[];

  // structured data for Google
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: t.title,
      description: t.seo.metaDescription || t.summary,
      url: `${SITE}/tours/${t.slug}`,
      image: photos.slice(0, 5).map((p) => cld(p.url, "f_jpg,q_auto,w_1200")),
      touristType: "Motorcycle touring",
      provider: { "@type": "TravelAgency", name: "Royal Bikers", url: SITE },
      itinerary: { "@type": "ItemList", numberOfItems: t.itinerary.length, itemListElement: t.itinerary.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: `Day ${i + 1}: ${d.title}`, description: strip(d.description).slice(0, 300) })) },
      offers: available.length
        ? deps.slice(0, 10).map((d) => ({
            "@type": "Offer",
            price: t.prices.rider[available[0]],
            priceCurrency: available[0],
            availability: d.seatsLeft > 0 && d.status !== "sold_out" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
            url: `${SITE}/tours/${t.slug}#dates`,
            itemOffered: { "@type": "Trip", name: t.title, departureTime: d.startDate, arrivalTime: d.endDate },
          }))
        : undefined,
    },
    t.faqs.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) } : null,
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Tours", item: `${SITE}/tours` },
        { "@type": "ListItem", position: 3, name: t.title, item: `${SITE}/tours/${t.slug}` },
      ],
    },
  ].filter(Boolean);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <BookingBar title={t.title} slug={t.slug} rider={t.prices.rider} available={available} next={nextText} />

      {/* ================= HERO ================= */}
      <section id="tour-hero" className="relative flex min-h-[78svh] flex-col overflow-hidden bg-[#1C2226] text-white sm:min-h-[88svh]">
        {t.hero && (
          <Depth speed={0.35} className="absolute inset-0">
          <img
            src={cld(t.hero.url, "f_auto,q_auto,c_fill,g_auto,w_2000")}
            srcSet={[800, 1400, 2000].map((w) => `${cld(t.hero!.url, `f_auto,q_auto,c_fill,g_auto,w_${w}`)} ${w}w`).join(", ")}
            sizes="100vw"
            alt={t.hero.alt}
            className="absolute inset-0 size-full scale-110 object-cover"
            fetchPriority="high"
          />
          </Depth>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/80" />

        <header className={`${wrap} relative z-40 flex items-center justify-between gap-6 py-5`}>
          <a href="/design/home">
            <img src="/brand/logo.png" alt="Royal Bikers" className="h-10 w-auto sm:h-12" />
          </a>
          <nav className="hidden items-center gap-7 font-semibold lg:flex" aria-label="Main">
            <a href="/design/home" className="hover:text-[#F4B223]">Tours</a>
            <a href="#dates" className="hover:text-[#F4B223]">Dates</a>
            <a href="/design/home" className="hover:text-[#F4B223]">Track my tour</a>
            <a href="/design/home" className="hover:text-[#F4B223]">About</a>
          </nav>
          <SiteMenu />
        </header>

        <Depth speed={-0.12} fade className={`${wrap} relative z-10 mt-auto pb-6 sm:pb-12`}>
          <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1 text-[13px] text-white/80 sm:mb-4 sm:text-sm">
            <a href="/design/home" className="hover:text-white">Home</a>
            <ChevronRight className="size-3.5" />
            <a href="/design/home" className="hover:text-white">Tours</a>
            {dest && (
              <>
                <ChevronRight className="size-3.5" />
                <span>{dest}</span>
              </>
            )}
          </nav>
          <RePartnerBadge className="mb-4 origin-left scale-[0.85] sm:mb-5 sm:scale-100" />
          <h1 className={`${display} max-w-5xl text-[clamp(2.6rem,8vw,7.5rem)] leading-[0.86]`}>{t.title}</h1>
          {t.summary && <p className="mt-3 max-w-2xl text-[15px] leading-snug text-white/90 sm:mt-5 sm:text-xl sm:leading-normal">{t.summary}</p>}
          <div className="mt-5 flex items-center gap-2 sm:mt-7 sm:gap-3">
            <a href="#dates" className="whitespace-nowrap rounded-full bg-[#EF7F1A] px-4 py-3 text-[15px] font-bold text-white transition hover:bg-[#d96f10] sm:px-6 sm:py-3.5 sm:text-base">
              See dates{available.length ? (
                <>
                  {" "}from <PriceFrom prices={t.prices.rider} available={available} />
                </>
              ) : null}
            </a>
            <EnquireButton tour={t.slug} title={t.title} className="whitespace-nowrap rounded-full bg-white/15 px-4 py-3 text-[15px] font-bold backdrop-blur transition hover:bg-white/25 sm:px-6 sm:py-3.5 sm:text-base">
              Ask a question
            </EnquireButton>
          </div>
        </Depth>

        {/* facts */}
        <dl className="relative z-10 border-t border-white/15 bg-black/35 backdrop-blur-md">
          <div className={`${wrap} grid grid-cols-3 gap-x-4 gap-y-3 py-4 sm:gap-x-6 sm:gap-y-4 sm:py-5 lg:grid-cols-5`}>
            {facts.map((f) => (
              <div key={f.k}>
                <dt className="text-xs text-white/65 sm:text-sm">{f.k}</dt>
                <dd className={`${display} text-[22px] leading-none sm:text-4xl`}>{f.v}</dd>
                {f.s && <dd className="mt-0.5 text-xs text-white/60 sm:mt-1 sm:text-sm">{f.s}</dd>}
              </div>
            ))}
          </div>
        </dl>
      </section>

      {/* ================= OVERVIEW ================= */}
      <section className={`${wrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-20`}>
        <div>
          <h2 className={`${display} text-5xl leading-[0.9] sm:text-6xl`}>The ride</h2>
          {t.overview && <div className="rb-prose mt-6 max-w-[65ch] text-lg text-[#1C2226]/85" dangerouslySetInnerHTML={{ __html: t.overview }} />}
          <dl className="mt-8 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-[#1C2226]/15 pt-6 text-[15px]">
            {t.rideLevel && (
              <div>
                <dt className="text-[#1C2226]/55">Ride level</dt>
                <dd className="font-semibold">{t.rideLevel}</dd>
              </div>
            )}
            <div>
              <dt className="text-[#1C2226]/55">Difficulty</dt>
              <dd className="font-semibold capitalize">{t.difficulty}</dd>
            </div>
            {(t.groupMin || t.groupMax) && (
              <div>
                <dt className="text-[#1C2226]/55">Group size</dt>
                <dd className="font-semibold">{[t.groupMin, t.groupMax].filter(Boolean).join(" to ")} riders</dd>
              </div>
            )}
            {catNames.length > 0 && (
              <div>
                <dt className="text-[#1C2226]/55">Style</dt>
                <dd className="font-semibold">{catNames.join(", ")}</dd>
              </div>
            )}
          </dl>
        </div>
        {t.highlights.length > 0 && (
          <div className="self-start rounded-[1.75rem] bg-[#7B1E2A] p-7 text-white sm:p-9">
            <h2 className="text-xl font-bold">Why riders choose it</h2>
            <ul className="mt-5 grid gap-4">
              {t.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-[17px] leading-snug">
                  <span className="mt-1.5 size-2 shrink-0 rotate-45 bg-[#F4B223]" />
                  {h}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* ================= ROUTE + ITINERARY ================= */}
      {t.itinerary.length > 0 && (
        <section className="pb-16 sm:pb-24" aria-labelledby="days">
          <div className={wrap}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 id="days" className={`${display} text-5xl leading-[0.9] sm:text-6xl`}>
                Day by day
              </h2>
              <p className="max-w-md text-[#1C2226]/65">{line.length > 1 ? "Scroll through the days and the map follows the ride. Hover the altitude line to find any point on the road." : `${t.itinerary.length} days from ${t.startPoint || "start"} to ${t.endPoint || "finish"}.`}</p>
            </div>
            <RouteExperience days={t.itinerary} line={line} stops={t.route.stops} name={t.title} slug={t.slug} />
            {line.length < 2 && t.mapImage && <img src={cld(t.mapImage.url, "f_auto,q_auto,w_1400")} alt={t.mapImage.alt} className="mt-8 w-full rounded-[1.5rem]" />}
          </div>
        </section>
      )}

      {/* ================= DATES + PRICES ================= */}
      <section id="dates" className="scroll-mt-16 bg-[#D9DDDA] py-16 sm:py-24">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-14`}>
          <div>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 className={`${display} text-5xl leading-[0.9] sm:text-6xl`}>Dates</h2>
              <CurrencySwitch available={available} />
            </div>
            <Dates deps={deps} slug={t.slug} title={t.title} rider={t.prices.rider} available={available} />
          </div>
          {available.length > 0 && (
            <div className="lg:sticky lg:top-24 lg:self-start">
              <PriceTable prices={priceRows} available={available} deposit={t.prices.depositPercent} />
            </div>
          )}
        </div>
      </section>

      {/* ================= INCLUDED ================= */}
      {(t.inclusions.length > 0 || t.exclusions.length > 0) && (
        <section className={`${wrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16`}>
          <div>
            <h2 className={`${display} text-5xl leading-[0.9] sm:text-6xl`}>What&apos;s included</h2>
            <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {t.inclusions.map((x) => (
                <li key={x} className="flex gap-3 leading-snug">
                  <Check className="mt-0.5 size-5 shrink-0 text-[#1E3B34]" strokeWidth={2.5} /> {x}
                </li>
              ))}
            </ul>
          </div>
          {t.exclusions.length > 0 && (
            <div className="self-start rounded-[1.75rem] bg-white p-7 sm:p-8">
              <h3 className="text-xl font-bold">Not included</h3>
              <ul className="mt-5 grid gap-3">
                {t.exclusions.map((x) => (
                  <li key={x} className="flex gap-3 leading-snug text-[#1C2226]/80">
                    <Minus className="mt-0.5 size-5 shrink-0 text-[#1C2226]/40" /> {x}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* ================= GALLERY ================= */}
      {photos.length > 1 && (
        <section className={`${wrap} overflow-x-clip pb-16 sm:pb-24`}>
          <h2 className={`${display} mb-8 text-5xl leading-[0.9] sm:text-6xl`}>From the road</h2>
          <Gallery images={photos} />
        </section>
      )}

      {/* ================= FAQ ================= */}
      {t.faqs.length > 0 && (
        <section className={`${wrap} grid gap-8 pb-16 sm:pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16`}>
          <div>
            <h2 className={`${display} text-5xl leading-[0.9] sm:text-6xl`}>Questions</h2>
            <p className="mt-4 max-w-sm text-[#1C2226]/65">Something else on your mind? Our team in India and the UK answers within a day.</p>
            <EnquireButton tour={t.slug} title={t.title} className="mt-5 rounded-full bg-[#1C2226] px-6 py-3 font-bold text-white hover:bg-black">
              Ask us
            </EnquireButton>
          </div>
          <div className="divide-y divide-[#1C2226]/15 border-y border-[#1C2226]/15">
            {t.faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-xl leading-none transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-[65ch] text-[#1C2226]/80">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* ================= RELATED ================= */}
      {related.length > 0 && (
        <section className={`${wrap} pb-20`}>
          <h2 className={`${display} mb-8 text-5xl leading-[0.9] sm:text-6xl`}>More rides</h2>
          <ul className="rb-rail grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <a href={`/tours/${r.slug}`} className="group block overflow-hidden rounded-[1.5rem] bg-white">
                  <div className="aspect-[4/3] overflow-hidden bg-[#1C2226]/10">{r.hero && <img src={cld(r.hero.url, "f_auto,q_auto,c_fill,w_700,h_525")} alt={r.hero.alt} loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-[1.04]" />}</div>
                  <div className="p-5">
                    <p className="text-sm text-[#1C2226]/55">{r.nights} nights</p>
                    <p className={`${display} text-3xl leading-none`}>{r.title}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <SiteFooter font={display} />
    </>
  );
}
