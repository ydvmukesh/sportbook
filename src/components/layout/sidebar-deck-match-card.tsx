"use client";

import {
  IconBrandYoutube,
  IconChevronDown,
  IconCricket,
  IconStar,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SidebarDeckMatchCard as MatchCard } from "@/types/sportbook";
import Link from "next/link";
import { useState } from "react";

function deckMatchHref(match: MatchCard): string {
  return match.href ?? `#event-${match.id}`;
}

function CricketSportIcon() {
  return <IconCricket className="size-4 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />;
}

function StreamPlayIcon() {
  return <IconBrandYoutube className="h-3 w-3 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />;
}

function HollowStarIcon() {
  return <IconStar className="h-3 w-3 shrink-0 text-accent-cta" stroke={1.75} aria-hidden />;
}

function BattingIcon() {
  return <IconCricket className="h-3 w-3 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />;
}

function ChevronDownSmall({ expanded }: { expanded: boolean }) {
  return (
    <IconChevronDown
      className={cn("h-3 w-3 shrink-0 transition-transform", expanded && "rotate-180")}
      stroke={2}
      aria-hidden
    />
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
  const [detailedOpen, setDetailedOpen] = useState(false);
  const home = t(locale, match.homeNameKey);
  const away = t(locale, match.awayNameKey);
  const hasLiveScores = match.homeScore != null || match.awayScore != null;
  const detailedLines =
    match.detailedScoreLines ??
    (hasLiveScores
      ? [match.homeScore, match.awayScore].filter((line): line is string => line != null)
      : []);
  const href = deckMatchHref(match);
  const isActive = match.active === true;
  const eventLabel = `${home} ${t(locale, "match.normal.vs")} ${away}`;

  return (
    <article
      className={cn(
        "relative flex flex-col overflow-hidden transition-colors",
        isActive ? "bg-deck-match-link-active" : "hover:bg-sidebar-row-hover",
      )}
      data-ui="sidebar-deck-match-card"
      data-active={isActive ? "true" : undefined}
    >
      <div className="relative">
        <Link
          href={href}
          className="absolute inset-0 z-0 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-[-0.125rem] focus-visible:outline-nav-mid"
          aria-current={isActive ? "page" : undefined}
          aria-label={eventLabel}
        />
        <div className="pointer-events-none relative z-10 flex flex-col gap-1 p-2 pb-0">
          <div className="flex items-start gap-1.5" data-region="game-teams-details-header">
            <CricketSportIcon />
            <p className="m-0 block min-w-0 flex-1 truncate text-sm text-nav-mid">
              {t(locale, match.headerKey)}
            </p>
            <SbTooltip content={t(locale, "match.normal.stream")} side="top" align="end">
              <button
                type="button"
                className="pointer-events-auto shrink-0 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
                aria-label={t(locale, "match.normal.stream")}
              >
                <StreamPlayIcon />
              </button>
            </SbTooltip>
            {showFavoriteStar ? (
              <SbTooltip content={t(locale, "sidebar.normal.addToFavorites")} side="top" align="end">
                <button
                  type="button"
                  className="pointer-events-auto shrink-0 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
                  aria-label={t(locale, "sidebar.normal.addToFavorites")}
                >
                  <HollowStarIcon />
                </button>
              </SbTooltip>
            ) : null}
          </div>
          <p className="game__label m-0 line-clamp-2 text-xs leading-tooltip text-accent-cta">
            {t(locale, match.metaKey)}
          </p>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            <li className="flex items-center gap-1.5 text-sm text-text-primary">
              <span
                className="size-3 shrink-0 rounded-full border border-border-subtle bg-surface-odds"
                aria-hidden
              />
              <span className="min-w-0 flex-1 truncate">{home}</span>
              {match.homeScore ? (
                <span className="scores__num shrink-0 text-sm font-bold tabular-nums text-text-primary">
                  {match.homeScore}
                </span>
              ) : null}
            </li>
            <li className="flex items-center gap-1.5 text-sm text-text-primary">
              <span
                className="size-3 shrink-0 rounded-full border border-border-subtle bg-surface-odds"
                aria-hidden
              />
              <span className="min-w-0 flex-1 truncate">{away}</span>
              {match.awayScore ? (
                <span className="scores__num flex shrink-0 items-center gap-0.5 text-sm font-bold tabular-nums text-text-primary">
                  {hasLiveScores ? <BattingIcon /> : null}
                  {match.awayScore}
                </span>
              ) : null}
            </li>
          </ul>
        </div>
      </div>
      {hasLiveScores ? (
        <div className="relative z-10 flex flex-col px-2 py-1.5">
          <button
            type="button"
            className="flex w-fit cursor-pointer items-center gap-0.5 border-0 bg-transparent p-0 text-sm text-nav-mid hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
            aria-expanded={detailedOpen}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setDetailedOpen((open) => !open);
            }}
          >
            {t(locale, "sidebar.normal.topGamesDetailedScore")}
            <ChevronDownSmall expanded={detailedOpen} />
          </button>
          {detailedOpen ? (
            <div
              data-region="sidebar-deck-detailed-score"
              className="flex w-25 flex-col items-center gap-0.5 pt-1 text-center"
            >
              {detailedLines.map((line, index) => (
                <p
                  key={`${match.id}-detail-${index}`}
                  className="scores__num m-0 w-full text-sm font-bold leading-tooltip tabular-nums text-text-primary"
                >
                  {line}
                </p>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        className="ui-market__toggle relative z-10 mt-1 flex gap-1 px-2 pb-2"
        data-region="sidebar-deck-market-toggles"
      >
        {match.outcomes.map((outcome) => {
          const selectionId = `${match.id}-${outcome.id}`;
          const isSelected = selections.some((s) => s.id === selectionId);
          const label = t(locale, outcome.labelKey);
          return (
            <button
              key={outcome.id}
              type="button"
              className={cn(
                "flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-1",
                "rounded-md border border-deck-match-border bg-market-toggle-bg px-1.5 py-1 text-xs text-odds-value",
                "hover:bg-market-toggle-hover",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nav-mid",
                isSelected && "bg-market-toggle-active",
              )}
              aria-pressed={isSelected}
              aria-label={`${home} ${t(locale, "match.normal.vs")} ${away}, ${label}`}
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
              <span className="font-bold tabular-nums">{formatOdds(outcome.odds)}</span>
            </button>
          );
        })}
      </div>
    </article>
  );
}