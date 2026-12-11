"use client";

import { cn } from "@/lib/cn";
import { useState } from "react";
import { t } from "@/lib/i18n";
import type { GameCard, Locale } from "@/types/sportbook";

const GAME_VAR_COLORS: Record<GameCard["variant"], string> = {
  crash: "var(--sb-game-crash)",
  crystal: "var(--sb-game-crystal)",
  hot: "var(--sb-game-hot)",
  slots: "var(--sb-game-slots)",
  roulette: "var(--sb-game-roulette)",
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
      aria-label={t(locale, "games.stripLabel")}
      data-sb-region="main-game-strip"
    >
      <ul className="m-0 flex list-none gap-sb-1 overflow-x-auto p-0 [scrollbar-width:thin]">
        {games.map((game) => {
          const selected = activeId === game.id;
          return (
            <li key={game.id} className="shrink-0">
              <button
                type="button"
                aria-pressed={selected}
                data-sb="game-strip-card"
                onClick={() => setActiveId(selected ? null : game.id)}
                className={cn(
                  "flex w-[5.5rem] cursor-pointer flex-col items-stretch border border-transparent",
                  "rounded-sb-md bg-transparent p-0 text-left",
                  "hover:border-[rgb(49_205_86/35%)]",
                  selected && "border-sb-accent-cta shadow-[0_0_0_1px_var(--sb-color-accent-cta)]",
                )}
              >
                <span
                  className="flex aspect-[1.35] items-center justify-center overflow-hidden rounded-sb-md"
                  style={{ backgroundColor: GAME_VAR_COLORS[game.variant] }}
                  aria-hidden
                >
                  <span className="text-lg font-extrabold text-white uppercase">
                    {t(locale, game.labelKey).charAt(0)}
                  </span>
                </span>
                <span className="mt-0.5 truncate px-0.5 pb-0.5 text-[9px] leading-[1.15] font-semibold text-sb-text-primary uppercase">
                  {t(locale, game.labelKey)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}