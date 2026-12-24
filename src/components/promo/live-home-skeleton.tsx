import { t } from "@/lib/i18n";
import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale } from "@/types/sportbook";

const MATCH_CARD_PLACEHOLDERS = [0, 1, 2, 3];
const LEAGUE_TILE_PLACEHOLDERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const FEED_ROW_PLACEHOLDERS = [0, 1, 2];

/** Skeleton strip matching `LiveMatchCardsStrip` (`148px` tall, `344px` wide cards). */
export function LiveMatchCardsStripSkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <section
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      data-ui="live-match-cards-strip-skeleton"
      className="flex gap-2 overflow-hidden pb-2.5"
    >
      {MATCH_CARD_PLACEHOLDERS.map((item) => (
        <div
          key={item}
          className="flex h-[9.25rem] w-[21.5rem] shrink-0 flex-col justify-between rounded-lg bg-surface-main p-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-3.5 w-36 animate-pulse rounded-sm bg-champ-head" />
            <div className="size-4 animate-pulse rounded-full bg-champ-head" />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="h-3.5 w-40 animate-pulse rounded-sm bg-champ-head" />
              <div className="h-3.5 w-10 animate-pulse rounded-sm bg-champ-head" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="h-3.5 w-36 animate-pulse rounded-sm bg-champ-head" />
              <div className="h-3.5 w-8 animate-pulse rounded-sm bg-champ-head" />
            </div>
          </div>
          <div className="h-3 w-28 animate-pulse rounded-sm bg-champ-head" />
          <div className="flex items-center gap-1">
            <div className="h-control flex-1 animate-pulse rounded-md bg-market-toggle-bg" />
            <div className="h-control flex-1 animate-pulse rounded-md bg-market-toggle-bg" />
            <div className="h-control flex-1 animate-pulse rounded-md bg-market-toggle-bg" />
            <div className="h-control w-10 shrink-0 animate-pulse rounded-md bg-market-toggle-bg" />
          </div>
        </div>
      ))}
    </section>
  );
}

/** Skeleton strip matching `LiveLeagueTilesStrip` (`86 × 84px` tiles). */
export function LiveLeagueTilesStripSkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <section
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      data-ui="live-league-tiles-strip-skeleton"
      className="flex gap-1.5 overflow-hidden pb-2.5"
    >
      {LEAGUE_TILE_PLACEHOLDERS.map((item) => (
        <div
          key={item}
          className="flex h-[5.25rem] w-[5.375rem] shrink-0 flex-col items-center justify-between rounded-lg bg-primary-hover p-2"
        >
          <div className="mt-1 size-6 animate-pulse rounded-full bg-white/15" />
          <div className="flex w-full flex-col items-center gap-1">
            <div className="h-2.5 w-14 animate-pulse rounded-sm bg-white/15" />
            <div className="h-2.5 w-10 animate-pulse rounded-sm bg-white/15" />
          </div>
        </div>
      ))}
    </section>
  );
}

/** Route-level loading skeleton for `/[locale]/live` matching strips + dashboard geometry. */
export function LiveHomeSkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <div
      className="flex flex-col gap-2"
      data-ui="live-home-skeleton"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
    >
      <LiveMatchCardsStripSkeleton locale={locale} />
      <LiveLeagueTilesStripSkeleton locale={locale} />
      <div className="overflow-hidden rounded-lg border border-border-list bg-surface-main">
        <div className="h-[4.5rem] animate-pulse bg-nav-mid/50" />
        <div className="flex flex-col divide-y divide-border-list">
          {FEED_ROW_PLACEHOLDERS.map((row) => (
            <div key={row} className="flex flex-col gap-2 p-3">
              <div className="h-5 w-48 animate-pulse rounded-sm bg-champ-head" />
              <div className="h-12 w-full animate-pulse rounded-md bg-champ-head/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
