"use client";

import {
  IconChevronDown,
  IconChevronUp,
  IconInfoCircleFilled,
  IconLockFilled,
  IconPinFilled,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import { formatDisplayOdds } from "@/lib/format-display-odds";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

export type MarketGroupOutcome = {
  id: string;
  label: string;
  odds: number;
  highlighted?: boolean;
  locked?: boolean;
  trend?: "up" | "down";
};

export type MarketGroupCardData = {
  id: string;
  title: string;
  columns?: 1 | 2 | 3 | 4;
  hasInfo?: boolean;
  infoTooltip?: string;
  outcomes: MarketGroupOutcome[];
};

type MarketGroupCardProps = {
  locale: Locale;
  group: MarketGroupCardData;
  eventId: string;
  isPinned: boolean;
  isCollapsed: boolean;
  selectedIds: Set<string>;
  onTogglePin: (groupId: string) => void;
  onToggleCollapse: (groupId: string) => void;
  onSelectOutcome: (groupId: string, outcome: MarketGroupOutcome) => void;
};

/** Reusable collapsible & pinnable market group card (`1X2`, `Team Wins`, `Total`, etc.). */
export function MarketGroupCard({
  locale,
  group,
  eventId,
  isPinned,
  isCollapsed,
  selectedIds,
  onTogglePin,
  onToggleCollapse,
  onSelectOutcome,
}: MarketGroupCardProps) {
  const colsClass =
    group.columns === 1
      ? "grid-cols-1"
      : group.columns === 3
        ? "grid-cols-3"
        : group.columns === 4
          ? "grid-cols-2 lg:grid-cols-4"
          : "grid-cols-2";

  return (
    <div className="overflow-hidden rounded-lg bg-champ-head">
      <div className="flex h-8 items-center justify-between gap-2 px-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onTogglePin(group.id)}
            aria-label={t(locale, "match.normal.pin")}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 transition-colors",
              isPinned
                ? "text-nav-mid"
                : "text-scrollbar-thumb-hover hover:text-nav-mid",
            )}
          >
            <IconPinFilled
              className={cn(
                "size-3.5 transition-transform",
                isPinned && "-rotate-90",
              )}
              aria-hidden
            />
          </button>
          <span className="truncate text-sm font-medium text-text-primary">
            {group.title}
          </span>
          {group.hasInfo ? (
            <SbTooltip
              content={group.infoTooltip ?? group.title}
              disableTooltip={!group.infoTooltip}
            >
              <span className="inline-flex shrink-0 items-center">
                <IconInfoCircleFilled
                  className="size-3.5 shrink-0 text-scrollbar-thumb-hover"
                  aria-hidden
                />
              </span>
            </SbTooltip>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => onToggleCollapse(group.id)}
          aria-expanded={!isCollapsed}
          className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-nav-mid"
        >
          {isCollapsed ? (
            <IconChevronDown className="size-4" stroke={2} aria-hidden />
          ) : (
            <IconChevronUp className="size-4" stroke={2} aria-hidden />
          )}
        </button>
      </div>
      {!isCollapsed ? (
        <div className={cn("grid gap-1 px-1 pb-1", colsClass)}>
          {group.outcomes.map((outcome) => {
            const selId = `${eventId}-${group.id}-${outcome.id}`;
            const isSelected = selectedIds.has(selId);
            return (
              <button
                key={outcome.id}
                type="button"
                disabled={outcome.locked}
                aria-pressed={isSelected}
                onClick={() => {
                  if (outcome.locked) return;
                  onSelectOutcome(group.id, outcome);
                }}
                className={cn(
                  "relative flex items-center justify-between gap-2 rounded-md border-0 px-2.5 py-1.75 text-sm transition-colors",
                  outcome.locked
                    ? "cursor-not-allowed bg-surface-main/75 text-scrollbar-thumb-hover"
                    : isSelected
                      ? "cursor-pointer bg-market-toggle-hover text-odds-value"
                      : outcome.highlighted
                        ? "cursor-pointer bg-market-highlight hover:bg-market-toggle-hover"
                        : "cursor-pointer bg-surface-main hover:bg-market-toggle-hover",
                )}
              >
                <span
                  className={cn(
                    "inline-flex min-w-0 items-center gap-1.5 text-left",
                    outcome.locked
                      ? "text-scrollbar-thumb-hover"
                      : !isSelected && outcome.trend === "up"
                        ? "text-accent-cta"
                        : !isSelected && outcome.trend === "down"
                          ? "text-live"
                          : "text-text-primary",
                  )}
                >
                  {outcome.locked ? (
                    <IconLockFilled
                      className="size-3.5 shrink-0 text-scrollbar-thumb-hover"
                      aria-hidden
                    />
                  ) : null}
                  <span className="truncate">{outcome.label}</span>
                </span>
                <span
                  className={cn(
                    "shrink-0 tabular-nums",
                    outcome.locked
                      ? "font-medium text-scrollbar-thumb-hover"
                      : !isSelected && outcome.trend === "up"
                        ? "font-semibold text-accent-cta"
                        : !isSelected && outcome.trend === "down"
                          ? "font-semibold text-live"
                          : "font-semibold text-odds-value",
                  )}
                >
                  {formatDisplayOdds(outcome.odds)}
                </span>
                {!outcome.locked && !isSelected && outcome.trend === "up" ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 bottom-0 size-0 border-x-[0.25rem] border-b-[0.3125rem] border-x-transparent border-b-accent-cta/60"
                  />
                ) : null}
                {!outcome.locked && !isSelected && outcome.trend === "down" ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-2.5 size-0 border-x-[0.25rem] border-t-[0.3125rem] border-x-transparent border-t-live/60"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
