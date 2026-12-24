"use client";

import Image from "@/components/Image";
import { Suspense, type ComponentProps } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, EffectCoverflow, Keyboard, Navigation, Pagination } from "swiper/modules";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import { sampleCards, pricedIn, type TourCardData } from "@/lib/tours/cards";
import { Price } from "@/components/locale/currency";
import TourLink from "./TourLink";

/** 3D coverflow slider of tours. `font` is the display font of the page it sits on. */
function TourSliderInner({ font, dark = false, id = "tours", titleSize = "text-4xl", tours = sampleCards }: { font: string; tours?: TourCardData[]; dark?: boolean; id?: string; titleSize?: string }) {
  const btn = `grid size-12 place-items-center rounded-full border transition ${
    dark ? "border-white/30 hover:bg-white hover:text-black" : "border-[#1C2226]/25 hover:bg-[#1C2226] hover:text-white"
  }`;
  return (
    <div className="relative">
      <div className="mb-8 flex justify-end gap-2">
        <button className={`${id}-prev ${btn}`} aria-label="Previous tour">
          <ArrowLeft className="size-5" />
        </button>
        <button className={`${id}-next ${btn}`} aria-label="Next tour">
          <ArrowRight className="size-5" />
        </button>
      </div>
      <Swiper
        modules={[EffectCoverflow, Autoplay, Keyboard, Navigation, Pagination, A11y]}
        effect="coverflow"
        coverflowEffect={{ rotate: 28, stretch: 0, depth: 220, modifier: 1, slideShadows: false }}
        centeredSlides
        loop={tours.length > 4}
        grabCursor
        slidesPerView={1.25}
        spaceBetween={16}
        breakpoints={{ 640: { slidesPerView: 2.1 }, 1024: { slidesPerView: 3 } }}
        autoplay={{ delay: 3800, disableOnInteraction: true, pauseOnMouseEnter: true }}
        keyboard={{ enabled: true }}
        navigation={{ prevEl: `.${id}-prev`, nextEl: `.${id}-next` }}
        pagination={{ clickable: true }}
        className={`rb-tour-swiper !pb-14 ${dark ? "rb-dark" : ""}`}
      >
        {tours.map((t) => (
          <SwiperSlide key={t.slug}>
            <TourLink tour={t} className="group relative block aspect-[3/4] overflow-hidden rounded-3xl bg-black text-white">
              <Image src={t.image} width={900} height={675} sizes="(min-width: 640px) 460px, 80vw" alt="" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-[#1C2226]">
                {t.nights} nights
              </span>
              <div className="absolute inset-x-0 bottom-0 p-6">
                <h3 className={`${font} ${titleSize} leading-[0.95]`}>{t.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-white/75">{t.places}</p>
                <p className="mt-4 flex items-baseline justify-between">
                  <span className="text-sm text-white/70">
                    {pricedIn(t.prices).length ? <>From <Price prices={t.prices} className="text-xl font-bold text-white" /></> : "Price on request"}
                  </span>
                  {t.altFt && <span className="text-sm text-white/70">Up to {t.altFt.toLocaleString("en-GB")} ft</span>}
                </p>
              </div>
            </TourLink>
          </SwiperSlide>
        ))}
      </Swiper>
      <style>{`
        .rb-tour-swiper .swiper-pagination-bullet { width: 10px; height: 10px; background: #1C2226; opacity: .25 }
        .rb-tour-swiper .swiper-pagination-bullet-active { width: 28px; border-radius: 99px; background: #EF7F1A; opacity: 1 }
        .rb-tour-swiper.rb-dark .swiper-pagination-bullet { background: #fff }
        .rb-tour-swiper.rb-dark .swiper-pagination-bullet-active { background: #EF7F1A }
        .rb-tour-swiper .swiper-slide { transition-property: transform, opacity }
        .rb-tour-swiper .swiper-slide:not(.swiper-slide-active) { opacity: .55 }
      `}</style>
    </div>
  );
}

/* Swiper reads the clock while rendering, so it streams in behind a Suspense boundary. */
export default function TourSlider(props: ComponentProps<typeof TourSliderInner>) {
  return (
    <Suspense fallback={<div className="aspect-[3/1] w-full" />}>
      <TourSliderInner {...props} />
    </Suspense>
  );
}
