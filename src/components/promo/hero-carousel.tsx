"use client";

import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { cn } from "@/lib/cn";
import { useEffect, useState } from "react";
import { t } from "@/lib/i18n";
import type { HeroBanner as HeroBannerData, Locale } from "@/types/sportbook";
import { HeroBanner } from "./hero-banner";

const navBtnClass = cn(
  "absolute top-1/2 z-[2] flex size-9 h-12 -translate-y-1/2 cursor-pointer items-center justify-center",
  "border-0 bg-transparent p-0 text-surface-main/80",
  "rounded-sm hover:bg-black/20 hover:text-surface-main",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
);

type HeroCarouselProps = {
  locale: Locale;
  heroes: HeroBannerData[];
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
      aria-label={t(locale, "hero.normal.regionLabel")}
      className="relative h-hero min-h-hero"
      data-ui="main-hero-carousel"
      data-carousel-index={index}
    >
      <HeroBanner locale={locale} hero={hero} />
      {count > 1 ? (
        <>
          <button
            type="button"
            className={cn(navBtnClass, "left-1")}
            aria-label={t(locale, "hero.normal.prev")}
            onClick={() => goTo(index - 1)}
          >
            <IconChevronLeft className="h-5 w-5" stroke={1.75} aria-hidden />
          </button>
          <button
            type="button"
            className={cn(navBtnClass, "right-1")}
            aria-label={t(locale, "hero.normal.next")}
            onClick={() => goTo(index + 1)}
          >
            <IconChevronRight className="h-5 w-5" stroke={1.75} aria-hidden />
          </button>
          <div
            className="absolute inset-x-0 bottom-2 z-[2] flex flex-wrap items-center justify-center gap-1 px-6"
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
                onClick={() => goTo(i)}
                className={cn(
                  "h-1.5 cursor-pointer border-0 rounded-full bg-surface-main/35 p-0",
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
                  i === index ? "w-[1.125rem] bg-surface-main/92" : "w-1.5",
                )}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}