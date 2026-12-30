"use client";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/scrollbar";

import { IconWorld } from "@tabler/icons-react";
import Image from "next/image";
import { A11y, FreeMode, Mousewheel, Scrollbar } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { LiveLeagueTilesStripSkeleton } from "@/components/dashboard/live-home-skeleton";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { SwiperEdgeFades, useSwiperEdgeFade } from "@/components/ui/swiper-edge-fades";
import { useRemPx } from "@/hooks/use-rem-px";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Championship, Locale } from "@/types/sportbook";

const SPORT_ICON_MAP: Record<string, string> = {
  cricket: "sports:66",
  football: "sports:1",
  basketball: "sports:3",
  tennis: "sports:4",
  esports: "sports:40",
  "ice-hockey": "sports:2",
  volleyball: "sports:6",
  "table-tennis": "sports:10",
  "horse-racing": "sports:44",
};

type LiveLeagueTilesStripProps = {
  locale: Locale;
  championships: Championship[];
  isLoading?: boolean;
};

/** Horizontal Swiper strip of championship quick-filter tiles below live match cards. */
export function LiveLeagueTilesStrip({
  locale,
  championships,
  isLoading = false,
}: LiveLeagueTilesStripProps) {
  const { selectedSportId, setSelectedSportId } = useSportsNav();
  const { edgeState, isScrolling, swiperEdgeProps } = useSwiperEdgeFade();
  const spaceBetweenPx = useRemPx(0.375, 6);

  if (isLoading) {
    return <LiveLeagueTilesStripSkeleton locale={locale} />;
  }

  if (championships.length === 0) return null;

  return (
    <section
      aria-label={t(locale, "sidebar.normal.topCompetitions")}
      data-ui="live-league-tiles-strip"
    >
      <div className="relative">
        <Swiper
          modules={[FreeMode, Mousewheel, Scrollbar, A11y]}
          slidesPerView="auto"
          spaceBetween={spaceBetweenPx}
          freeMode={{ enabled: true, sticky: false }}
          mousewheel={{ forceToAxis: true }}
          grabCursor
          scrollbar={{ draggable: true }}
          {...swiperEdgeProps}
          className={cn(
            "w-full !pb-2.5",
            "[&:not(.swiper-initialized)_.swiper-wrapper]:gap-1.5",
            "[&_.swiper-scrollbar]:!bottom-0 [&_.swiper-scrollbar]:!left-0 [&_.swiper-scrollbar]:!h-1 [&_.swiper-scrollbar]:!w-full [&_.swiper-scrollbar]:rounded-full [&_.swiper-scrollbar]:!bg-transparent",
            "[&_.swiper-scrollbar-drag]:cursor-pointer [&_.swiper-scrollbar-drag]:rounded-full [&_.swiper-scrollbar-drag]:!bg-scrollbar-thumb",
          )}
        >
          {championships.map((champ) => {
            const isSelected = selectedSportId === champ.sportId;
            const label = t(locale, champ.nameKey);
            return (
              <SwiperSlide key={champ.id} className="!w-[5.375rem]">
                <SbTooltip content={label} side="top" disableTooltip={isScrolling}>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedSportId(isSelected ? "" : champ.sportId)
                    }
                    style={{ backgroundImage: "var(--gradient-live-tile-glow)" }}
                    className={cn(
                      "relative flex h-[5.25rem] w-full cursor-pointer flex-col items-center justify-between overflow-hidden rounded-lg border-0 p-2 text-center text-white transition-colors",
                      isSelected
                        ? "bg-primary ring-1 ring-white/40"
                        : "bg-primary-hover hover:bg-primary",
                    )}
                  >
                    <span className="absolute top-1 right-1 text-white/90">
                      <SidebarSportIcon
                        token={SPORT_ICON_MAP[champ.sportId] ?? "sports:1"}
                        className="size-3.5"
                      />
                    </span>
                    <span className="shrink-0 mt-0 flex size-8 items-center justify-center rounded-full border border-white/25 bg-white/10">
                      {champ.flagSrc ? (
                        <Image
                          src={champ.flagSrc}
                          alt=""
                          width={22}
                          height={22}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <IconWorld className="w-full h-full text-white/90" stroke={1.5} aria-hidden />
                      )}
                    </span>
                    <span className="line-clamp-2 w-full text-xs leading-tight font-medium text-white">
                      {label}
                    </span>
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
                      style={{
                        backgroundImage: "var(--gradient-live-tile-highlight)",
                        boxShadow: "var(--shadow-live-tile-highlight)",
                      }}
                    />
                  </button>
                </SbTooltip>
              </SwiperSlide>
            );
          })}
        </Swiper>
        <SwiperEdgeFades edgeState={edgeState} />
      </div>
    </section>
  );
}
