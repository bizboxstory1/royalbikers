import { Suspense } from "react";
import { notFound } from "next/navigation";
import Image from "@/components/Image";
import Link from "@/components/Link";
import { Team } from "@/components/design/People";
import { infoMetadata } from "@/components/pages/InfoPage";
import { getTeam } from "@/lib/people/data";
import { getInfoPage } from "@/lib/pages/data";

export const generateMetadata = () => infoMetadata("about");

const display = "italic font-extrabold [font-stretch:62%] tracking-[-0.01em]";
const wrap = "mx-auto w-full max-w-[90rem] px-4 sm:px-8";
const numbers = [["1,450+", "riders so far"], ["1,24,000+", "kilometres ridden"], ["100+", "places visited"]];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#E4E7E5] text-[#1C2226]">
      <Suspense fallback={<div className="min-h-[70svh] bg-[#1C2226]" />}>
        <About />
      </Suspense>
    </div>
  );
}

async function About() {
  const [page, team] = await Promise.all([getInfoPage("about").catch(() => null), getTeam().catch(() => [])]);
  if (!page) notFound();
  return (
    <>
      {/* the road runs off the right edge, the story starts on the left */}
      <section className="relative overflow-hidden bg-[#1C2226] text-white">
        <div className="absolute right-0 top-0 h-[68%] w-full lg:h-full lg:w-[56%]">
          <Image src="/photos/leh.jpg" width={1000} height={1150} sizes="(min-width: 1024px) 56vw, 100vw" loading="eager" fetchPriority="high" alt="Riders on an open road in Ladakh, with snow peaks ahead" className="size-full object-cover object-bottom lg:object-[50%_72%]" />
          <div className="absolute -bottom-0.5 -left-0.5 right-0 top-0 bg-gradient-to-t from-[#1C2226] from-[2%] via-transparent via-45% to-[#1C2226]/30 lg:bg-gradient-to-r lg:from-[#1C2226] lg:from-[2%] lg:via-[#1C2226]/25 lg:via-50% lg:to-transparent" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1C2226]/70 to-transparent" />
        </div>
        <div className={`${wrap} relative flex min-h-[34rem] flex-col justify-end pb-10 pt-32 sm:min-h-[40rem] sm:pb-16 lg:justify-center lg:pt-28`}>
          <h1 className={`${display} max-w-2xl text-balance text-[clamp(3.2rem,8vw,7rem)] leading-[0.88]`}>{page.title}</h1>
          {page.intro && <p className="mt-5 max-w-lg text-lg leading-snug text-white/85 sm:text-xl">{page.intro}</p>}
        </div>
      </section>

      <section className={`${wrap} grid grid-cols-1 gap-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-20`}>
        <article className="rb-prose rb-article max-w-[44rem] text-lg" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: page.body }} />
        <div className="lg:sticky lg:top-10 lg:self-start">
          <Image src="/photos/spiti-1.jpg" width={1000} height={1150} sizes="(min-width: 1024px) 38vw, 100vw" alt="A rider crossing a stream in Spiti" className="aspect-[4/3] w-full rounded-3xl object-cover object-[50%_60%] lg:aspect-[4/4.2]" />
          <dl className="mt-6 grid grid-cols-3 gap-4">
            {numbers.map(([n, label]) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-sm leading-snug text-[#1C2226]/75 sm:text-base">{label}</dt>
                <dd className={`${display} text-3xl leading-none sm:text-4xl`}>{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {page.faqs.length > 0 && (
        <section id="milestones" className="scroll-mt-4 bg-[#1E3B34] py-16 text-white sm:py-24">
          <div className={`${wrap} grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-20`}>
            <div>
              <h2 className={`${display} text-balance text-5xl leading-[0.95] sm:text-6xl`}>What we have done beyond the tours</h2>
              <p className="mt-5 max-w-md text-lg text-white/75">The villages and schools on our routes are part of the ride. These are the projects we have worked on.</p>
            </div>
            <ol className="relative grid gap-10 border-l-[3px] border-[#EF7F1A] pl-7 sm:pl-10">
              {page.faqs.map((m) => (
                <li key={m.group + m.q} className="relative">
                  <span aria-hidden className="absolute -left-[calc(1.75rem+10.5px)] top-1.5 size-[18px] rounded-full border-[3px] border-[#EF7F1A] bg-[#1E3B34] sm:-left-[calc(2.5rem+10.5px)]" />
                  {m.group && <p className="font-semibold text-[#F4B223]">{m.group}</p>}
                  <h3 className="mt-1 text-2xl font-bold leading-tight">{m.q}</h3>
                  <p className="mt-2 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-white/80">{m.a}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <Team variant="trail" font={display} team={team} />

      <section className={`${wrap} pb-20`}>
        <div className="flex flex-wrap items-center justify-between gap-6 border-t border-[#1C2226]/20 pt-8">
          <p className="max-w-xl text-xl font-semibold">Routes across India, Nepal and Bhutan, each with its own dates.</p>
          <Link href="/tours" className="rounded-full bg-[#1C2226] px-7 py-3.5 font-bold text-white hover:bg-black">See all tours</Link>
        </div>
      </section>
    </>
  );
}
