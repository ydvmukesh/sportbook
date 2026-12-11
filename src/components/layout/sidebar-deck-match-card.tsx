"use client";

import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SidebarDeckMatchCard as MatchCard } from "@/types/sportbook";

function CricketSportIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-5 w-5 shrink-0 text-sb-nav-mid" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M32 28a4 4 0 11-8 0 4 4 0 018 0zM3.9 25.3L.3 29a1 1 0 000 1.4l1.4 1.4c.4.4 1 .4 1.4 0l3.6-3.6L4 25.3zM31.4 4.8L27.2.6a2 2 0 00-2.9 0L10.2 14.7a2 2 0 000 2.9l.7.7-5.6 5.6 2.8 2.8 5.6-5.6.7.7c.8.8 2.1.8 2.9 0L31.4 7.7c.8-.8.8-2.1 0-2.9z"
      />
    </svg>
  );
}

function HollowStarIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-sb-accent-cta" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        d="m8 1.2 1.6 3.2 3.5.5-2.5 2.5.6 3.5L8 9.2l-3.2 1.7.6-3.5-2.5-2.5 3.5-.5L8 1.2Z"
      />
    </svg>
  );
}

function formatOdds(value: number): string {
  if (Number.isInteger(value)) return String(value);
  const text = value.toFixed(3);
  return text.replace(/\.?0+$/, "") || text;
}

type SidebarDeckMatchCardProps = {
  locale: Locale;
  match: MatchCard;
  showFavoriteStar?: boolean;
};

export function SidebarDeckMatchCard({
  locale,
  match,
  showFavoriteStar = true,
}: SidebarDeckMatchCardProps) {
  const { addSelection, selections } = useBetSlip();
  const home = t(locale, match.homeNameKey);
  const away = t(locale, match.awayNameKey);

  return (
    <article className="flex flex-col gap-sb-2 p-sb-2">
      <div className="flex items-start gap-sb-2">
        <CricketSportIcon />
        <p className="m-0 min-w-0 flex-1 text-sb-xs font-medium leading-[1.2] text-sb-nav-mid">
          {t(locale, match.headerKey)}
        </p>
        {showFavoriteStar ? (
          <button
            type="button"
            className="shrink-0 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sb-text-primary"
            aria-label={t(locale, "sidebar.addToFavorites")}
          >
            <HollowStarIcon />
          </button>
        ) : null}
      </div>
      <p className="m-0 text-sb-xs leading-[1.25] text-[#8a9a3a]">
        {t(locale, match.metaKey)}
      </p>
      <ul className="m-0 flex list-none flex-col gap-sb-1 p-0">
        <li className="flex items-center gap-sb-2 text-sb-sm font-medium text-sb-text-primary">
          <span
            className="h-5 w-5 shrink-0 rounded-sb-sm bgborder-subtle"
            aria-hidden
          />
          <span className="truncate">{home}</span>
        </li>
        <li className="flex items-center gap-sb-2 text-sb-sm font-medium text-sb-text-primary">
          <span
            className="h-5 w-5 shrink-0 rounded-sb-sm bgborder-subtle"
            aria-hidden
          />
          <span className="truncate">{away}</span>
        </li>
      </ul>
      <div className="flex gap-sb-2">
        {match.outcomes.map((outcome) => {
          const selectionId = `${match.id}-${outcome.id}`;
          const isSelected = selections.some((s) => s.id === selectionId);
          const label = t(locale, outcome.labelKey);
          return (
            <button
              key={outcome.id}
              type="button"
              className={cn(
                "flex flex-1 cursor-pointer items-center justify-between gap-sb-2 rounded-full",
                "border border-sb-border-subtle bg-sb-surface-odds p-sb-1 px-sb-3 text-sb-xs font-medium text-sb-text-primary",
                "hover:border-sb-border-list",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sb-text-primary",
                "aria-pressed:border-sb-accent-cta aria-pressed:bg-[color-mix(in_srgb,var(--sb-color-accent-cta)_12%,white)]",
              )}
              aria-pressed={isSelected}
              aria-label={`${home} ${t(locale, "match.vs")} ${away}, ${label}`}
              onClick={() =>
                addSelection({
                  id: selectionId,
                  eventId: match.id,
                  homeNameKey: match.homeNameKey,
                  awayNameKey: match.awayNameKey,
                  outcomeLabelKey: outcome.labelKey,
                  odds: outcome.odds,
                })
              }
            >
              <span>{label}</span>
              <span className="font-semibold">{formatOdds(outcome.odds)}</span>
            </button>
          );
        })}
      </div>
    </article>
  );
}