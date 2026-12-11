"use client";

import { cn } from "@/lib/cn";
import { useEffect, useState } from "react";
import { t } from "@/lib/i18n";
import type { HeroBanner, Locale } from "@/types/sportbook";
import { HeroBannerSlide } from "./hero-banner";

const navBtnClass = cn(
  "absolute top-1/2 z-[2] flex size-8 h-11 -translate-y-1/2 cursor-pointer items-center justify-center",
  "border-0 bg-black/25 p-0 text-xl leading-none text-white",
  "rounded-sb-sm hover:bg-black/40",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-accent-cta",
);

type HeroCarouselProps = {
  locale: Locale;
  heroes: HeroBanner[];
};

export function HeroCarousel({ locale, heroes }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const count = heroes.length;

  useEffect(() => {
    if (count <= 1) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [count]);

  if (count === 0) return null;

  const hero = heroes[index]!;

  function goTo(next: number) {
    setIndex((next + count) % count);
  }

  return (
    <section
      aria-label={t(locale, "hero.regionLabel")}
      className="relative h-sb-hero min-h-sb-hero"
      data-sb="main-hero-carousel"
      data-sb-carousel-index={index}
    >
      <HeroBannerSlide locale={locale} hero={hero} />
      {count > 1 ? (
        <>
          <button
            type="button"
            className={cn(navBtnClass, "left-sb-1")}
            aria-label={t(locale, "hero.prev")}
            onClick={() => goTo(index - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className={cn(navBtnClass, "right-sb-1")}
            aria-label={t(locale, "hero.next")}
            onClick={() => goTo(index + 1)}
          >
            ›
          </button>
          <div
            className="absolute inset-x-0 bottom-sb-2 z-[2] flex flex-wrap items-center justify-center gap-1 px-sb-6"
            role="tablist"
            aria-label={t(locale, "hero.regionLabel")}
          >
            {heroes.map((h, i) => (
              <button
                key={h.id}
                type="button"
                role="tab"
                aria-label={`${t(locale, "hero.goToSlide")} ${i + 1}`}
                aria-selected={i === index}
                onClick={() => goTo(i)}
                className={cn(
                  "h-1.5 cursor-pointer border-0 rounded-sb-full bg-white/35 p-0",
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-accent-cta",
                  i === index ? "w-[18px] bg-white/92" : "w-1.5",
                )}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}