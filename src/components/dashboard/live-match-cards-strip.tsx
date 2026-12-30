"use client";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/scrollbar";

import { IconLock } from "@tabler/icons-react";
import { useState } from "react";
import Link from "next/link";
import { A11y, FreeMode, Mousewheel, Scrollbar } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { CompactMatchCard } from "@/components/ui/compact-match-card";
import { LiveMatchCardsStripSkeleton } from "@/components/dashboard/live-home-skeleton";
import { SwiperEdgeFades, useSwiperEdgeFade } from "@/components/ui/swiper-edge-fades";
import { useRemPx } from "@/hooks/use-rem-px";
import { cn } from "@/lib/cn";
import { formatDisplayOdds } from "@/lib/format-display-odds";
import { t } from "@/lib/i18n";
import { buildLocalePath } from "@/lib/locale";
import { buildLiveEventPath } from "@/lib/sports-route";
import type { DashboardFeed, Locale } from "@/types/sportbook";

const SPORT_ICON_MAP: Record<string, string> = {
  cricket: "sports:66",
  football: "sports:1",
  basketball: "sports:3",
  tennis: "sports:4",
  esports: "sports:40",
  "ice-hockey": "sports:2",
  volleyball: "sports:6",
  "table-tennis": "sports:10",
  "horse-racing": "sports:44",
};

