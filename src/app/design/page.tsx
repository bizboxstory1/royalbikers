import Image from "@/components/Image";
import type { Metadata } from "next";
import Link from "next/link";
import { Saira } from "next/font/google";

export const metadata: Metadata = { title: "Home page options | Royal Bikers", robots: { index: false } };

const saira = Saira({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"] });
const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";

const directions = [
  {
    href: "/",
    name: "Trail",
    image: "/photos/leh.jpg",
    feel: "Light, warm and easy to read.",
    about: "Video hero with search, departures slider, 3D tour coverflow, tour filters with full specs, tracking phone on the right, founder-led team, swipeable testimonials, orange footer with the Himalayan 450.",
    swatch: ["#E4E7E5", "#1C2226", "#EF7F1A", "#7B1E2A", "#1E3B34"],
  },
  {
    href: "/design/a",
    name: "Livery",
    image: "/photos/ladakh-zanskar.jpg",
    feel: "Sporty, slanted, built from the logo.",
    about: "Slanted video panel, boarding-pass departures, expanding category panels, slanted tour rows, tracking phone on the left, one big rider quote, slanted oxblood footer with the 750.",
    swatch: ["#E4E7E5", "#EF7F1A", "#F4B223", "#7B1E2A", "#1C2226"],
  },
  {
    href: "/design/b",
    name: "Survey map",
    image: "/photos/spiti-1.jpg",
    feel: "Calm and expert, like a riding map.",
    about: "Floating glass header with language and currency, contour lines behind the sections, timetable departures, photo atlas of tours, green tracking section, round team portraits, quote grid.",
    swatch: ["#F4F7F6", "#D9E2E1", "#93A89B", "#1E3B34", "#EF7F1A"],
  },
  {
    href: "/design/c",
    name: "Night ride",
    image: "/photos/nepal.jpg",
    feel: "Dark and cinematic.",
    about: "Big night hero, dark departures slider, giant-word category tabs, tour list where the photo follows your pointer, moving testimonial rows, black and white team, giant wordmark footer.",
    swatch: ["#000000", "#2A2A2A", "#8A8F94", "#F2F2F2", "#EF7F1A"],
  },
];

export default function DesignIndex() {
  return (
    <main className={`${saira.className} min-h-screen bg-[#1C2226] text-white`}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
        <Image src="/brand/logo.png" width={135} height={48} alt="Royal Bikers" className="h-12 w-auto" />
        <h1 className={`${display} mt-12 text-6xl leading-[0.9] sm:text-8xl`}>Four home page options</h1>
        <p className="mt-5 max-w-2xl text-lg text-white/70">
          Open each one and scroll through. Every section is designed differently in each option, so you can mix them: the hero from one, the tours from another, the team from a third.
        </p>

        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {directions.map((d, i) => (
            <li key={d.href}>
              <Link href={d.href} className="group block overflow-hidden rounded-3xl bg-white text-[#1C2226] transition hover:-translate-y-1 focus-visible:outline-4 focus-visible:outline-[#EF7F1A]">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image src={d.image} width={900} height={675} sizes="(min-width: 768px) 45vw, 100vw" alt="" className="size-full object-cover transition duration-700 group-hover:scale-105" />
                  <span className={`${display} absolute bottom-3 left-5 text-8xl leading-none text-white drop-shadow-[0_4px_20px_rgba(0,0,0,.5)]`}>{i + 1}</span>
                  <span className="absolute right-4 top-4 flex overflow-hidden rounded-full ring-2 ring-white">
                    {d.swatch.map((s) => (
                      <span key={s} className="size-6" style={{ background: s }} />
                    ))}
                  </span>
                </div>
                <div className="p-6 sm:p-7">
                  <h2 className={`${display} text-4xl leading-none sm:text-5xl`}>{d.name}</h2>
                  <p className="mt-2 font-semibold text-[#EF7F1A]">{d.feel}</p>
                  <p className="mt-3 text-[#1C2226]/70">{d.about}</p>
                  <span className="mt-6 inline-block rounded-full bg-[#1C2226] px-5 py-2.5 font-bold text-white transition group-hover:bg-[#EF7F1A] group-hover:text-[#1C2226]">
                    Open option {i + 1}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-12 text-sm text-white/50">Design preview. Dates, seats and prices are sample data.</p>
      </div>
    </main>
  );
}
