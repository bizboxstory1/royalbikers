"use client";

import { Suspense, type ComponentProps } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, EffectCards, Keyboard } from "swiper/modules";
import { Quote } from "lucide-react";
import "swiper/css";
import "swiper/css/effect-cards";
import type { Quote as RiderQuote } from "@/lib/people/schema";
import RiderPhoto from "./RiderPhoto";

const colours = ["#EF7F1A", "#1E3B34", "#7B1E2A", "#1C2226", "#3D4A3F"];

/** Stacked 3D cards you can swipe through */
function TestimonialCardsInner({ font, quotes }: { font: string; quotes: RiderQuote[] }) {
  return (
    <Swiper
      modules={[EffectCards, Autoplay, Keyboard, A11y]}
      effect="cards"
      cardsEffect={{ perSlideOffset: 9, perSlideRotate: 3, slideShadows: false }}
      grabCursor
      loop={quotes.length > 2}
      autoplay={{ delay: 4500, disableOnInteraction: true }}
      keyboard={{ enabled: true }}
      className="!overflow-visible w-[min(440px,82vw)]"
    >
      {quotes.map((t, i) => (
        <SwiperSlide key={t.id} className="rounded-3xl">
          <figure
            className="flex aspect-[4/5] flex-col rounded-3xl p-8 text-white shadow-[0_30px_60px_rgba(0,0,0,.25)]"
            style={{ background: colours[i % colours.length] }}
          >
            <Quote className="size-10 opacity-60" />
            <blockquote className={`${font} mt-6 leading-[1.05] ${t.quote.length > 170 ? "text-xl sm:text-3xl" : "text-3xl sm:text-4xl"}`}>{t.quote}</blockquote>
            <figcaption className="mt-auto flex items-center gap-4 pt-6">
              <RiderPhoto rider={t} className="size-14 rounded-full ring-2 ring-white/70" />
              <span>
                <span className="block font-bold">{t.name}</span>
                <span className="opacity-70">{t.from}</span>
              </span>
            </figcaption>
          </figure>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

/* Swiper reads the clock while rendering, so it streams in behind a Suspense boundary. */
export default function TestimonialCards(props: ComponentProps<typeof TestimonialCardsInner>) {
  return (
    <Suspense fallback={<div className="aspect-[4/5] w-[min(440px,82vw)]" />}>
      <TestimonialCardsInner {...props} />
    </Suspense>
  );
}
