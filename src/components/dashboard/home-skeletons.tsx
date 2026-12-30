import { HomeHeroSkeleton } from "@/components/promo/home-hero-skeleton";
import { t } from "@/lib/i18n";
import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale } from "@/types/sportbook";

const FEED_ROW_PLACEHOLDERS = [0, 1, 2];
const EXPRESS_PANEL_PLACEHOLDERS = [0, 1];
const EXPRESS_LEG_PLACEHOLDERS = [0, 1, 2];

/** Reusable skeleton matching `MatchDashboardShell` (toolbar + championship rows). */
export function MatchFeedSkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <section
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      data-ui="match-feed-skeleton"
      className="mt-2 overflow-hidden rounded-lg border border-border-subtle bg-surface-main"
    >
      <div className="h-[4.5rem] animate-pulse bg-nav-mid/50" />
      <div className="flex flex-col divide-y divide-border-list">
        {FEED_ROW_PLACEHOLDERS.map((row) => (
          <div key={row} className="flex flex-col gap-2 p-3">
            <div className="h-5 w-48 animate-pulse rounded-sm bg-champ-head" />
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-1 flex-col gap-1.5">
                <div className="h-3.5 w-44 animate-pulse rounded-sm bg-champ-head/80" />
                <div className="h-3.5 w-36 animate-pulse rounded-sm bg-champ-head/80" />
              </div>
              <div className="hidden items-center gap-1.5 sm:flex">
                <div className="h-odds-cell w-[3.75rem] animate-pulse rounded-md bg-market-toggle-bg" />
                <div className="h-odds-cell w-[3.75rem] animate-pulse rounded-md bg-market-toggle-bg" />
                <div className="h-odds-cell w-[3.75rem] animate-pulse rounded-md bg-market-toggle-bg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Skeleton matching `ExpressDaySection` (dual side-by-side panels on desktop). */
export function ExpressDaySkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <section
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      data-ui="express-day-skeleton"
      className="mt-2"
    >
      <div className="grid grid-cols-1 items-start gap-2 lg:grid-cols-2">
        {EXPRESS_PANEL_PLACEHOLDERS.map((panel) => (
          <div
            key={panel}
            className="overflow-hidden rounded-lg border border-border-subtle bg-surface-main"
          >
            <div className="h-9 animate-pulse bg-nav-mid/50" />
            <div className="flex flex-col divide-y divide-border-list p-2.5">
              {EXPRESS_LEG_PLACEHOLDERS.map((leg) => (
                <div key={leg} className="flex items-center justify-between gap-2 py-2">
                  <div className="flex flex-col gap-1">
                    <div className="h-3.5 w-40 animate-pulse rounded-sm bg-champ-head" />
                    <div className="h-3 w-28 animate-pulse rounded-sm bg-champ-head/70" />
                  </div>
                  <div className="h-odds-cell w-[3.75rem] animate-pulse rounded-md bg-market-toggle-bg" />
                </div>
              ))}
            </div>
            <div className="border-t border-border-list p-2.5">
              <div className="h-control w-full animate-pulse rounded-md bg-champ-head" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Route-level loading skeleton for `/` matching hero + match feed + express day. */
export function HomePageSkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <div
      className="flex flex-col"
      data-ui="home-page-skeleton"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
    >
      <HomeHeroSkeleton locale={locale} />
      <MatchFeedSkeleton locale={locale} />
      <ExpressDaySkeleton locale={locale} />
    </div>
  );
}
