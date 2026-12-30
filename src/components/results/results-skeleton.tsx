import { t } from "@/lib/i18n";
import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale } from "@/types/sportbook";

const SPORT_GROUPS = [0, 1, 2];
const CHAMP_ROWS = [0, 1, 2, 3];

/** Skeleton matching `ResultsSportGroup` list inside `ResultsPageView`. */
export function ResultsFeedSkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <div
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      data-ui="results-feed-skeleton"
      className="flex flex-col gap-1.5 rounded-b-lg bg-surface-main p-1"
    >
      {SPORT_GROUPS.map((group) => (
        <div
          key={group}
          className="overflow-clip rounded-md border border-bet-slip-divider bg-surface-main"
        >
          <div className="flex h-9 items-center justify-between border-b border-border-list bg-surface-panel px-3">
            <div className="flex items-center gap-2">
              <div className="size-5 animate-pulse rounded-full bg-champ-head" />
              <div className="h-3.5 w-28 animate-pulse rounded-sm bg-champ-head" />
            </div>
            <div className="size-4 animate-pulse rounded-sm bg-champ-head" />
          </div>
          <div className="flex flex-col gap-1 p-1">
            {CHAMP_ROWS.map((row) => (
              <div
                key={row}
                className="flex min-h-8 items-center justify-between rounded-md border border-border-list bg-express-surface px-2.5 py-1"
              >
                <div className="flex items-center gap-2.5">
                  <div className="size-4 animate-pulse rounded-sm bg-champ-head" />
                  <div className="size-4 animate-pulse rounded-full bg-champ-head" />
                  <div className="h-3.5 w-44 animate-pulse rounded-sm bg-champ-head" />
                </div>
                <div className="size-4 animate-pulse rounded-sm bg-champ-head" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Route-level loading skeleton for `/[locale]/results` matching toolbar + feed geometry. */
export function ResultsPageSkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <div
      data-ui="results-page-skeleton"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      className="flex flex-col"
    >
      <div className="rounded-t-lg bg-nav-mid">
        <div className="flex h-10 items-center justify-between gap-2 border-b border-black/25 px-3">
          <div className="flex items-center gap-4">
            <div className="h-3.5 w-14 animate-pulse rounded-sm bg-white/20" />
            <div className="h-3.5 w-10 animate-pulse rounded-sm bg-white/15" />
            <div className="h-3.5 w-14 animate-pulse rounded-sm bg-white/15" />
          </div>
          <div className="h-7 w-56 animate-pulse rounded-md bg-primary-hover sm:w-64" />
        </div>
        <div className="flex min-h-10 items-center justify-between gap-2 bg-primary-hover px-3">
          <div className="flex items-center gap-3">
            <div className="h-7 w-28 animate-pulse rounded-md bg-white/20" />
            <div className="h-3.5 w-28 animate-pulse rounded-sm bg-white/15" />
            <div className="h-3.5 w-24 animate-pulse rounded-sm bg-white/15" />
            <div className="h-3.5 w-28 animate-pulse rounded-sm bg-white/15" />
          </div>
          <div className="flex items-center gap-2">
            <div className="size-7 animate-pulse rounded-md bg-nav-mid" />
            <div className="size-7 animate-pulse rounded-sm bg-white/15" />
          </div>
        </div>
      </div>
      <ResultsFeedSkeleton locale={locale} />
    </div>
  );
}
