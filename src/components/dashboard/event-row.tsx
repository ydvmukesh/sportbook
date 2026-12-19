"use client";

import { useState } from "react";
import {
  IconChartBar,
  IconChevronDown,
  IconCricket,
  IconList,
  IconPlayerPlay,
  IconSoccerField,
  IconTrendingUp,
  IconUsers,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportEvent } from "@/types/sportbook";
import { EventRowControls } from "./event-row-controls";
import { EventMarketsRow } from "./event-markets-row";
import { MatchMoreMarkets } from "./match-more-markets";
import { MatchOddsEmpty } from "./match-odds-empty";
import { TeamFlagIcon } from "./team-flag-icon";

type EventRowProps = {
  locale: Locale;
  event: SportEvent;
  champHref?: string;
  isPinned?: boolean;
  onTogglePin?: (eventId: string) => void;
};

function formatKickoff(iso: string, locale: Locale): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(locale === "en" ? "en-GB" : locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const teamLineClass =
  "grid grid-cols-[14px_minmax(0,1fr)_auto] items-center gap-1.5 leading-[1.25]";

const EVENT_ACTION_BUTTONS = [
  { id: "zone", labelKey: "match.normal.fieldZone", Icon: IconSoccerField },
  { id: "stats", labelKey: "match.normal.stats", Icon: IconChartBar },
  { id: "chart", labelKey: "match.normal.coefGraph", Icon: IconTrendingUp },
  { id: "standings", labelKey: "match.normal.tourTable", Icon: IconList },
  { id: "team-info", labelKey: "match.normal.teamInfo", Icon: IconUsers },
] as const;

const DEFAULT_SUB_GAMES = [
  { id: "quick-events", labelKey: "match.normal.subGameQuickEvents", extraMarketsCount: 142 },
  { id: "stats", labelKey: "match.normal.subGameStats", extraMarketsCount: 37 },
] as const;

export function EventRow({
  locale,
  event,
  champHref,
  isPinned,
  onTogglePin,
}: EventRowProps) {
  const [showSubGames, setShowSubGames] = useState(false);
  const eventSlug = event.slug ?? event.id;
  const eventHref = champHref
    ? `${champHref}/${eventSlug}`
    : `/${locale}/live/${event.championshipId}/${eventSlug}`;
  const subGames = event.subGames ?? DEFAULT_SUB_GAMES;
  const extended =
    event.doubleChance != null || (event.extraMarketsCount ?? 0) > 0;
  const subGamesTooltip = t(
    locale,
    showSubGames ? "match.normal.hideSubGames" : "match.normal.showSubGames",
  );

  return (
    <div data-ui="match-row-group">
      <article
        className={cn(
          "grid min-h-[5rem] grid-cols-[minmax(0,1fr)_auto] items-stretch gap-0",
          "border-b border-border-list bg-surface-main pl-3",
        )}
        data-ui="match-row"
      >
        <div className="flex min-w-0 flex-col justify-between gap-1 py-1.5 pr-3">
          <div className="flex min-w-0 items-center gap-2">
            <EventRowControls
              locale={locale}
              pinned={isPinned}
              onTogglePin={onTogglePin ? () => onTogglePin(event.id) : undefined}
            />
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <a
                href={eventHref}
                onClick={(e) => e.preventDefault()}
                className="group/match flex min-w-0 flex-1 flex-col gap-0.5 no-underline"
              >
                <div className={teamLineClass}>
                  {event.home.flagSrc ? (
                    <TeamFlagIcon
                      src={event.home.flagSrc}
                      label={t(locale, event.home.nameKey)}
                    />
                  ) : (
                    <span className="size-3.5" aria-hidden />
                  )}
                  <span className="truncate text-md font-normal text-text-primary group-hover/match:underline">
                    {t(locale, event.home.nameKey)}
                  </span>
                  {event.scoreText || event.score ? (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-text-primary tabular-nums">
                      {event.battingTeam === "home" ? (
                        <IconCricket className="size-3 shrink-0 text-text-primary" stroke={1.75} aria-hidden />
                      ) : null}
                      <span>{event.scoreText ? event.scoreText.home : event.score?.home}</span>
                    </span>
                  ) : null}
                </div>
                <div className={teamLineClass}>
                  {event.away.flagSrc ? (
                    <TeamFlagIcon
                      src={event.away.flagSrc}
                      label={t(locale, event.away.nameKey)}
                    />
                  ) : (
                    <span className="size-3.5" aria-hidden />
                  )}
                  <span className="truncate text-md font-normal text-text-primary group-hover/match:underline">
                    {t(locale, event.away.nameKey)}
                  </span>
                  {event.scoreText || event.score ? (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-text-primary tabular-nums">
                      {event.battingTeam === "away" ? (
                        <IconCricket className="size-3 shrink-0 text-text-primary" stroke={1.75} aria-hidden />
                      ) : null}
                      <span>{event.scoreText ? event.scoreText.away : event.score?.away}</span>
                    </span>
                  ) : null}
                </div>
              </a>
              {event.scoreSummary ? (
                <div className="flex shrink-0 flex-col gap-0.5 border-l border-border-list pl-2 text-right text-sm font-normal text-text-primary tabular-nums">
                  <div className="flex items-center justify-end gap-2 leading-[1.25]">
                    {event.scoreSummary.home.map((part, idx) => (
                      <span key={idx}>{part}</span>
                    ))}
                  </div>
                  <div className="flex items-center justify-end gap-2 leading-[1.25]">
                    {event.scoreSummary.away.map((part, idx) => (
                      <span key={idx}>{part}</span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-text-primary">
            <div className="flex min-w-0 items-center gap-1.5">
              <span>
                {event.statusTextKey
                  ? t(locale, event.statusTextKey)
                  : event.isLive
                    ? "Event in progress"
                    : formatKickoff(event.startTime, locale)}
              </span>
              {event.isLive ? (
                <span className="inline-flex items-center gap-1">
                  {event.streamAvailable ? (
                    <SbTooltip content={t(locale, "match.normal.stream")}>
                      <button
                        type="button"
                        aria-label={t(locale, "match.normal.stream")}
                        className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-nav-mid transition-colors hover:text-primary-emphasis"
                      >
                        <IconPlayerPlay className="size-3.5" stroke={1.75} aria-hidden />
                      </button>
                    </SbTooltip>
                  ) : null}
                  {EVENT_ACTION_BUTTONS.map(({ id, labelKey, Icon }) => {
                    const label = t(locale, labelKey);
                    return (
                      <SbTooltip key={id} content={label}>
                        <button
                          type="button"
                          aria-label={label}
                          className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-primary/80 transition-colors hover:text-nav-mid"
                        >
                          <Icon className="size-3.5" stroke={1.75} aria-hidden />
                        </button>
                      </SbTooltip>
                    );
                  })}
                </span>
              ) : null}
            </div>
            <SbTooltip content={subGamesTooltip}>
              <button
                type="button"
                aria-label={subGamesTooltip}
                aria-expanded={showSubGames}
                onClick={() => setShowSubGames((prev) => !prev)}
                className={cn(
                  "-mb-1.5 inline-flex h-[1.375rem] w-[1.625rem] shrink-0 cursor-pointer items-center justify-center border-0 transition-colors",
                  showSubGames
                    ? "bg-nav-mid text-white"
                    : "bg-transparent text-nav-mid hover:bg-nav-mid hover:text-white",
                )}
              >
                <IconChevronDown
                  className={cn("size-4 transition-transform", showSubGames && "rotate-180")}
                  stroke={2.25}
                  aria-hidden
                />
              </button>
            </SbTooltip>
          </div>
        </div>
        <EventMarketsRow locale={locale} event={event} />
      </article>
      {showSubGames
        ? subGames.map((sub) => {
          const label = t(locale, sub.labelKey);
          return (
            <div
              key={sub.id}
              data-ui="match-subgame-row"
              className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch border-b border-border-list border-l-[0.1875rem] border-l-accent-cta bg-surface-main"
            >
              <a
                href={`${eventHref}/${sub.id}`}
                onClick={(e) => e.preventDefault()}
                title={label}
                className="flex min-w-0 items-center py-2 pl-[0.5625rem] pr-3 text-md font-normal text-text-primary no-underline transition-colors hover:bg-sidebar-menu-section-band hover:underline"
              >
                <span className="truncate">{label}</span>
              </a>
              <div className="flex self-stretch items-stretch" aria-hidden="true">
                <div
                  className={cn(
                    "grid w-[13.125rem] grid-cols-3 items-center gap-1.5 border-l border-border-list py-1.5 pl-2.5",
                    extended && "pr-2.5",
                  )}
                >
                  <MatchOddsEmpty locale={locale} compact={extended} />
                  <MatchOddsEmpty locale={locale} compact={extended} />
                  <MatchOddsEmpty locale={locale} compact={extended} />
                </div>
                {extended ? (
                  <>
                    <div className="grid w-[13.125rem] grid-cols-3 items-center gap-1.5 border-l border-border-list px-2 py-1.5">
                      <MatchOddsEmpty locale={locale} compact />
                      <MatchOddsEmpty locale={locale} compact />
                      <MatchOddsEmpty locale={locale} compact />
                    </div>
                    <div className="flex w-[4.625rem] items-stretch justify-center border-l border-border-list">
                      <MatchMoreMarkets locale={locale} count={sub.extraMarketsCount} />
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          );
        })
        : null}
    </div>
  );
}