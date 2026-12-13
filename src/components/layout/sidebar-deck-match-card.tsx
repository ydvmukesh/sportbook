"use client";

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
  return (
    <svg viewBox="0 0 32 32" className="h-3 w-3 shrink-0 text-nav-mid" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M32 28a4 4 0 11-8 0 4 4 0 018 0zM3.9 25.3L.3 29a1 1 0 000 1.4l1.4 1.4c.4.4 1 .4 1.4 0l3.6-3.6L4 25.3zM31.4 4.8L27.2.6a2 2 0 00-2.9 0L10.2 14.7a2 2 0 000 2.9l.7.7-5.6 5.6 2.8 2.8 5.6-5.6.7.7c.8.8 2.1.8 2.9 0L31.4 7.7c.8-.8.8-2.1 0-2.9z"
      />
    </svg>
  );
}

function StreamPlayIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-nav-mid" aria-hidden>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M2.67 1.33A2.67 2.67 0 0 0 0 4v8c0 1.47 1.2 2.67 2.67 2.67h10.66c1.48 0 2.67-1.2 2.67-2.67V4c0-1.47-1.2-2.67-2.67-2.67H2.67ZM6 11.46 12 8 6 4.54v6.92Z"
      />
    </svg>
  );
}

function HollowStarIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-accent-cta" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        d="m8 1.2 1.6 3.2 3.5.5-2.5 2.5.6 3.5L8 9.2l-3.2 1.7.6-3.5-2.5-2.5 3.5-.5L8 1.2Z"
      />
    </svg>
  );
}

function BattingIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-3 w-3 shrink-0 text-nav-mid" aria-hidden>
      <path
        fill="currentColor"
        d="M31.4 4.8L27.2.6a2 2 0 00-2.9 0L10.2 14.7a2 2 0 000 2.9l.7.7-5.6 5.6 2.8 2.8 5.6-5.6.7.7c.8.8 2.1.8 2.9 0L31.4 7.7c.8-.8.8-2.1 0-2.9z"
      />
    </svg>
  );
}

function ChevronDownSmall({ expanded }: { expanded: boolean }) {
  return (
    <svg
      viewBox="0 0 12 8"
      className={cn("h-2 w-2 shrink-0 transition-transform", expanded && "rotate-180")}
      aria-hidden
    >
      <path fill="currentColor" d="M1.2.4 6 5.2 10.8.4l1.2 1.2L6 7.6.4 1.6z" />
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
        isActive ? "bg-deck-match-link-active" : "hover:bg-deck-match-link-hover",
      )}
      data-ui="sidebar-deck-match-card"
      data-active={isActive ? "true" : undefined}
    >
      <div className="relative">
        <Link
          href={href}
          className="absolute inset-0 z-0 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-nav-mid"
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