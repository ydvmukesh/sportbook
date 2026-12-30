"use client";

import "swiper/css";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { HeroBanner as HeroBannerData, Locale } from "@/types/sportbook";
import { HeroBanner } from "./hero-banner";

const navBtnClass = cn(
  "absolute top-1/2 z-[2] flex h-[7rem] w-8 -translate-y-1/2 cursor-pointer items-center justify-center",
  "border-0 bg-black/20 p-0 text-surface-main/35 transition-colors",
  "hover:bg-black/45 hover:text-surface-main",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
);

type HeroCarouselProps = {
  locale: Locale;
  heroes: HeroBannerData[];
};

export function HeroCarousel({ locale, heroes }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const swiperRef = useRef<SwiperInstance | null>(null);
  const count = heroes.length;

  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper || !swiper.autoplay) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || count <= 1) {
      swiper.autoplay.stop();
    } else {
      swiper.autoplay.start();
    }
  }, [count]);

  if (count === 0) return null;

  return (
    <section
      aria-label={t(locale, "hero.normal.regionLabel")}
      className="relative h-hero min-h-hero"
      data-ui="main-hero-carousel"
      data-carousel-index={index}
    >
      <Swiper
        modules={[Autoplay, A11y]}
        slidesPerView={1}
        loop={count > 1}
        autoplay={
          count > 1 ? { delay: 4000, disableOnInteraction: false } : false
        }
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            swiper.autoplay?.stop();
          }
        }}
        onSlideChange={(swiper) => setIndex(swiper.realIndex)}
        className="h-full w-full overflow-hidden rounded-md"
      >
        {heroes.map((hero, i) => (
          <SwiperSlide key={hero.id} className="h-full">
            <HeroBanner locale={locale} hero={hero} priority={i === 0} />
          </SwiperSlide>
        ))}
      </Swiper>
      {count > 1 ? (
        <>
          <button
            type="button"
            className={cn(navBtnClass, "left-0 rounded-r-md")}
            aria-label={t(locale, "hero.normal.prev")}
            onClick={() => swiperRef.current?.slidePrev()}
          >
            <IconChevronLeft className="size-7" stroke={1.75} aria-hidden />
          </button>
          <button
            type="button"
            className={cn(navBtnClass, "right-0 rounded-l-md")}
            aria-label={t(locale, "hero.normal.next")}
            onClick={() => swiperRef.current?.slideNext()}
          >
            <IconChevronRight className="size-7" stroke={1.75} aria-hidden />
          </button>
          <div
            className="absolute inset-x-0 bottom-4 z-[2] flex flex-wrap items-center justify-center gap-2 px-6"
            role="tablist"
            aria-label={t(locale, "hero.normal.regionLabel")}
          >
            {heroes.map((h, i) => (
              <button
                key={h.id}
                type="button"
                role="tab"
                aria-label={`${t(locale, "hero.normal.goToSlide")} ${i + 1}`}
                aria-selected={i === index}
                onClick={() => swiperRef.current?.slideToLoop(i)}
                className={cn(
                  "h-2 cursor-pointer rounded-full border-0 bg-surface-main/35 p-0 transition-[width,background-color] duration-300 ease-out",
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
                  i === index ? "w-[1.5rem] bg-surface-main/92" : "w-2 hover:bg-surface-main/60",
                )}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}