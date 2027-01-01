"use client";

import "swiper/css";
import "swiper/css/free-mode";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, FreeMode, Mousewheel } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  buildStatisticSportDatePath,
  DEFAULT_STATISTIC_DATE,
  parseStatisticRoute,
} from "@/lib/statistic-route";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import type { Locale } from "@/types/sportbook";
import type { StatisticSportTab } from "@/types/statistic";

interface StatisticSportsStripProps {
  locale: Locale;
  sports: StatisticSportTab[];
}

export function StatisticSportsStrip({
  locale,
  sports,
}: StatisticSportsStripProps) {
  const pathname = usePathname() ?? "";
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [edgeState, setEdgeState] = useState({ atStart: true, atEnd: false });

  const route = useMemo(() => {
    const idx = pathname.indexOf("/statistic");
    if (idx === -1) return null;
    const rest = pathname
      .slice(idx + "/statistic".length)
      .split("/")
      .filter(Boolean);
    return parseStatisticRoute(rest);
  }, [pathname]);

  const activeSportSlug =
    route?.mode === "sport-date" ||
      route?.mode === "tournament" ||
      route?.mode === "rating"
      ? route.sportSlug
      : (sports[0]?.slug ?? "football");

  const activeDate =
    route?.mode === "overview" ||
      route?.mode === "date" ||
      route?.mode === "sport-date"
      ? route.date
      : DEFAULT_STATISTIC_DATE;

  const syncEdges = (swiper: SwiperInstance) => {
    setEdgeState((prev) =>
      prev.atStart === swiper.isBeginning && prev.atEnd === swiper.isEnd
        ? prev
        : { atStart: swiper.isBeginning, atEnd: swiper.isEnd },
    );
  };

  return (
    <section className="mb-2 overflow-hidden bg-surface-main">
      <header className="bg-statistic-header-bg bg-[linear-gradient(to_right,var(--color-statistic-header-accent)_3px,var(--color-statistic-header-bg)_3px)] bg-origin-padding px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-text-on-nav">
        {t(locale, "statistic.normal.sports")}
      </header>

      <div className="relative flex items-stretch bg-surface-main">
        <button
          type="button"
          onClick={() => swiperRef.current?.slidePrev()}
          disabled={edgeState.atStart}
          aria-label={t(locale, "common.normal.previous")}
          className={cn(
            "flex min-h-20 w-8 shrink-0 items-center justify-center self-stretch text-statistic-header-bg transition-colors outline-none focus:outline-none",
            edgeState.atStart
              ? "cursor-not-allowed opacity-35"
              : "cursor-pointer hover:bg-statistic-row-hover",
          )}
        >
          <IconChevronLeft className="size-6.5" stroke={2} aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1 overflow-hidden">
          <Swiper
            modules={[FreeMode, Mousewheel, A11y]}
            slidesPerView="auto"
            freeMode={{ enabled: true, sticky: false }}
            mousewheel={{ forceToAxis: true }}
            grabCursor
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
              syncEdges(swiper);
            }}
            onSlideChange={syncEdges}
            onReachBeginning={syncEdges}
            onReachEnd={syncEdges}
            onFromEdge={syncEdges}
            className="w-full"
          >
            {sports.map((sport) => {
              const isActive = sport.slug === activeSportSlug;
              return (
                <SwiperSlide
                  key={sport.slug}
                  className="!w-[6.25rem] lg:!w-[calc(100%/9)]"
                >
                  <Link
                    href={buildStatisticSportDatePath(
                      locale,
                      sport.slug,
                      activeDate,
                    )}
                    className={cn(
                      "flex min-h-20 w-full flex-col items-center justify-center gap-2 border-b-[0.1875rem] px-3 py-3 text-sm font-normal text-text-primary transition-colors outline-none focus:outline-none focus-visible:bg-statistic-input-focus-bg",
                      isActive
                        ? "border-statistic-item-active"
                        : "border-transparent hover:bg-statistic-input-focus-bg",
                    )}
                  >
                    <SidebarSportIcon
                      token={sport.iconToken}
                      className="size-8 text-text-primary"
                    />
                    <span className="whitespace-nowrap">{sport.name}</span>
                  </Link>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        <button
          type="button"
          onClick={() => swiperRef.current?.slideNext()}
          disabled={edgeState.atEnd}
          aria-label={t(locale, "common.normal.next")}
          className={cn(
            "flex min-h-20 w-8 shrink-0 items-center justify-center self-stretch text-statistic-header-bg transition-colors outline-none focus:outline-none",
            edgeState.atEnd
              ? "cursor-not-allowed opacity-35"
              : "cursor-pointer hover:bg-statistic-row-hover",
          )}
        >
          <IconChevronRight className="size-6.5" stroke={2} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
