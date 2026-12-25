import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  feedDoubleChanceGroupClassName,
  feedMainMarketStackClassName,
  feedMarketsRowStackClassName,
  feedMoreMarketsWidthClassName,
} from "@/lib/match-feed-responsive";
import type { Locale, SportEvent } from "@/types/sportbook";
import { MatchMoreMarkets } from "./match-more-markets";
import { MatchOddsEmptyState } from "./match-odds-empty-state";
import { OddsCell } from "./odds-cell";

type EventMarketsRowProps = {
  locale: Locale;
  event: SportEvent;
  moreExpanded?: boolean;
  onToggleMore?: () => void;
};

const DC_SLOT_IDS = ["1x", "12", "2x"] as const;

/** P5.8 — 1X2 + double chance + more markets (reference desktop row). */
export function EventMarketsRow({
  locale,
  event,
  moreExpanded = false,
  onToggleMore,
}: EventMarketsRowProps) {
  const mainMarket = event.markets[0];
  if (!mainMarket) return null;

  const extended =
    event.doubleChance != null || (event.extraMarketsCount ?? 0) > 0;
  const dcById = new Map(event.doubleChance?.map((o) => [o.id, o]) ?? []);
  const scoreText = event.scoreText
    ? event.scoreText.home
    : event.score
      ? `${event.score.home}:${event.score.away}`
      : undefined;

  return (
    <div
      className={cn("flex self-stretch items-stretch", feedMarketsRowStackClassName)}
      role="group"
      aria-label={t(locale, "match.normal.mainMarket")}
      data-ui="match-markets-row"
      data-extended={extended ? "true" : "false"}
    >
      <div
        className={cn(
          "grid w-[13.125rem] grid-cols-3 items-center gap-1.5 border-l border-border-list py-1.5 pl-2.5",
          extended && "pr-2.5",
          feedMainMarketStackClassName,
        )}
      >
        {mainMarket.outcomes.map((outcome) =>
          outcome.odds == null ? (
            <MatchOddsEmptyState key={outcome.id} locale={locale} compact={extended} />
          ) : (
            <OddsCell
              key={outcome.id}
              locale={locale}
              eventId={event.id}
              homeNameKey={event.home.nameKey}
              awayNameKey={event.away.nameKey}
              outcome={outcome}
              compact={extended}
              isLive={event.isLive}
              scoreText={scoreText}
            />
          ),
        )}
      </div>
      {extended ? (
        <>
          <div
            className={cn(
              "grid w-[13.125rem] grid-cols-3 items-center gap-1.5 border-l border-border-list px-2 py-1.5",
              feedDoubleChanceGroupClassName,
            )}
          >
            {DC_SLOT_IDS.map((slotId) => {
              const outcome = dcById.get(slotId);
              if (!outcome || outcome.odds == null) {
                return <MatchOddsEmptyState key={slotId} locale={locale} compact />;
              }
              return (
                <OddsCell
                  key={outcome.id}
                  locale={locale}
                  eventId={event.id}
                  homeNameKey={event.home.nameKey}
                  awayNameKey={event.away.nameKey}
                  outcome={outcome}
                  compact
                  isLive={event.isLive}
                  scoreText={scoreText}
                />
              );
            })}
          </div>
          <div
            className={cn(
              "flex shrink-0 items-stretch justify-center border-l border-border-list",
              feedMoreMarketsWidthClassName,
            )}
          >
            {event.extraMarketsCount != null && event.extraMarketsCount > 0 ? (
              <MatchMoreMarkets
                locale={locale}
                count={event.extraMarketsCount}
                hasNew={event.hasNewMarkets}
                expanded={moreExpanded}
                onToggle={onToggleMore}
              />
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}