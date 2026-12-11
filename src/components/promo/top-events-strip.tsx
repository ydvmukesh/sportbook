"use client";

import { cn } from "@/lib/cn";
import { useRef } from "react";
import { t } from "@/lib/i18n";
import type { Locale, TopEventPromo } from "@/types/sportbook";

type TopEventsStripProps = {
  locale: Locale;
  items: TopEventPromo[];
};

const CHIP_ACCENTS: Record<
  NonNullable<TopEventPromo["accentVariant"]>,
  string
> = {
  ucl: "linear-gradient(135deg, #1a3d8f 0%, #2d5cb8 55%, #4a8fd4 100%)",
  epl: "linear-gradient(135deg, #1a2f6e 0%, #2a4a9c 50%, #c41e3a 100%)",
  laliga: "linear-gradient(135deg, #1a3578 0%, #f4c430 45%, #c41e3a 100%)",
  bundesliga: "linear-gradient(135deg, #1a1a1a 0%, #d2051e 55%, #f5c400 100%)",
  seriea: "linear-gradient(135deg, #0057a8 0%, #ffffff 42%, #008c45 100%)",
  ligue1: "linear-gradient(135deg, #1a2f8f 0%, #da291c 55%, #ffffff 100%)",
};

const scrollBtnClass = cn(
  "flex size-5 cursor-pointer items-center justify-center border-0 bg-black/22 p-0",
  "text-[0.85rem] leading-none text-white rounded-sb-sm",
  "hover:bg-black/35 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-accent-cta",
);

export function TopEventsStrip({ locale, items }: TopEventsStripProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollTrack(direction: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 180, behavior: "smooth" });
  }

  if (items.length === 0) return null;

  return (
    <section
      aria-label={t(locale, "promo.stripLabel")}
      className={cn(
        "mb-sb-2 flex min-h-sb-top-events items-stretch gap-sb-2 rounded-sb-md px-sb-2 py-sb-2 pl-sb-3",
        "bg-[linear-gradient(180deg,#1a4a86_0%,#276aa5_48%,#2b7bb8_100%)]",
        "shadow-[inset_0_1px_0_rgb(255_255_255/12%)]",
      )}
      data-sb="top-events-strip"
      data-sb-region="main-top-events"
    >
      <div className="flex w-[5.5rem] shrink-0 flex-col justify-between pr-sb-1">
        <p className="m-0 text-sb-xs leading-[1.15] font-extrabold tracking-[0.04em] text-white uppercase">
          {t(locale, "nav.topEvents")}
        </p>
        <div className="flex gap-0.5">
          <button
            type="button"
            className={scrollBtnClass}
            aria-label={t(locale, "promo.scrollPrev")}
            onClick={() => scrollTrack(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className={scrollBtnClass}
            aria-label={t(locale, "promo.scrollNext")}
            onClick={() => scrollTrack(1)}
          >
            ›
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        className="flex min-w-0 flex-1 gap-sb-2 overflow-x-auto scroll-smooth [scrollbar-width:thin]"
        tabIndex={0}
      >
        {items.map((item) => {
          const accent =
            item.accentVariant != null
              ? CHIP_ACCENTS[item.accentVariant]
              : CHIP_ACCENTS.ucl;
          return (
            <article key={item.id} className="w-[11.5rem] shrink-0">
              <div
                className={cn(
                  "flex h-full min-h-[calc(var(--sb-layout-top-events-height)-var(--sb-space-4))]",
                  "items-center justify-between rounded-sb-md px-sb-2 py-sb-2 pl-sb-3",
                  "bg-[linear-gradient(135deg,rgb(18_52_96/92%)_0%,rgb(30_84_142/88%)_100%)]",
                  "shadow-[inset_0_0_0_1px_rgb(255_255_255/10%),0_2px_4px_rgb(0_0_0/15%)]",
                )}
              >
                <span className="text-[clamp(1rem,1.4vw,1.35rem)] leading-none font-extrabold tracking-[0.02em] text-white uppercase">
                  {t(locale, item.titleKey)}
                </span>
                <span
                  className="relative flex size-[3.25rem] items-center justify-center overflow-hidden rounded-sb-sm opacity-95"
                  style={{ background: accent }}
                  aria-hidden
                >
                  <span
                    className={cn(
                      "size-[1.35rem] rounded-full",
                      "bg-[radial-gradient(circle_at_30%_30%,#fff_0%,#e8e8e8_35%,#9aa0a6_100%)]",
                      "shadow-[inset_-2px_-3px_4px_rgb(0_0_0/25%),0_1px_2px_rgb(0_0_0/20%)]",
                    )}
                  />
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}