function formatCardDateTime(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${date} / ${time}`;
}

type LiveMatchCardsStripProps = {
  locale: Locale;
  feed: DashboardFeed;
  sportId?: string;
  isLoading?: boolean;
};

/** Horizontal Swiper strip of live match summary cards at the top of `/[locale]/live`. */
export function LiveMatchCardsStrip({
  locale,
  feed,
  sportId,
  isLoading = false,
}: LiveMatchCardsStripProps) {
  const { addSelection, selections } = useBetSlip();
  const [starredIds, setStarredIds] = useState<string[]>([]);
  const { edgeState, isScrolling, swiperEdgeProps } = useSwiperEdgeFade();
  const spaceBetweenPx = useRemPx(0.5, 8);

  if (isLoading) {
    return <LiveMatchCardsStripSkeleton locale={locale} />;
  }

  const cards = feed.championships
    .filter((champ) => !sportId || champ.sportId === sportId)
    .flatMap((champ) =>
      champ.events
        .filter((ev) => ev.isLive)
        .map((ev) => ({ champ, event: ev })),
    );

  if (cards.length === 0) return null;

  return (
    <section aria-label={t(locale, "nav.normal.live")} data-ui="live-match-cards-strip">
      <div className="relative">
        <Swiper
          modules={[FreeMode, Mousewheel, Scrollbar, A11y]}
          slidesPerView="auto"
          spaceBetween={spaceBetweenPx}
          freeMode={{ enabled: true, sticky: false }}
          mousewheel={{ forceToAxis: true }}
          grabCursor
          scrollbar={{ draggable: true }}
          {...swiperEdgeProps}
          className={cn(
            "w-full !pb-2.5",
            "[&:not(.swiper-initialized)_.swiper-wrapper]:gap-2",
            "[&_.swiper-scrollbar]:!bottom-0 [&_.swiper-scrollbar]:!left-0 [&_.swiper-scrollbar]:!h-1 [&_.swiper-scrollbar]:!w-full [&_.swiper-scrollbar]:rounded-full [&_.swiper-scrollbar]:!bg-transparent",
            "[&_.swiper-scrollbar-drag]:cursor-pointer [&_.swiper-scrollbar-drag]:rounded-full [&_.swiper-scrollbar-drag]:!bg-scrollbar-thumb",
          )}
        >
          {cards.map(({ champ, event }) => {
            const isStarred = starredIds.includes(event.id);
            const primaryOutcomes = event.markets[0]?.outcomes ?? [];
            const eventHref =
              buildLiveEventPath(
                champ.sportId,
                { id: champ.id, slug: champ.slug },
                { id: event.id, slug: event.slug },
                locale,
              ) ??
              buildLocalePath(
                locale,
                "live",
                champ.sportId,
                champ.slug ?? champ.id,
                event.slug ?? event.id,
              );

            return (
              <SwiperSlide key={event.id} className="!w-[21.5rem]">
                <CompactMatchCard
                  locale={locale}
                  href={eventHref}
                  sportToken={SPORT_ICON_MAP[champ.sportId] ?? "sports:1"}
                  headerLabel={t(locale, champ.nameKey)}
                  headerBadge="LIVE"
                  streamAvailable={false}
                  isStarred={isStarred}
                  onToggleStar={() =>
                    setStarredIds((prev) =>
                      prev.includes(event.id)
                        ? prev.filter((id) => id !== event.id)
                        : [...prev, event.id],
                    )
                  }
                  home={{
                    name: t(locale, event.home.nameKey),
                    flagSrc: event.home.flagSrc,
                    score: event.scoreText
                      ? event.scoreText.home
                      : event.score != null
                        ? String(event.score.home)
                        : undefined,
                    isBatting: event.battingTeam === "home",
                  }}
                  away={{
                    name: t(locale, event.away.nameKey),
                    flagSrc: event.away.flagSrc,
                    score: event.scoreText
                      ? event.scoreText.away
                      : event.score != null
                        ? String(event.score.away)
                        : undefined,
                    isBatting: event.battingTeam === "away",
                  }}
                  statusText={formatCardDateTime(event.startTime)}
                  statusPosition="bottom"
                  statusClassName="text-sm"
                  showWatermark
                  dataUi="live-match-card"
                  className="h-[9.25rem] w-full rounded-lg bg-surface-main p-0.5"
                >
                  <div className="relative z-10 flex items-center gap-1 px-2 pt-1.5 pb-2">
                    {primaryOutcomes.some((o) => o.odds != null) ? (
                      <>
                        {primaryOutcomes.slice(0, 3).map((outcome) => {
                          const selId = `${event.id}-${outcome.id}`;
                          const isSelected = selections.some((s) => s.id === selId);
                          const isLocked = Boolean(outcome.locked);
                          const shortLabel = t(locale, outcome.labelKey);
                          return (
                            <button
                              key={outcome.id}
                              type="button"
                              disabled={outcome.odds == null || isLocked}
                              aria-pressed={isSelected}
                              onClick={() => {
                                if (outcome.odds == null || isLocked) return;
                                addSelection({
                                  id: selId,
                                  eventId: event.id,
                                  homeNameKey: event.home.nameKey,
                                  awayNameKey: event.away.nameKey,
                                  outcomeLabelKey: outcome.labelKey,
                                  odds: outcome.odds,
                                  isLive: event.isLive,
                                });
                              }}
                              className={cn(
                                "relative flex h-control min-w-0 flex-1 items-center justify-between gap-1",
                                "rounded-md border border-deck-match-border bg-market-toggle-bg px-2 text-sm text-odds-value tabular-nums",
                                isLocked
                                  ? "cursor-not-allowed opacity-60"
                                  : "cursor-pointer hover:bg-market-toggle-hover",
                                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nav-mid",
                                isSelected && !isLocked && "bg-market-toggle-active",
                              )}
                            >
                              <span>{shortLabel}</span>
                              <span className="font-bold tabular-nums">
                                {outcome.odds != null ? formatDisplayOdds(outcome.odds) : "–"}
                              </span>
                              {isLocked ? (
                                <IconLock
                                  className="pointer-events-none absolute -top-1.5 right-0.5 size-3 text-nav-mid"
                                  stroke={2.2}
                                  aria-hidden
                                />
                              ) : null}
                            </button>
                          );
                        })}
                        {event.extraMarketsCount ? (
                          <SbTooltip
                            content={t(locale, "match.normal.showAllMarkets")}
                            side="top"
                            disableTooltip={isScrolling}
                          >
                            <Link
                              href={eventHref}
                              className="flex h-control shrink-0 items-center justify-center rounded-md border border-deck-match-border bg-market-toggle-bg px-2.5 text-sm font-bold text-nav-mid underline tabular-nums hover:bg-market-toggle-hover"
                            >
                              {`+${event.extraMarketsCount}`}
                            </Link>
                          </SbTooltip>
                        ) : null}
                      </>
                    ) : (
                      <SbTooltip
                        content={t(locale, "match.normal.showAllMarkets")}
                        side="top"
                        disableTooltip={isScrolling}
                      >
                        <Link
                          href={eventHref}
                          className="flex h-control w-full items-center justify-center gap-1 rounded-md border border-deck-match-border bg-market-toggle-bg px-2 text-sm text-odds-value no-underline hover:bg-market-toggle-hover"
                        >
                          <span>{t(locale, "match.normal.allAvailableMarkets")}</span>
                          {event.extraMarketsCount ? (
                            <span className="font-bold text-nav-mid underline tabular-nums">
                              {`+${event.extraMarketsCount}`}
                            </span>
                          ) : null}
                        </Link>
                      </SbTooltip>
                    )}
                  </div>
                </CompactMatchCard>
              </SwiperSlide>
            );
          })}
        </Swiper>
        <SwiperEdgeFades edgeState={edgeState} />
      </div>
    </section>
  );
}
