import Link from "next/link";
import { IconArrowLeft } from "@tabler/icons-react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { buildStatisticPath } from "@/lib/statistic-route";
import type { Locale } from "@/types/sportbook";
import type { StatisticRatingDetail } from "@/types/statistic";

interface StatisticRatingViewProps {
  locale: Locale;
  rating: StatisticRatingDetail | null;
}

export function StatisticRatingView({
  locale,
  rating,
}: StatisticRatingViewProps) {
  if (!rating) {
    return (
      <div className="rounded-b-sm border border-t-0 border-border-list bg-surface-main p-6 text-center">
        <p className="mb-3 text-sm text-text-muted">
          {t(locale, "common.normal.noResults")}
        </p>
        <Link
          href={buildStatisticPath(locale)}
          className="inline-flex h-8 items-center gap-1.5 rounded-sm bg-nav-mid px-3 text-sm font-medium text-text-on-nav hover:bg-primary-emphasis"
        >
          <IconArrowLeft size={15} stroke={2} aria-hidden="true" />
          <span>{t(locale, "statistic.normal.backToOverview")}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-b-sm border border-t-0 border-border-list bg-surface-main p-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-list pb-3">
        <div>
          <h1 className="m-0 text-base font-bold text-text-primary">
            {rating.name}
          </h1>
          <p className="m-0 text-sm text-text-muted">
            {t(locale, "statistic.normal.updatedLabel")}: {rating.updatedAt}
          </p>
        </div>
        <Link
          href={buildStatisticPath(locale)}
          className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border-list bg-surface-main px-3 text-sm font-medium text-nav-mid transition-colors hover:bg-sidebar-row-active"
        >
          <IconArrowLeft size={15} stroke={2} aria-hidden="true" />
          <span>{t(locale, "statistic.normal.backToOverview")}</span>
        </Link>
      </div>

      {/* Ranking table */}
      <section className="overflow-hidden rounded-sm border border-border-list">
        <header className="bg-primary-hover px-3 py-2 text-sm font-semibold uppercase tracking-wide text-text-on-nav">
          {rating.name}
        </header>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-list bg-champ-head text-text-primary">
                <th className="w-16 px-3 py-2 font-semibold">
                  {t(locale, "statistic.normal.colRank")}
                </th>
                <th className="w-20 px-3 py-2 text-center font-semibold">
                  {t(locale, "statistic.normal.colPrevRank")}
                </th>
                <th className="px-3 py-2 font-semibold">
                  {t(locale, "statistic.normal.colTeam")}
                </th>
                <th className="w-24 px-3 py-2 text-right font-semibold">
                  {t(locale, "statistic.normal.colPoints")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-list">
              {rating.rows.map((row, idx) => (
                <tr
                  key={row.rank}
                  className={cn(
                    idx % 2 === 0
                      ? "bg-surface-main"
                      : "bg-sidebar-menu-section-band",
                  )}
                >
                  <td className="px-3 py-2 font-semibold tabular-nums text-text-primary">
                    {row.rank}
                  </td>
                  <td className="px-3 py-2 text-center tabular-nums text-text-muted">
                    {row.prevRank}
                  </td>
                  <td className="px-3 py-2 font-medium text-text-primary">
                    {row.team}
                  </td>
                  <td className="px-3 py-2 text-right font-bold tabular-nums text-nav-mid">
                    {row.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
