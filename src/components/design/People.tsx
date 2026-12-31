import Image from "@/components/Image";
import { Star } from "lucide-react";
import type { Member, Quote } from "@/lib/people/schema";
import RiderPhoto from "./RiderPhoto";

/* ======================= TEAM: one design per option ======================= */

type TeamVariant = "trail" | "livery" | "survey" | "night";

export function Team({ variant, font, team }: { variant: TeamVariant; font: string; team: Member[] }) {
  if (!team.length) return null;
  if (variant === "livery") {
    /* slanted photo frames, like the logo lettering */
    return (
      <section className="bg-[#E4E7E5] py-14 sm:py-24 text-[#1C2226]">
        <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
          <h2 className={`${font} text-6xl sm:text-8xl`}>The people who ride with you</h2>
          <ul className="rb-rail mt-14 grid gap-10 md:grid-cols-3">
            {team.map((m) => (
              <li key={m.id} className="group">
                <div className="aspect-[4/5] overflow-hidden bg-[#1C2226]" style={{ clipPath: "polygon(14% 0,100% 0,86% 100%,0 100%)" }}>
                  <Image src={m.photo} width={500} height={600} sizes="(min-width: 768px) 33vw, 100vw" alt={m.name} className="size-full object-cover object-top transition duration-700 group-hover:scale-105" />
                </div>
                <div className="mt-5 -skew-x-12 bg-[#EF7F1A] px-5 py-3">
                  <h3 className={`${font} skew-x-12 text-3xl`}>{m.name}</h3>
                </div>
                <p className="mt-3 font-semibold">{m.role}</p>
                <p className="mt-1 text-[#1C2226]/70">{m.about}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  if (variant === "survey") {
    /* calm: round portraits with short notes */
    return (
      <section className="bg-[#D9E2E1] py-14 sm:py-24 text-[#13201C]">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className={`${font} text-4xl sm:text-5xl`}>Who you ride with</h2>
            <p className="mt-4 text-xl text-[#13201C]/70">A small team that has ridden these roads since 2013, in India and abroad.</p>
          </div>
          <ul className="rb-rail grid gap-10 sm:grid-cols-3">
            {team.map((m) => (
              <li key={m.id}>
                <Image src={m.photo} width={500} height={600} sizes="(min-width: 768px) 33vw, 100vw" alt={m.name} className="aspect-square w-full rounded-full object-cover object-top ring-4 ring-white" />
                <h3 className={`${font} mt-5 text-xl`}>{m.name}</h3>
                <p className="mt-1 text-sm font-semibold text-[#1E3B34]">{m.role}</p>
                <p className="mt-2 text-[#13201C]/70">{m.about}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  if (variant === "night") {
    /* tall monochrome portraits that light up on hover */
    return (
      <section className="bg-black px-4 py-14 sm:py-20 text-white sm:px-8">
        <h2 className={`${font} text-6xl sm:text-8xl`}>The crew</h2>
        <ul className="rb-rail mt-10 grid gap-3 md:grid-cols-3">
          {team.map((m) => (
            <li key={m.id} className="group relative aspect-[3/4] overflow-hidden rounded-xl">
              <Image src={m.photo} width={500} height={600} sizes="(min-width: 768px) 33vw, 100vw" alt={m.name} className="absolute inset-0 size-full object-cover object-top grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-sm text-[#EF7F1A]">{m.role}</p>
                <h3 className={`${font} mt-1 text-5xl`}>{m.name}</h3>
                <p className="mt-2 max-h-0 overflow-hidden text-white/75 transition-all duration-500 group-hover:max-h-24">{m.about}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  /* trail (default): founder large, the others beside */
  const [lead, ...others] = team;
  const rest = others.slice(0, 2);
  const more = others.slice(2);
  return (
    <section className="bg-[#E4E7E5] py-14 sm:py-24 text-[#1C2226]">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
        <h2 className={`${font} text-5xl sm:text-7xl`}>Meet the team</h2>
        <div className={`mt-12 grid gap-5 ${rest.length ? "lg:grid-cols-[1.25fr_1fr]" : ""}`}>
          <article className="group relative min-h-[420px] overflow-hidden rounded-3xl sm:min-h-[520px]">
            <Image src={lead.photo} width={500} height={600} sizes="(min-width: 768px) 50vw, 100vw" alt={lead.name} className="absolute inset-0 size-full object-cover object-top transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8 text-white">
              <span className="rounded-full bg-[#EF7F1A] px-3 py-1 text-sm font-bold text-[#1C2226]">{lead.role}</span>
              <h3 className={`${font} mt-3 text-5xl sm:text-6xl`}>{lead.name}</h3>
              <p className="mt-2 max-w-md text-white/80">{lead.about}</p>
            </div>
          </article>
          {rest.length > 0 && <div className="grid gap-5">
            {rest.map((m) => (
              <article key={m.id} className="group grid grid-cols-[42%_1fr] overflow-hidden rounded-3xl bg-white">
                <div className="overflow-hidden">
                  <Image src={m.photo} width={500} height={600} sizes="(min-width: 768px) 33vw, 100vw" alt={m.name} className="size-full object-cover object-top transition duration-700 group-hover:scale-105" />
                </div>
                <div className="flex flex-col justify-end p-6">
                  <p className="text-sm font-semibold text-[#7B1E2A]">{m.role}</p>
                  <h3 className={`${font} mt-1 text-4xl`}>{m.name}</h3>
                  <p className="mt-2 text-[#1C2226]/70">{m.about}</p>
                </div>
              </article>
            ))}
          </div>}
        </div>
        {more.length > 0 && (
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((m) => (
              <li key={m.id} className="overflow-hidden rounded-3xl bg-white">
                <Image src={m.photo} width={500} height={600} sizes="(min-width: 768px) 33vw, 100vw" alt={m.name} className="aspect-[4/3] w-full object-cover object-top" />
                <div className="p-6">
                  <p className="text-sm font-semibold text-[#7B1E2A]">{m.role}</p>
                  <h3 className={`${font} mt-1 text-4xl`}>{m.name}</h3>
                  <p className="mt-2 text-[#1C2226]/70">{m.about}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* ======================= RIDER QUOTES with photos (for B and C) ======================= */

export function RiderQuotes({ font, quotes, tone = "light" }: { font: string; quotes: Quote[]; tone?: "light" | "dark" }) {
  if (!quotes.length) return null;
  const dark = tone === "dark";
  return (
    <section className={`py-14 sm:py-24 ${dark ? "bg-[#0B0D0E] text-white" : "bg-[#F4F7F6] text-[#13201C]"}`}>
      <div className="mx-auto max-w-[90rem] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className={`${font} text-5xl sm:text-7xl`}>{dark ? "Riders talk" : "What riders say"}</h2>
          <p className="flex items-center gap-2 font-semibold">
            <span className="flex text-[#F4B223]">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="size-5 fill-current" />
              ))}
            </span>
            Rated 5 stars on Tripadvisor
          </p>
        </div>
        <ul className="rb-rail mt-12 columns-1 gap-5 md:columns-2 xl:columns-3">
          {quotes.map((t) => (
            <li key={t.id} className={`mb-5 break-inside-avoid rounded-3xl p-7 ${dark ? "bg-white/[0.06] ring-1 ring-white/10" : "bg-white"}`}>
              <blockquote className="text-xl leading-snug">&ldquo;{t.quote}&rdquo;</blockquote>
              <div className="mt-6 flex items-center gap-4">
                <RiderPhoto rider={t} className="size-14 rounded-full ring-2 ring-[#EF7F1A]" />
                <p>
                  <span className="block font-bold">{t.name}</span>
                  <span className={dark ? "text-white/55" : "text-[#13201C]/55"}>{t.from}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
