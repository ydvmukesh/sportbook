"use client";

import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { cn } from "@/lib/cn";
import { useState } from "react";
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
                    style={{ background: GAME_GRADIENT_VAR[game.variant] }}
                    aria-hidden
                  >
                    <span className="text-lg font-extrabold tracking-wide text-surface-main/95 uppercase drop-shadow-sm">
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