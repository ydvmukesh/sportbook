"use client";

import Link from "next/link";
import { useState } from "react";
import {
  IconBrandYoutube,
  IconChartBar,
  IconChevronDown,
  IconCricket,
  IconList,
  IconPuzzle,
  IconSoccerField,
  IconTrendingUp,
  IconUsers,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { useStreamActions } from "@/components/dashboard/stream-action-context";
import { cn } from "@/lib/cn";
import {
  feedDoubleChanceGroupClassName,
  feedMoreMarketsWidthClassName,
  feedRowGridStackClassName,
  feedScoreSummaryClassName,
} from "@/lib/match-feed-responsive";
import { t } from "@/lib/i18n";
import { buildLocalePath } from "@/lib/locale";
import type { Locale, BettingPanelStreamTarget, SportEvent } from "@/types/sportbook";
import { EventRowControls } from "./event-row-controls";
import { EventMarketsDrawer } from "./event-markets-drawer";
import { EventMarketsRow } from "./event-markets-row";
import { MatchMoreMarkets } from "./match-more-markets";
import { MatchOddsEmptyState } from "./match-odds-empty-state";
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";

type EventRowProps = {
  locale: Locale;
  event: SportEvent;
  champHref?: string;
  showBetConstructor?: boolean;
  isPinned?: boolean;
  onTogglePin?: (eventId: string) => void;
  onOpenStream?: (item: BettingPanelStreamTarget) => void;
};

function formatKickoff(iso: string, locale: Locale): string {
  const d = new Date(iso);
  const datePart = d.toLocaleDateString(locale === "en" ? "en-GB" : locale, {
    day: "2-digit",
    month: "2-digit",
  });
  const timePart = d.toLocaleTimeString(locale === "en" ? "en-GB" : locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${datePart} / ${timePart}`;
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
  { id: "2nd-innings", labelKey: "match.normal.subGame2ndInnings", extraMarketsCount: 10 },
  { id: "quick-events", labelKey: "match.normal.subGameQuickEvents", extraMarketsCount: 0 },
  { id: "quick-events-2nd-innings", labelKey: "match.normal.subGameQuickEvents2ndInnings", extraMarketsCount: 8 },
  { id: "stats", labelKey: "match.normal.subGameStats", extraMarketsCount: 0 },
  { id: "stats-2nd-innings", labelKey: "match.normal.subGameStats2ndInnings", extraMarketsCount: 48 },
] as const;

export function EventRow({
  locale,
  event,
  champHref,
  showBetConstructor = false,
  isPinned,
  onTogglePin,
  onOpenStream,
}: EventRowProps) {
  const [showSubGames, setShowSubGames] = useState(false);
  const [showAllMarkets, setShowAllMarkets] = useState(false);
  const [openSubGameId, setOpenSubGameId] = useState<string | null>(null);
  const { activeStreams, openStream, closeStream } = useStreamActions();
  const isStreamActive = activeStreams.some((s) => s.id === event.id);
  const eventSlug = event.slug ?? event.id;
  const eventHref = champHref
    ? `${champHref}/${eventSlug}`
    : buildLocalePath(locale, "live", event.championshipId, eventSlug);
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
          feedRowGridStackClassName,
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
              <Link
                href={eventHref}
                className="group/match flex min-w-0 flex-1 flex-col gap-0.5 overflow-hidden no-underline"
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
                    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-text-primary tabular-nums">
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
                    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-text-primary tabular-nums">
                      {event.battingTeam === "away" ? (
                        <IconCricket className="size-3 shrink-0 text-text-primary" stroke={1.75} aria-hidden />
                      ) : null}
                      <span>{event.scoreText ? event.scoreText.away : event.score?.away}</span>
                    </span>
                  ) : null}
                </div>
              </Link>
              {event.scoreSummary ? (
                <div className={cn("flex shrink-0 flex-col gap-0.5 whitespace-nowrap border-l border-border-list pl-2 text-right text-sm font-normal text-text-primary tabular-nums", feedScoreSummaryClassName)}>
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
          <div
            className={cn(
              "flex items-center justify-between gap-2 text-xs",
              event.isLive ? "text-text-primary" : "text-nav-mid",
            )}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              <span>
                {event.statusTextKey
                  ? t(locale, event.statusTextKey)
                  : event.isLive
                    ? "Event in progress"
                    : formatKickoff(event.startTime, locale)}
              </span>
              {event.isLive ? (
                <span className="inline-flex items-center gap-1.5">
                  {event.streamAvailable ? (
                    <SbTooltip content={t(locale, "match.normal.stream")}>
                      <button
                        type="button"
                        aria-pressed={isStreamActive}
                        aria-label={t(locale, "match.normal.stream")}
                        onClick={() => {
                          if (isStreamActive) {
                            closeStream(event.id);
                          } else if (onOpenStream) {
                            onOpenStream({ id: event.id, href: eventHref });
                          } else {
                            openStream({ id: event.id, href: eventHref });
                          }
                        }}
                        className={cn(
                          "inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 transition-colors",
                          isStreamActive
                            ? "text-accent-cta"
                            : "text-text-primary hover:text-scrollbar-thumb-hover",
                        )}
                      >
                        <IconBrandYoutube className="size-3.5" stroke={1.75} aria-hidden />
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
                          className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-primary transition-colors hover:text-scrollbar-thumb-hover"
                        >
                          <Icon className="size-3.5" stroke={1.75} aria-hidden />
                        </button>
                      </SbTooltip>
                    );
                  })}
                  {showBetConstructor ? (
                    <SbTooltip content={t(locale, "match.normal.betConstructor")}>
                      <button
                        type="button"
                        aria-label={t(locale, "match.normal.betConstructor")}
                        className="inline-flex h-4 w-5 cursor-pointer items-center justify-center rounded-sm border-0 bg-accent-cta/15 p-0 text-accent-cta transition-colors hover:bg-accent-cta/25"
                      >
                        <IconPuzzle className="size-3.5" stroke={1.75} aria-hidden />
                      </button>
                    </SbTooltip>
                  ) : null}
                </span>
              ) : null}
            </div>
            {event.isLive && !event.hideSubGames ? (
              <SbTooltip content={subGamesTooltip}>
                <button
                  type="button"
                  aria-label={subGamesTooltip}
                  aria-expanded={showSubGames}
                  onClick={() => setShowSubGames((prev) => !prev)}
                  className={cn(
                    "-mb-1.5 inline-flex h-[1.375rem] w-[1.625rem] shrink-0 cursor-pointer items-center justify-center border-0 transition-colors",
                    showSubGames
                      ? "bg-nav-mid text-text-on-nav"
                      : "bg-transparent text-nav-mid hover:bg-nav-mid hover:text-text-on-nav",
                  )}
                >
                  <IconChevronDown
                    className={cn("size-4 transition-transform", showSubGames && "rotate-180")}
                    stroke={2.25}
                    aria-hidden
                  />
                </button>
              </SbTooltip>
            ) : null}
          </div>
        </div>
        <EventMarketsRow
          locale={locale}
          event={event}
          moreExpanded={showAllMarkets}
          onToggleMore={() => setShowAllMarkets((prev) => !prev)}
        />
      </article>
      {showAllMarkets ? (
        <EventMarketsDrawer locale={locale} event={event} />
      ) : null}
      {showSubGames
        ? subGames.map((sub) => {
          const label = t(locale, sub.labelKey);
          const isSubExpanded = openSubGameId === sub.id;
          return (
            <div key={sub.id}>
              <div
                data-ui="match-subgame-row"
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)_auto] items-stretch border-b border-border-list border-l-[0.1875rem] border-l-accent-cta bg-surface-main",
                  feedRowGridStackClassName,
                )}
              >
                <a
                  href={`${eventHref}/${sub.id}`}
                  onClick={(e) => e.preventDefault()}
                  title={label}
                  className="flex min-w-0 items-center py-2 pl-[0.5625rem] pr-3 text-md font-normal text-text-primary no-underline transition-colors hover:bg-sidebar-menu-section-band hover:underline"
                >
                  <span className="truncate">{label}</span>
                </a>
                <div className="flex self-stretch items-stretch @max-[40rem]/feed:border-t @max-[40rem]/feed:border-border-list">
                  <div
                    className={cn(
                      "grid w-[13.125rem] grid-cols-3 items-center gap-1.5 border-l border-border-list py-1.5 pl-2.5",
                      extended && "pr-2.5",
                      "@max-[40rem]/feed:w-auto @max-[40rem]/feed:flex-1 @max-[40rem]/feed:border-l-0",
                    )}
                    aria-hidden="true"
                  >
                    <MatchOddsEmptyState locale={locale} compact={extended} />
                    <MatchOddsEmptyState locale={locale} compact={extended} />
                    <MatchOddsEmptyState locale={locale} compact={extended} />
                  </div>
                  {extended ? (
                    <>
                      <div
                        className={cn(
                          "grid w-[13.125rem] grid-cols-3 items-center gap-1.5 border-l border-border-list px-2 py-1.5",
                          feedDoubleChanceGroupClassName,
                        )}
                        aria-hidden="true"
                      >
                        <MatchOddsEmptyState locale={locale} compact />
                        <MatchOddsEmptyState locale={locale} compact />
                        <MatchOddsEmptyState locale={locale} compact />
                      </div>
                      <div
                        className={cn(
                          "flex shrink-0 items-stretch justify-center border-l border-border-list",
                          feedMoreMarketsWidthClassName,
                        )}
                      >
                        {sub.extraMarketsCount > 0 ? (
                          <MatchMoreMarkets
                            locale={locale}
                            count={sub.extraMarketsCount}
                            expanded={isSubExpanded}
                            onToggle={() =>
                              setOpenSubGameId((prev) =>
                                prev === sub.id ? null : sub.id,
                              )
                            }
                          />
                        ) : null}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
              {isSubExpanded ? (
                <EventMarketsDrawer locale={locale} event={event} hideSubSections />
              ) : null}
            </div>
          );
        })
        : null}
    </div>
  );
}