import { Suspense, type ReactNode } from "react";
import { SbTooltipProvider } from "@/components/ui/sb-tooltip";
import {
  StatisticMainRegion,
  StatisticMobileBackdrop,
  StatisticMobileProvider,
} from "@/components/statistic/statistic-mobile-frame";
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
      <StatisticMobileProvider>
        <div className="relative h-dvh min-h-0 overflow-hidden bg-transparent">
          <div
            aria-hidden="true"
            className="fixed inset-0 -z-10 transform-gpu bg-statistic-page"
          />
          <div className="mx-auto flex h-full min-h-0 w-full flex-col gap-2 p-2 pt-[calc(var(--space-2)+env(safe-area-inset-top))] pr-[calc(var(--space-2)+env(safe-area-inset-right))] pb-[calc(var(--space-2)+env(safe-area-inset-bottom))] pl-[calc(var(--space-2)+env(safe-area-inset-left))] lg:block lg:p-0">
            <Suspense fallback={<StatisticSidebarSkeleton locale={locale} />}>
              <StatisticSidebar
                locale={locale}
                topCompetitions={feed.topCompetitions}
                rankings={feed.rankings}
                countries={feed.countries}
              />
            </Suspense>

            <StatisticMobileBackdrop />

            <StatisticMainRegion>
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:sticky lg:top-0 lg:z-30 lg:block lg:h-2 lg:w-full lg:bg-statistic-page"
              />
              <div className="flex min-h-0 flex-1 flex-col lg:ml-[calc(var(--layout-statistic-sidebar-width)+var(--layout-statistic-column-gap))] lg:flex lg:h-[calc(100dvh-var(--space-2))] lg:flex-col lg:pb-2 lg:pr-2">
                <Suspense fallback={<StatisticSportsStripSkeleton locale={locale} />}>
                  <StatisticSportsStrip locale={locale} sports={feed.sports} />
                </Suspense>
                {children}
              </div>
            </StatisticMainRegion>
          </div>
        </div>
      </StatisticMobileProvider>
    </SbTooltipProvider>
  );
}
