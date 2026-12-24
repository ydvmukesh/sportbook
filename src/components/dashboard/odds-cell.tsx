"use client";

import { IconLock } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import { formatDisplayOdds } from "@/lib/format-display-odds";
import { t } from "@/lib/i18n";
import type { Locale, Outcome } from "@/types/sportbook";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";

type OddsCellProps = {
  locale: Locale;
  eventId: string;
  homeNameKey: string;
  awayNameKey: string;
  outcome: Outcome;
  compact?: boolean;
  isLive?: boolean;
  scoreText?: string;
};

export function OddsCell({
  locale,
  eventId,
  homeNameKey,
  awayNameKey,
  outcome,
  compact = false,
  isLive,
  scoreText,
}: OddsCellProps) {
  const { addSelection, selections } = useBetSlip();
  if (outcome.odds == null) return null;
  const numericOdds = outcome.odds;
  const selectionId = `${eventId}-${outcome.id}`;
  const isSelected = selections.some((s) => s.id === selectionId);
  const home = t(locale, homeNameKey);
  const away = t(locale, awayNameKey);
  const outcomeLabel = t(locale, outcome.labelKey);
  const ariaLabel = `${home} ${t(locale, "match.normal.vs")} ${away}, ${outcomeLabel}`;

  const isLocked = Boolean(outcome.locked);

  return (
    <SbTooltip content={outcomeLabel}>
      <button
        type="button"
        disabled={isLocked}
        aria-label={ariaLabel}
        aria-pressed={isSelected}
        data-ui="match-odds-cell"
        onClick={() => {
          if (isLocked) return;
          addSelection({
            id: selectionId,
            eventId,
            homeNameKey,
            awayNameKey,
            outcomeLabelKey: outcome.labelKey,
            odds: numericOdds,
            trend: outcome.trend,
            isLive,
            scoreText,
          });
        }}
        className={cn(
          "relative flex w-full items-center justify-center border-0 px-2",
          "text-sm font-medium tabular-nums",
          "h-odds-cell rounded-md bg-border-list",
          compact ? "min-w-0" : "min-w-odds-cell",
          isLocked
            ? "cursor-not-allowed text-text-muted"
            : "cursor-pointer hover:bg-market-toggle-hover",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
          isLocked
            ? "text-text-muted"
            : isSelected
              ? "bg-market-toggle-hover text-odds-value"
              : outcome.trend === "up"
                ? "text-accent-cta"
                : outcome.trend === "down"
                  ? "text-live"
                  : "text-odds-value",
        )}
      >
        {formatDisplayOdds(numericOdds)}
        {isLocked ? (
          <IconLock
            className="pointer-events-none absolute -top-1 -right-0.5 size-3 text-nav-mid"
            stroke={2}
            aria-hidden
          />
        ) : null}
        {!isSelected && outcome.trend === "up" ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-0 size-0 border-x-[0.25rem] border-b-[0.3125rem] border-x-transparent border-b-accent-cta/60"
          />
        ) : null}
        {!isSelected && outcome.trend === "down" ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-2.5 size-0 border-x-[0.25rem] border-t-[0.3125rem] border-x-transparent border-t-live/60"
          />
        ) : null}
      </button>
    </SbTooltip>
  );
}