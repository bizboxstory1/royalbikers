import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import Link from "@/components/Link";
import { WhatsAppIcon } from "@/components/design/WhatsAppIcon";
import { businessLd } from "@/lib/blog/jsonld";
import { getContact } from "@/lib/contact/data";
import { telLink, ukAddress, waLink } from "@/lib/contact/schema";
import { languageLinks } from "@/lib/i18n/paths";
import { SITE_URL as SITE } from "@/lib/site";
import { withSamples } from "@/lib/tours/cards";
import { getTourCards } from "@/lib/tours/data";
import ContactForm, { LocalTime } from "./ContactForm";

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";

const title = "Contact Royal Bikers | UK and India";
const description = "Call, email or WhatsApp the Royal Bikers team in the UK and India, or send us a message about a motorcycle tour in India, Nepal or Bhutan.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${SITE}/contact`, languages: languageLinks(SITE, "/contact") },
  openGraph: { type: "website", url: `${SITE}/contact`, title, description, siteName: "Royal Bikers" },
};

export default async function ContactPage() {
  const [contact, { tours }] = await Promise.all([getContact(), getTourCards()]);
  const whatsapp = waLink(contact);
  const offices = [
    { name: "United Kingdom", address: ukAddress(contact), phone: contact.ukPhone, zone: "Europe/London", map: contact.ukStreet && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ukAddress(contact))}` },
    { name: "India", address: contact.indiaAddress, phone: contact.indiaPhone, zone: "Asia/Kolkata", map: "" },
  ].filter((o) => o.address || o.phone);
  const jsonLd = { "@context": "https://schema.org", ...businessLd(SITE, contact) };

  return (
    <div className="min-h-screen bg-[#E4E7E5] text-[#1C2226]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="bg-[#1C2226] pb-40 text-white sm:pb-48">
        <div className="h-20 sm:h-[5.5rem]" />
        <div className={`${wrap} pt-6 sm:pt-12`}>
          <h1 className={`${display} text-[clamp(2.2rem,8vw,6.5rem)] leading-[0.88]`}>Talk to the team</h1>
          <p className="mt-4 max-w-xl text-lg leading-snug text-white/80">Ask about a tour, a date, your bike or a ride of your own. Write to us here, or call the office closest to you.</p>
        </div>
      </section>

      <main className={`${wrap} -mt-32 grid grid-cols-1 gap-10 pb-20 sm:-mt-36 sm:pb-28 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14`}>
        <div className="self-start rounded-[1.75rem] bg-[#F6F5F2] p-5 shadow-[0_24px_60px_rgba(28,34,38,.18)] sm:p-9">
          <ContactForm tours={withSamples(tours).map((t) => ({ slug: t.slug, name: t.name }))} whatsapp={whatsapp} />
        </div>

        <div className="lg:pt-2">
          <a href={whatsapp} className="flex items-center gap-4 rounded-[1.75rem] bg-[#25D366] p-5 text-[#0B2E18] transition hover:brightness-105 sm:p-6">
            <WhatsAppIcon className="size-10 shrink-0" />
            <span className="min-w-0">
              <span className="block text-xl font-bold">Chat on WhatsApp</span>
              <span className="block font-semibold" translate="no">{contact.whatsapp}</span>
            </span>
          </a>
          <a href={`mailto:${contact.email}`} className="mt-3 flex items-center gap-4 rounded-[1.75rem] bg-white p-5 transition hover:bg-white/70 sm:p-6">
            <Mail className="size-9 shrink-0 text-[#EF7F1A]" strokeWidth={1.6} />
            <span className="min-w-0">
              <span className="block text-xl font-bold">Email us</span>
              <span className="block break-all" translate="no">{contact.email}</span>
            </span>
          </a>

          <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
            {offices.map((o) => (
              <li key={o.name} className="border-t border-[#1C2226]/20 pt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h2 className={`${display} text-3xl`}>{o.name}</h2>
                  <LocalTime zone={o.zone} />
                </div>
                {o.phone && (
                  <a href={telLink(o.phone)} className="mt-3 flex items-center gap-3 text-xl font-bold hover:text-[#7B1E2A]" translate="no">
                    <Phone className="size-5 shrink-0 text-[#EF7F1A]" /> {o.phone}
                  </a>
                )}
                {o.address && (
                  <p className="mt-2 flex gap-3 text-[#1C2226]/80">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-[#EF7F1A]" />
                    <span>
                      <span className="block" translate="no">{o.address}</span>
                      {o.map && <a href={o.map} target="_blank" rel="noreferrer" className="font-semibold text-[#1C2226] underline underline-offset-4">Open in Google Maps</a>}
                    </span>
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-8 border-t border-[#1C2226]/20 pt-5 text-[#1C2226]/80">
            <span>Your question may already have an answer.</span>{" "}
            <Link href="/faqs" className="font-semibold text-[#1C2226] underline underline-offset-4">Read the FAQs</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
