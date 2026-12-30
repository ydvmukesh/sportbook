"use client";

import { IconChevronDown } from "@tabler/icons-react";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { useBettingPanel } from "@/components/layout/shell/betting-panel-provider";
import { CompactMatchCard } from "@/components/ui/compact-match-card";
import { cn } from "@/lib/cn";
import { formatDisplayOdds } from "@/lib/format-display-odds";
import { t } from "@/lib/i18n";
import type { Locale, SidebarDeckMatchCard as MatchCard } from "@/types/sportbook";
import { useState } from "react";

function deckMatchHref(match: MatchCard): string {
  return match.href ?? `#event-${match.id}`;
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

type DeckMatchCardProps = {
  locale: Locale;
  match: MatchCard;
  showFavoriteStar?: boolean;
};

/** Deck row wrapper around `CompactMatchCard` for recommended / top games slides. */
export function DeckMatchCard({
  locale,
  match,
  showFavoriteStar = true,
}: DeckMatchCardProps) {
  const { addSelection, selections } = useBetSlip();
  const { activeStreams, openStream, closeStream } = useBettingPanel();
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
  const isStreamActive = activeStreams.some((s) => s.id === match.id);

  return (
    <CompactMatchCard
      locale={locale}
      href={href}
      headerLabel={t(locale, match.headerKey)}
      showFavoriteStar={showFavoriteStar}
      isStreamActive={isStreamActive}
      onToggleStream={() => {
        if (isStreamActive) {
          closeStream(match.id);
        } else {
          openStream({ id: match.id, href });
        }
      }}
      home={{ name: home, flagSrc: match.homeFlagSrc, score: match.homeScore }}
      away={{ name: away, flagSrc: match.awayFlagSrc, score: match.awayScore, isBatting: hasLiveScores }}
      statusText={t(locale, match.metaKey)}
      statusPosition="belowHeader"
      isActive={isActive}
      dataUi="sidebar-deck-match-card"
    >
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
              <span className="font-bold tabular-nums">
                {formatDisplayOdds(outcome.odds)}
              </span>
            </button>
          );
        })}
      </div>
    </CompactMatchCard>
  );
}