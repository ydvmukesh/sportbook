import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportEvent } from "@/types/sportbook";
import { MatchMoreMarkets } from "./match-more-markets";
import { MatchOddsEmpty } from "./match-odds-empty";
import { OddsCell } from "./odds-cell";

type EventMarketsRowProps = {
  locale: Locale;
  event: SportEvent;
};

const DC_SLOT_IDS = ["1x", "12", "2x"] as const;

/** P5.8 — 1X2 + double chance + more markets (reference desktop row). */
export function EventMarketsRow({ locale, event }: EventMarketsRowProps) {
  const mainMarket = event.markets[0];
  if (!mainMarket) return null;

  const extended =
    event.doubleChance != null || (event.extraMarketsCount ?? 0) > 0;
  const dcById = new Map(event.doubleChance?.map((o) => [o.id, o]) ?? []);

  return (
    <div
      className={cn(
        "grid items-center gap-2 border-l border-border-list pl-3",
        extended
          ? "grid-cols-[repeat(6,72px)_52px]"
          : "grid-cols-[repeat(3,72px)]",
      )}
      role="group"
      aria-label={t(locale, "match.normal.mainMarket")}
      data-ui="match-markets-row"
      data-extended={extended ? "true" : "false"}
    >
      {mainMarket.outcomes.map((outcome) => (
        <OddsCell
          key={outcome.id}
          locale={locale}
          eventId={event.id}
          homeNameKey={event.home.nameKey}
          awayNameKey={event.away.nameKey}
          outcome={outcome}
          compact={extended}
        />
      ))}
      {extended
        ? DC_SLOT_IDS.map((slotId) => {
            const outcome = dcById.get(slotId);
            if (!outcome) {
              return <MatchOddsEmpty key={slotId} locale={locale} compact />;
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
              />
            );
          })
        : null}
      {extended && event.extraMarketsCount != null && event.extraMarketsCount > 0 ? (
        <MatchMoreMarkets locale={locale} count={event.extraMarketsCount} />
      ) : null}
    </div>
  );
}