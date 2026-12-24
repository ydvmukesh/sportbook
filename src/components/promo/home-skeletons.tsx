import { t } from "@/lib/i18n";
import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale } from "@/types/sportbook";

const GAME_CARD_PLACEHOLDERS = [0, 1, 2, 3, 4, 5];
const FEED_ROW_PLACEHOLDERS = [0, 1, 2];
const EXPRESS_PANEL_PLACEHOLDERS = [0, 1];
const EXPRESS_LEG_PLACEHOLDERS = [0, 1, 2];

/** Skeleton matching `HomeHeroBlock` (`h-hero` banner + `GameCardsStrip` cards). */
export function HomeHeroSkeleton({
  locale = DEFAULT_LOCALE,
}: {
  locale?: Locale;
}) {
  return (
    <div
      className="-mx-2 mb-3 bg-page px-2 pb-2 md:-mx-3 md:px-3 md:pb-2.5 lg:mx-0 lg:px-0"
      data-ui="main-hero-skeleton"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
    >
      <div className="mb-2 h-hero min-h-hero animate-pulse rounded-md bg-primary-hover/60" />
      <div className="flex gap-2 overflow-hidden pb-2.5">
        {GAME_CARD_PLACEHOLDERS.map((item) => (
          <div
            key={item}
            className="flex w-[calc((100%-0.5rem)/2)] shrink-0 flex-col overflow-hidden rounded-lg bg-primary-hover sm:w-[11.875rem]"
          >
            <div className="aspect-[190/102] w-full animate-pulse bg-white/10" />
            <div className="flex justify-center px-2 py-1.5">
              <div className="h-3 w-20 animate-pulse rounded-sm bg-white/15" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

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
