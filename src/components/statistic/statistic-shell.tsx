import { Suspense, type ReactNode } from "react";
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
    <div className="relative min-h-screen bg-transparent lg:h-dvh lg:min-h-0 lg:overflow-y-auto lg:[scrollbar-gutter:stable]">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 transform-gpu bg-page"
      />
      <div className="mx-auto flex w-full  flex-col gap-2 p-2 lg:flex-row lg:items-start">
        <Suspense fallback={<StatisticSidebarSkeleton locale={locale} />}>
          <StatisticSidebar
            locale={locale}
            topCompetitions={feed.topCompetitions}
            rankings={feed.rankings}
            countries={feed.countries}
          />
        </Suspense>

        <main className="min-w-0 flex-1">
          <Suspense fallback={<StatisticSportsStripSkeleton locale={locale} />}>
            <StatisticSportsStrip locale={locale} sports={feed.sports} />
          </Suspense>
          {children}
        </main>
      </div>
    </div>
  );
}
