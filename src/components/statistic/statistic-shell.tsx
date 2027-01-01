import { Suspense, type ReactNode } from "react";
import { SbTooltipProvider } from "@/components/ui/sb-tooltip";
import { StatisticSidebar } from "@/components/statistic/statistic-sidebar";
import {
  StatisticSidebarSkeleton,
  StatisticSportsStripSkeleton,
} from "@/components/statistic/statistic-skeleton";
import { StatisticSportsStrip } from "@/components/statistic/statistic-sports-strip";
import type { Locale } from "@/types/sportbook";
import type { StatisticFeed } from "@/types/statistic";

interface StatisticShellProps {
  locale: Locale;
  feed: StatisticFeed;
  children: ReactNode;
}

export function StatisticShell({
  locale,
  feed,
  children,
}: StatisticShellProps) {
  return (
    <SbTooltipProvider>
      <div className="relative min-h-screen bg-transparent lg:h-dvh lg:min-h-0 lg:overflow-hidden">
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-10 transform-gpu bg-statistic-page"
        />
        <div className="mx-auto flex w-full flex-col gap-2 p-2 lg:block lg:p-0">
          <Suspense fallback={<StatisticSidebarSkeleton locale={locale} />}>
            <StatisticSidebar
              locale={locale}
              topCompetitions={feed.topCompetitions}
              rankings={feed.rankings}
              countries={feed.countries}
            />
          </Suspense>

          <main className="min-w-0 flex-1 lg:fixed lg:inset-y-0 lg:left-[var(--layout-page-gutter-desktop)] lg:right-0 lg:overflow-y-auto">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:sticky lg:top-0 lg:z-30 lg:block lg:h-2 lg:w-full lg:bg-statistic-page"
            />
            <div className="lg:ml-[calc(var(--layout-statistic-sidebar-width)+var(--layout-statistic-column-gap))] lg:flex lg:h-[calc(100dvh-var(--space-2))] lg:flex-col lg:pb-2 lg:pr-2">
              <Suspense fallback={<StatisticSportsStripSkeleton locale={locale} />}>
                <StatisticSportsStrip locale={locale} sports={feed.sports} />
              </Suspense>
              {children}
            </div>
          </main>
        </div>
      </div>
    </SbTooltipProvider>
  );
}
