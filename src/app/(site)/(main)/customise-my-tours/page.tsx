import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Image from "@/components/Image";
import Link from "@/components/Link";
import { getContact } from "@/lib/contact/data";
import { waLink } from "@/lib/contact/schema";
import { languageLinks } from "@/lib/i18n/paths";
import { SITE_URL as SITE } from "@/lib/site";
import { getChooserTours } from "@/lib/tours/data";
import PlanForm from "./PlanForm";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";
const PATH = "/customise-my-tours";

const title = "Custom Motorcycle Tours in India, Nepal and Bhutan | Royal Bikers";
const description = "Plan a private Royal Enfield tour on your own dates. Choose the places, the length, the hotels and who rides, and Royal Bikers will build the route with you.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: SITE + PATH, languages: languageLinks(SITE, PATH) },
  openGraph: { type: "website", url: SITE + PATH, title, description, siteName: "Royal Bikers" },
};

const steps = [
  { name: "Tell us the ride you want", text: "Fill in what you know. Leave the rest blank and we will suggest it." },
  { name: "We send a route and a price", text: "You get a day by day plan made for your group, your dates and your pace." },
  { name: "Change it until it fits", text: "Add a rest day, drop a pass or pick another hotel. You book when you are happy with it." },
];

export default async function CustomisePage() {
  const [contact, tours] = await Promise.all([getContact(), getChooserTours()]);
  const cover = tours.find((t) => t.dest === "spiti")?.image || tours.find((t) => t.image)?.image;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Custom motorcycle tours",
      serviceType: "Private guided motorcycle tour",
      description,
      url: SITE + PATH,
      provider: { "@type": "TravelAgency", "@id": `${SITE}/#business`, name: "Royal Bikers", url: SITE },
      areaServed: ["India", "Nepal", "Bhutan"].map((name) => ({ "@type": "Country", name })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Customise my tour", item: SITE + PATH },
      ],
    },
  ];
  return (
    <div className="min-h-screen bg-[#E4E7E5] text-[#1C2226]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden bg-[#1C2226] text-white">
        {cover && <Image src={cover} width={1600} height={900} sizes="100vw" loading="eager" fetchPriority="high" alt="" className="absolute inset-0 size-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/80" />
        <div className="h-20 sm:h-[5.5rem]" />
        <div className={`${wrap} relative z-10 pb-10 pt-12 sm:pb-16 sm:pt-28`}>
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-white/85">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="size-3.5" />
            <span aria-current="page">Customise my tour</span>
          </nav>
          <h1 className={`${display} max-w-4xl text-[clamp(2.9rem,7vw,6.5rem)] leading-[0.88]`}>Your group, your dates, your route</h1>
          <p className="mt-3 max-w-xl text-lg leading-snug text-white/90 sm:mt-5 sm:text-xl">Plan a private motorcycle tour in India, Nepal or Bhutan. Start from one of our rides or from a blank map.</p>
        </div>
      </section>

      <main className={`${wrap} py-10 sm:py-16`}>
        <PlanForm tours={tours.map((t) => ({ slug: t.slug, name: t.name, dest: t.dest, nights: t.nights, image: t.image }))} whatsapp={waLink(contact)} />

        <section className="mt-16 border-t border-[#1C2226]/20 pt-10 sm:mt-24 sm:pt-14">
          <h2 className={`${display} text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[0.92]`}>How a private tour comes together</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((s, i) => (
              <li key={s.name} className="grid grid-cols-[3rem_minmax(0,1fr)] md:block">
                <span className={`${display} text-5xl leading-none text-[#EF7F1A]`}>{i + 1}</span>
                <div>
                  <h3 className="text-xl font-bold md:mt-3">{s.name}</h3>
                  <p className="mt-1.5 max-w-sm text-[#1C2226]/80">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 flex flex-wrap gap-x-8 gap-y-3 font-semibold">
            <Link href="/which-motorcycle-tour-is-right-for-me" className="underline decoration-[#EF7F1A] decoration-2 underline-offset-4">Not sure where to ride? Compare our tours</Link>
            <Link href="/faqs" className="underline decoration-[#EF7F1A] decoration-2 underline-offset-4">Read the FAQs</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
