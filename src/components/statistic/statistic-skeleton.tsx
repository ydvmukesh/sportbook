import type { Locale } from "@/lib/locale";
import { t } from "@/lib/i18n";

interface StatisticSkeletonProps {
  locale: Locale;
}

export function StatisticSportsStripSkeleton({ locale }: StatisticSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      className="overflow-hidden rounded-t-sm border border-b-0 border-border-list bg-surface-main"
    >
      <div className="h-9 bg-primary-hover px-3 py-2">
        <div className="h-4 w-20 animate-pulse rounded bg-surface-main/25" />
      </div>
      <div className="flex items-center gap-4 border-b border-border-list px-4 py-3">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="flex flex-col items-center gap-1.5 px-2">
            <div className="h-6 w-6 animate-pulse rounded-full bg-sidebar-row-active" />
            <div className="h-3 w-12 animate-pulse rounded bg-sidebar-row-active" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatisticSidebarSkeleton({ locale }: StatisticSkeletonProps) {
  return (
    <aside
      role="status"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      className="flex w-full shrink-0 flex-col gap-2 lg:w-sidebar"
    >
      {Array.from({ length: 3 }).map((_, cardIdx) => (
        <div
          key={cardIdx}
          className="overflow-hidden rounded-sm border border-border-list bg-surface-main"
        >
          <div className="h-9 bg-primary-hover px-3 py-2">
            <div className="h-4 w-32 animate-pulse rounded bg-surface-main/25" />
          </div>
          <div className="divide-y divide-border-list p-2">
            {Array.from({ length: 5 }).map((__, rowIdx) => (
              <div key={rowIdx} className="flex items-center gap-2 py-2">
                <div className="h-4 w-4 animate-pulse rounded-full bg-sidebar-row-active" />
                <div className="h-3.5 flex-1 animate-pulse rounded bg-sidebar-row-active" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}

/** Content-only skeleton for inner Suspense boundary on /statistic routes. */
export function StatisticContentSkeleton({ locale }: StatisticSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      className="flex flex-col gap-2"
    >
      {/* SPORTS horizontal strip card */}
      <div className="overflow-hidden rounded-sm border border-border-list bg-surface-main">
        <div className="h-9 bg-primary-hover px-3 py-2">
          <div className="h-4 w-20 animate-pulse rounded bg-surface-main/25" />
        </div>
        <div className="flex items-center gap-4 border-b border-border-list px-4 py-3">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5 px-2">
              <div className="h-6 w-6 animate-pulse rounded-full bg-sidebar-row-active" />
              <div className="h-3 w-12 animate-pulse rounded bg-sidebar-row-active" />
            </div>
          ))}
        </div>

        {/* Heading + Search + Date stepper + Pagination */}
        <div className="flex flex-col gap-3 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-list pb-2">
            <div className="h-4 w-48 animate-pulse rounded bg-sidebar-row-active" />
            <div className="h-8 w-56 animate-pulse rounded bg-sidebar-row-active" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="h-8 w-36 animate-pulse rounded bg-sidebar-row-active" />
            <div className="h-7 w-40 animate-pulse rounded bg-sidebar-row-active" />
          </div>

          {/* Tournament tables */}
          {Array.from({ length: 3 }).map((_, groupIdx) => (
            <div
              key={groupIdx}
              className="overflow-hidden rounded-sm border border-border-list"
            >
              <div className="flex items-center gap-2 bg-primary-hover px-3 py-2">
                <div className="h-4 w-4 animate-pulse rounded-full bg-surface-main/30" />
                <div className="h-4 w-48 animate-pulse rounded bg-surface-main/30" />
              </div>
              <div className="divide-y divide-border-list">
                {Array.from({ length: 4 }).map((__, rowIdx) => (
                  <div
                    key={rowIdx}
                    className="flex items-center justify-between gap-3 px-3 py-2"
                  >
                    <div className="h-3.5 w-28 animate-pulse rounded bg-sidebar-row-active" />
                    <div className="h-3.5 w-32 animate-pulse rounded bg-sidebar-row-active" />
                    <div className="h-5 w-16 animate-pulse rounded bg-sidebar-row-active" />
                    <div className="h-3.5 w-28 animate-pulse rounded bg-sidebar-row-active" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Full-page 2-column skeleton matching StatisticShell for route loading.tsx. */
export function StatisticPageSkeleton({ locale }: StatisticSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      className="min-h-screen bg-page p-2 lg:h-dvh lg:min-h-0 lg:overflow-y-auto lg:[scrollbar-gutter:stable]"
    >
      <div className="mx-auto flex w-full max-w-[120rem] flex-col gap-2 lg:flex-row lg:items-start">
        <StatisticSidebarSkeleton locale={locale} />

        {/* Main column */}
        <main className="min-w-0 flex-1">
          <StatisticContentSkeleton locale={locale} />
        </main>
      </div>
    </div>
  );
}
