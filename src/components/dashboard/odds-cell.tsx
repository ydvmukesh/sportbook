"use client";

import { cn } from "@/lib/cn";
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
};

export function OddsCell({
  locale,
  eventId,
  homeNameKey,
  awayNameKey,
  outcome,
  compact = false,
}: OddsCellProps) {
  const { addSelection, selections } = useBetSlip();
  const selectionId = `${eventId}-${outcome.id}`;
  const isSelected = selections.some((s) => s.id === selectionId);
  const home = t(locale, homeNameKey);
  const away = t(locale, awayNameKey);
  const outcomeLabel = t(locale, outcome.labelKey);
  const ariaLabel = `${home} ${t(locale, "match.vs")} ${away}, ${outcomeLabel}`;

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={isSelected}
      data-sb="match-odds-cell"
      onClick={() =>
        addSelection({
          id: selectionId,
          eventId,
          homeNameKey,
          awayNameKey,
          outcomeLabelKey: outcome.labelKey,
          odds: outcome.odds,
        })
      }
      className={cn(
        "flex cursor-pointer items-center justify-center border border-[rgb(197_213_229)] px-1",
        "text-sb-2xs font-sb-semibold text-sb-odds-value tabular-nums",
        "h-[var(--sb-layout-odds-cell-height)] rounded-sb-sm bg-sb-surface-odds",
        compact
          ? "min-w-[var(--sb-layout-odds-cell-width-compact)]"
          : "min-w-[var(--sb-layout-odds-cell-width)]",
        "hover:bg-sb-surface-odds-hover",
        "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-accent-cta",
        isSelected && "bg-sb-accent-cta text-white",
      )}
    >
      {outcome.odds.toFixed(2)}
    </button>
  );
}