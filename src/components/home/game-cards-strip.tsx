"use client";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/scrollbar";
import Image from "next/image";
import { useState } from "react";
import { useRemPx } from "@/hooks/use-rem-px";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, FreeMode, Mousewheel, Scrollbar } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { GameCard, Locale } from "@/types/sportbook";

const GAME_GRADIENT_VAR: Record<GameCard["variant"], string> = {
  "1xgames": "var(--gradient-game-1xgames)",
  crash: "var(--gradient-game-crash)",
  crystal: "var(--gradient-game-crystal)",
  hot: "var(--gradient-game-hot)",
  slots: "var(--gradient-game-slots)",
  roulette: "var(--gradient-game-roulette)",
  poker: "var(--gradient-game-poker)",
  western: "var(--gradient-game-western)",
  solitaire: "var(--gradient-game-solitaire)",
  dice: "var(--gradient-game-dice)",
  crashPoint: "var(--gradient-game-crashPoint)",
};

type GameCardsStripProps = {
  locale: Locale;
  games: GameCard[];
};

export function GameCardsStrip({ locale, games }: GameCardsStripProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [edgeState, setEdgeState] = useState({ atStart: true, atEnd: false });
  const spaceBetweenPx = useRemPx(0.375, 6);

  if (games.length === 0) return null;

  function syncEdges(swiper: SwiperInstance) {
    setEdgeState((prev) =>
      prev.atStart === swiper.isBeginning && prev.atEnd === swiper.isEnd
        ? prev
        : { atStart: swiper.isBeginning, atEnd: swiper.isEnd },
    );
  }

  return (
    <section
      aria-label={t(locale, "games.normal.stripLabel")}
      data-region="main-game-strip"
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
          onSwiper={syncEdges}
          onSlideChange={syncEdges}
          onProgress={syncEdges}
          onReachBeginning={syncEdges}
          onReachEnd={syncEdges}
          onFromEdge={syncEdges}
          className={cn(
            "w-full !pb-2.5",
            "[&:not(.swiper-initialized)_.swiper-wrapper]:gap-1.5",
            "[&_.swiper-scrollbar]:!bottom-0 [&_.swiper-scrollbar]:!left-0 [&_.swiper-scrollbar]:!h-1 [&_.swiper-scrollbar]:!w-full [&_.swiper-scrollbar]:rounded-full [&_.swiper-scrollbar]:!bg-transparent",
            "[&_.swiper-scrollbar-drag]:cursor-pointer [&_.swiper-scrollbar-drag]:rounded-full [&_.swiper-scrollbar-drag]:!bg-scrollbar-thumb",
          )}
        >
          {games.map((game) => {
            const selected = activeId === game.id;
            const label = t(locale, game.labelKey);
            return (
              <SwiperSlide
                key={game.id}
                className="!w-[calc((100%-0.375rem)/2)] sm:!w-[11.875rem]"
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  data-ui="game-strip-card"
                  onClick={() => setActiveId(selected ? null : game.id)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col items-stretch overflow-hidden border border-transparent",
                    "rounded-lg bg-primary-hover p-0 text-left transition-colors hover:bg-primary-emphasis",
                    selected && "border-accent-cta shadow-[0_0_0_1px_var(--color-accent-cta)]",
                  )}
                >
                  <span
                    className="relative flex aspect-[190/102] w-full items-center justify-center overflow-hidden"
                    style={game.imageSrc ? undefined : { background: GAME_GRADIENT_VAR[game.variant] }}
                    aria-hidden={!game.imageSrc}
                  >
                    {game.imageSrc ? (
                      <Image
                        src={game.imageSrc}
                        alt={label}
                        fill
                        sizes="190px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-lg font-extrabold tracking-wide text-surface-main/95 uppercase drop-shadow-sm">
                        {label}
                      </span>
                    )}
                  </span>
                  <span className="w-full truncate px-2 py-0.5 text-center text-sm text-text-on-nav">
                    {label}
                  </span>
                </button>
              </SwiperSlide>
            );
          })}
        </Swiper>
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 bottom-2.5 left-0 z-[2] w-10 bg-gradient-to-r from-page to-transparent transition-opacity duration-200",
            edgeState.atStart ? "opacity-0" : "opacity-100",
          )}
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 right-0 bottom-2.5 z-[2] w-10 bg-gradient-to-l from-page to-transparent transition-opacity duration-200",
            edgeState.atEnd ? "opacity-0" : "opacity-100",
          )}
        />
      </div>
    </section>
  );
}