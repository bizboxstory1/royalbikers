import Image from "@/components/Image";
import Link from "@/components/Link";
import { BadgeCheck, Mail, MapPin, Star } from "lucide-react";
import { getContact } from "@/lib/contact/data";
import { telLink, ukAddress, waLink, type Contact } from "@/lib/contact/schema";
import { FloatingActions, OpenEnquiry, WhatsAppIcon } from "./Floating";
import { partners } from "@/app/design/home/content";
import { PAGES } from "@/lib/pages/schema";
import { sampleCards } from "@/lib/tours/cards";
import TourLink from "./TourLink";

/* ---------------- small brand glyphs (lucide has no brand icons) ---------------- */
const Instagram = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);
const Facebook = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
    <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9H17l.5-4h-4V8.9c0-.6.4-.9.9-.9z" />
  </svg>
);
const YouTube = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
    <path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.3-1.2.4-2.5.4-3.8s-.1-2.6-.4-3.8zM10 15V9l5.2 3L10 15z" />
  </svg>
);

const socialsOf = (c: Contact) => [
  { name: "Instagram", href: c.instagram, icon: <Instagram /> },
  { name: "Facebook", href: c.facebook, icon: <Facebook /> },
  { name: "YouTube", href: c.youtube, icon: <YouTube /> },
  { name: "WhatsApp", href: waLink(c), icon: <WhatsAppIcon className="size-5" /> },
].filter((s) => s.href);

/* ---------------- Royal Enfield official partner badge ---------------- */
export function RePartnerBadge({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <div
      className={`inline-flex items-center gap-3 rounded-full py-2 pl-2 pr-5 backdrop-blur ${
        tone === "dark" ? "bg-black/45 text-white ring-1 ring-white/20" : "bg-white text-[#1C2226] ring-1 ring-black/10"
      } ${className}`}
    >
      <span className="grid h-9 place-items-center rounded-full bg-white px-3">
        <Image src="/brand/royal-enfield.png" width={99} height={14} alt="Royal Enfield" className="h-3.5 w-auto" />
      </span>
      <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold">
        <BadgeCheck className="size-4 text-[#EF7F1A]" /> Official tour partner
      </span>
    </div>
  );
}

