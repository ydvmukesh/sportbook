"use client";

import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { cn } from "@/lib/cn";
import { useState } from "react";
import { t } from "@/lib/i18n";
import type { GameCard, Locale } from "@/types/sportbook";

const GAME_VAR_GRADIENTS: Record<GameCard["variant"], string> = {
  "1xgames": "linear-gradient(135deg, #0b3c9d 0%, #1565c0 100%)",
  crash: "linear-gradient(135deg, #3b1708 0%, #9a3412 55%, #f59e0b 100%)",
  crystal: "linear-gradient(135deg, #4a044e 0%, #701a75 55%, #06b6d4 100%)",
  hot: "linear-gradient(135deg, #1f0a0a 0%, #7f1d1d 55%, #ef4444 100%)",
  slots: "linear-gradient(135deg, #3b0764 0%, #7e22ce 100%)",
  roulette: "linear-gradient(135deg, #052e16 0%, #15803d 100%)",
  poker: "linear-gradient(135deg, #1c1917 0%, #44403c 55%, #1d4ed8 100%)",
  western: "linear-gradient(135deg, #451a03 0%, #92400e 55%, #d97706 100%)",
  solitaire: "linear-gradient(135deg, #1e1b4b 0%, #be123c 55%, #f59e0b 100%)",
  dice: "linear-gradient(135deg, #0f172a 0%, #334155 55%, #a16207 100%)",
  crashPoint: "linear-gradient(135deg, #1e1b4b 0%, #4338ca 55%, #06b6d4 100%)",
};

type GameCardsStripProps = {
  locale: Locale;
  games: GameCard[];
};

export function GameCardsStrip({ locale, games }: GameCardsStripProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  if (games.length === 0) return null;

  return (
    <section
      aria-label={t(locale, "games.normal.stripLabel")}
      data-region="main-game-strip"
    >
      <SbScrollArea
        orientation="horizontal"
        type="auto"
        className="w-full"
      >
        <ul className="m-0 flex list-none snap-x snap-mandatory gap-2 p-0">
          {games.map((game) => {
            const selected = activeId === game.id;
            const label = t(locale, game.labelKey);
            return (
              <li
                key={game.id}
                className="w-[calc((100%-0.5rem)/2)] shrink-0 snap-start sm:w-[11.875rem]"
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
                    className="flex aspect-[2] w-full items-center justify-center overflow-hidden"
                    style={{ background: GAME_VAR_GRADIENTS[game.variant] }}
                    aria-hidden
                  >
                    <span className="text-lg font-extrabold tracking-wide text-white/95 uppercase drop-shadow-sm">
                      {label}
                    </span>
                  </span>
                  <span className="w-full truncate px-2 py-0.5 text-center text-sm  text-text-on-nav">
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </SbScrollArea>
    </section>
  );
}