/* ---------------- Partners: Royal Enfield up front, the rest on a moving strip ---------------- */
export function PartnersStrip({
  font,
  tone = "light",
  layout = "marquee",
}: {
  font: string;
  tone?: "light" | "dark";
  layout?: "marquee" | "grid";
}) {
  const dark = tone === "dark";
  if (layout === "grid") return <PartnersGrid font={font} />;
  const rest = partners.filter((p) => p.name !== "Royal Enfield");
  const loop = [...rest, ...rest, ...rest, ...rest];
  return (
    <section className={`overflow-hidden py-14 sm:py-20 ${dark ? "bg-[#0B0D0E] text-white" : "bg-white text-[#1C2226]"}`}>
      <style>{`
        @keyframes rb-marquee { to { transform: translateX(-50%) } }
        @media (prefers-reduced-motion: no-preference) { .rb-marquee { animation: rb-marquee 30s linear infinite } .rb-marquee:hover { animation-play-state: paused } }
      `}</style>
      <div className="mx-auto grid max-w-[90rem] items-center gap-10 px-4 sm:px-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <div>
          <h2 className={`${font} text-4xl leading-none sm:text-5xl`}>Riding with good company</h2>
          <div className={`mt-6 flex items-center gap-5 rounded-2xl p-5 ${dark ? "bg-white/5 ring-1 ring-white/10" : "bg-[#F4F4F2]"}`}>
            <span className="grid h-16 w-40 shrink-0 place-items-center rounded-xl bg-white px-4">
              <Image src="/brand/royal-enfield.png" width={396} height={56} alt="Royal Enfield" className="w-full" />
            </span>
            <p className="text-sm">
              <span className="block font-bold">Official tour partner</span>
              <span className={dark ? "text-white/60" : "text-[#1C2226]/60"}>Every tour is ridden on Royal Enfield motorcycles.</span>
            </p>
          </div>
        </div>
        <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <ul className="rb-marquee flex w-max gap-4">
            {loop.map((p, i) => (
              <li key={i} className="grid h-24 w-48 place-items-center rounded-2xl bg-white p-4 ring-1 ring-black/5">
                <Image src={p.logo} width={300} height={100} alt={i < rest.length ? p.name : ""} className="h-auto w-auto max-h-full max-w-full object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* Partners as a still grid: Royal Enfield takes the wide first tile */
function PartnersGrid({ font }: { font: string }) {
  const rest = partners.filter((p) => p.name !== "Royal Enfield");
  return (
    <section className="bg-white py-14 sm:py-20 text-[#1C2226]">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
        <h2 className={`${font} text-4xl sm:text-6xl`}>Our partners</h2>
        <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-[#1C2226]/10 ring-1 ring-[#1C2226]/10 md:grid-cols-4">
          <li className="col-span-2 flex flex-col justify-center gap-4 bg-[#F6F3EE] p-8 md:row-span-2">
            <Image src="/brand/royal-enfield.png" width={396} height={56} alt="Royal Enfield" className="w-full max-w-sm" />
            <p className="flex items-center gap-2 font-semibold">
              <BadgeCheck className="size-5 text-[#EF7F1A]" /> Official tour partner
            </p>
          </li>
          {rest.map((p) => (
            <li key={p.name} className="grid h-36 place-items-center bg-white p-6">
              <Image src={p.logo} width={300} height={100} alt={p.name} className="h-auto w-auto max-h-full max-w-full object-contain grayscale transition hover:grayscale-0" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */
const company = ["Who we are", "Photos", "Videos", "Social initiatives", "Blog", "Contact us"];
const help = ["Which tour is right for me", "Customise my tour", "My bookings", "Dates and availability", "FAQs", "Track my tour", "Terms and conditions", "Refund policy", "Payment policy", "Privacy policy"];
/** The pages that exist so far. The rest get theirs when they are built. */
const LINKS: Record<string, string> = { "Which tour is right for me": "/which-motorcycle-tour-is-right-for-me", "Customise my tour": "/customise-my-tours", Blog: "/blog", "Who we are": "/about", "Social initiatives": "/about#milestones", "Contact us": "/contact", "Dates and availability": "/availability", "My bookings": "/account", "Track my tour": "/track", ...Object.fromEntries(PAGES.map((p) => [p.name, `/${p.slug}`])) };

type FooterStyle = "band" | "slant" | "topo" | "wordmark";

export async function SiteFooter({
  font,
  tone = "graphite",
  look = "band",
  backdrop,
  tours = sampleCards,
}: {
  tours?: { slug: string; name: string; href: string | null }[];
  font: string;
  tone?: "graphite" | "spruce" | "black";
  /** band: orange card with the 450. slant: oxblood slanted card with the 750. topo: open, over contour lines. wordmark: giant name at the bottom. */
  look?: FooterStyle;
  backdrop?: React.ReactNode;
}) {
  const contact = await getContact();
  const whatsapp = waLink(contact);
  const bg = { graphite: "#1C2226", spruce: "#13201C", black: "#000" }[tone];
  return (
    <footer className="relative overflow-hidden text-white" style={{ background: bg }}>
      {backdrop}
      {/* CTA band */}
      {look === "band" && (
        <div className="mx-auto max-w-[90rem] px-4 pt-20 sm:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#EF7F1A] px-6 py-12 text-[#1C2226] sm:px-12">
            <Image src="/bikes/himalayan-450.png" width={700} height={450} alt="" className="pointer-events-none absolute -bottom-6 -right-10 hidden w-[42%] max-w-[560px] lg:block" />
            <div className="relative max-w-2xl">
              <h2 className={`${font} text-5xl leading-[0.95] sm:text-7xl`}>Ready when you are</h2>
              <p className="mt-4 max-w-lg text-lg text-[#1C2226]/80">Tell us your dates and how you like to ride. Our team in India and the UK will plan it with you.</p>
              <div className="mt-7 flex flex-wrap gap-3 font-bold">
                <OpenEnquiry className="rounded-full bg-[#1C2226] px-7 py-3.5 text-white">
                  Plan my tour
                </OpenEnquiry>
                <a href={whatsapp} className="flex items-center gap-2 rounded-full bg-white px-7 py-3.5">
                  <WhatsAppIcon className="size-5 text-[#25D366]" /> WhatsApp us
                </a>
              </div>
            </div>
          </div>
        </div>

      )}
      {look === "slant" && (
        <div className="mx-auto max-w-[90rem] px-4 pt-20 sm:px-8">
          <div className="relative overflow-hidden bg-[#7B1E2A] px-8 py-12 sm:px-14" style={{ clipPath: "polygon(3% 0,100% 0,97% 100%,0 100%)" }}>
            <Image src="/bikes/himalayan-750.png" width={700} height={450} alt="" className="pointer-events-none absolute -bottom-10 right-4 hidden w-[38%] max-w-[520px] lg:block" />
            <div className="relative max-w-2xl">
              <h2 className={`${font} text-5xl leading-[0.95] sm:text-7xl`}>Your road is waiting</h2>
              <p className="mt-4 max-w-lg text-lg text-white/80">Pick a departure or ask for your own dates. Our team in India and the UK will plan it with you.</p>
              <div className="mt-7 flex flex-wrap gap-3 font-bold">
                <OpenEnquiry className="-skew-x-12 bg-[#F4B223] px-7 py-3.5 text-[#1C2226]">
                  <span className="inline-block skew-x-12">Plan my tour</span>
                </OpenEnquiry>
                <a href={whatsapp} className="flex -skew-x-12 items-center gap-2 bg-white px-7 py-3.5 text-[#1C2226]">
                  <span className="flex skew-x-12 items-center gap-2">
                    <WhatsAppIcon className="size-5 text-[#25D366]" /> WhatsApp us
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
      {(look === "topo" || look === "wordmark") && (
        <div className="relative mx-auto flex max-w-[90rem] flex-wrap items-end justify-between gap-8 border-b border-white/10 px-4 pb-14 pt-24 sm:px-8">
          <h2 className={`${font} max-w-3xl text-5xl leading-[0.95] sm:text-7xl`}>{look === "topo" ? "Tell us where you want to ride" : "Ready when you are"}</h2>
          <div className="flex flex-wrap gap-3 font-bold">
            <OpenEnquiry className="rounded-full bg-[#EF7F1A] px-7 py-3.5 text-[#1C2226]">
              Plan my tour
            </OpenEnquiry>
            <a href={whatsapp} className="flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 hover:border-white">
              <WhatsAppIcon className="size-5 text-[#25D366]" /> WhatsApp us
            </a>
          </div>
        </div>
      )}

      <div className="mx-auto grid max-w-[90rem] gap-12 px-4 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.3fr]">
        {/* brand */}
        <div>
          <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers" className="h-12 w-auto" />
          <p className="mt-5 max-w-xs text-white/65">Guided Royal Enfield motorcycle tours in India, Nepal and Bhutan since 2013.</p>
          <div className="mt-6">
            <RePartnerBadge />
          </div>
          <ul className="mt-6 flex gap-2">
            {socialsOf(contact).map((s) => (
              <li key={s.name}>
                <a href={s.href} aria-label={s.name} className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-[#EF7F1A] hover:text-[#1C2226]">
                  {s.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Tours">
          <h3 className="font-bold">Tours</h3>
          <ul className="mt-4 grid gap-2.5 text-white/65">
            {tours.map((t) => (
              <li key={t.slug}>
                <TourLink tour={t} className="hover:text-white">
                  {t.name}
                </TourLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company">
          <h3 className="font-bold">Royal Bikers</h3>
          <ul className="mt-4 grid gap-2.5 text-white/65">
            {company.map((l) => (
              <li key={l}>
                <Link href={(l === "Photos" ? contact.instagram : l === "Videos" ? contact.youtube : LINKS[l]) || "/about"} className="hover:text-white">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help">
          <h3 className="font-bold">Help</h3>
          <ul className="mt-4 grid gap-2.5 text-white/65">
            {help.map((l) => (
              <li key={l}>
                <Link href={LINKS[l] ?? "#"} className="hover:text-white">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="font-bold">Get in touch</h3>
          <ul className="mt-4 grid gap-4 text-white/75">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-[#EF7F1A]" />
              <span>
                <span className="block font-semibold text-white">United Kingdom</span>
                {ukAddress(contact)}
                {contact.ukPhone && (
                  <a href={telLink(contact.ukPhone)} className="block hover:text-white">
                    {contact.ukPhone}
                  </a>
                )}
              </span>
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-[#EF7F1A]" />
              <span>
                <span className="block font-semibold text-white">India</span>
                {contact.indiaAddress}
                {contact.indiaPhone && (
                  <a href={telLink(contact.indiaPhone)} className="block hover:text-white">
                    {contact.indiaPhone}
                  </a>
                )}
              </span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-5 shrink-0 text-[#EF7F1A]" />
              <a href={`mailto:${contact.email}`} className="break-all hover:text-white">
                {contact.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* trust row */}
      <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-6 border-t border-white/10 px-4 py-8 sm:px-8">
        <a {...(contact.tripadvisor && { href: contact.tripadvisor, target: "_blank", rel: "noreferrer" })} className="flex items-center gap-4 rounded-2xl bg-white px-4 py-3 text-[#1C2226]">
          <Image src="/brand/badges/tripadvisor.jpg" width={36} height={32} alt="Tripadvisor" className="h-8 w-auto" />
          <span>
            <span className="flex text-[#00AA6C]">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="size-4 fill-current" />
              ))}
            </span>
            <span className="text-sm font-semibold">Rated 5 stars on Tripadvisor</span>
          </span>
        </a>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-white/55">Secure payments</span>
          <span className="grid h-11 place-items-center rounded-xl bg-white px-3">
            <Image src="/brand/badges/paypal.png" width={59} height={24} alt="PayPal" className="h-6 w-auto" />
          </span>
          <span className="grid h-11 place-items-center rounded-xl bg-white px-3">
            <Image src="/brand/badges/razorpay.png" width={81} height={24} alt="Razorpay" className="h-6 w-auto" />
          </span>
          <span className="flex h-11 items-center rounded-xl bg-white/10 px-4 text-sm font-semibold">Pay in £ $ € ₹</span>
        </div>
      </div>

      {look === "wordmark" && (
        <p aria-hidden className={`${font} pointer-events-none select-none whitespace-nowrap px-2 text-center text-[17.5vw] leading-[0.8] text-white/[0.07]`}>
          Royal Bikers
        </p>
      )}
      <div className="relative mx-auto flex max-w-[90rem] flex-wrap justify-between gap-4 px-4 pb-10 pt-6 text-sm text-white/45 sm:px-8">
        <p>© 2015 to 2027 Royal Bikers. Bikers Essentials Private Limited.</p>
        <p>Royal Enfield and Himalayan are trademarks of Royal Enfield.</p>
      </div>

      <FloatingActions whatsapp={whatsapp} tours={tours.map((t) => ({ slug: t.slug, name: t.name }))} look={({ band: "trail", slant: "livery", topo: "survey", wordmark: "night" } as const)[look]} />
    </footer>
  );
}
