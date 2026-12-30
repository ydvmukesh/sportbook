import Link from "next/link";
import { IconArrowLeft } from "@tabler/icons-react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { buildStatisticPath } from "@/lib/statistic-route";
import type { Locale } from "@/types/sportbook";
import type { StatisticTournamentDetail } from "@/types/statistic";

interface StatisticTournamentViewProps {
  locale: Locale;
  tournament: StatisticTournamentDetail | null;
}

export function StatisticTournamentView({
  locale,
  tournament,
}: StatisticTournamentViewProps) {
  if (!tournament) {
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
            {tournament.name}
          </h1>
          <p className="m-0 text-sm text-text-muted">{tournament.season}</p>
        </div>
        <Link
          href={buildStatisticPath(locale)}
          className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border-list bg-surface-main px-3 text-sm font-medium text-nav-mid transition-colors hover:bg-sidebar-row-active"
        >
          <IconArrowLeft size={15} stroke={2} aria-hidden="true" />
          <span>{t(locale, "statistic.normal.backToOverview")}</span>
        </Link>
      </div>

      {/* Standings table */}
      <section className="overflow-hidden rounded-sm border border-border-list">
        <header className="bg-primary-hover px-3 py-2 text-sm font-semibold uppercase tracking-wide text-text-on-nav">
          {t(locale, "statistic.normal.standingsTitle")}
        </header>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-list bg-champ-head text-text-primary">
                <th className="w-10 px-3 py-2 font-semibold">
                  {t(locale, "statistic.normal.colPos")}
                </th>
                <th className="px-3 py-2 font-semibold">
                  {t(locale, "statistic.normal.colTeam")}
                </th>
                <th className="w-12 px-2 py-2 text-center font-semibold">
                  {t(locale, "statistic.normal.colPlayed")}
                </th>
                <th className="w-12 px-2 py-2 text-center font-semibold">
                  {t(locale, "statistic.normal.colWon")}
                </th>
                <th className="w-12 px-2 py-2 text-center font-semibold">
                  {t(locale, "statistic.normal.colDrawn")}
                </th>
                <th className="w-12 px-2 py-2 text-center font-semibold">
                  {t(locale, "statistic.normal.colLost")}
                </th>
                <th className="w-16 px-2 py-2 text-center font-semibold">
                  {t(locale, "statistic.normal.colGoals")}
                </th>
                <th className="w-14 px-3 py-2 text-right font-semibold">
                  {t(locale, "statistic.normal.colPoints")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-list">
              {tournament.standings.map((row, idx) => (
                <tr
                  key={row.pos}
                  className={cn(
                    idx % 2 === 0
                      ? "bg-surface-main"
                      : "bg-sidebar-menu-section-band",
                  )}
                >
                  <td className="px-3 py-2 font-semibold tabular-nums text-text-primary">
                    {row.pos}
                  </td>
                  <td className="px-3 py-2 font-medium text-text-primary">
                    {row.team}
                  </td>
                  <td className="px-2 py-2 text-center tabular-nums text-text-primary">
                    {row.played}
                  </td>
                  <td className="px-2 py-2 text-center tabular-nums text-text-primary">
                    {row.won}
                  </td>
                  <td className="px-2 py-2 text-center tabular-nums text-text-primary">
                    {row.drawn}
                  </td>
                  <td className="px-2 py-2 text-center tabular-nums text-text-primary">
                    {row.lost}
                  </td>
                  <td className="px-2 py-2 text-center tabular-nums text-text-primary">
                    {row.goals}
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

      {/* Matches */}
      <section className="overflow-hidden rounded-sm border border-border-list">
        <header className="bg-primary-hover px-3 py-2 text-sm font-semibold uppercase tracking-wide text-text-on-nav">
          {t(locale, "statistic.normal.fixturesTitle")}
        </header>
        <div className="divide-y divide-border-list">
          {tournament.matches.map((row, idx) => (
            <div
              key={row.id}
              className={cn(
                "flex flex-col gap-1 px-3 py-2 text-sm md:flex-row md:items-center md:gap-3",
                idx % 2 === 0
                  ? "bg-surface-main"
                  : "bg-sidebar-menu-section-band",
              )}
            >
              <div className="w-32 shrink-0 tabular-nums text-text-primary">
                {row.dateTime}
              </div>
              <div className="min-w-0 flex-1 text-text-primary">
                {row.status === "finished"
                  ? t(locale, "statistic.normal.matchFinished")
                  : t(locale, "statistic.normal.matchUpcoming")}
              </div>
              <div className="flex items-center gap-2 md:w-[28rem] md:shrink-0">
                <span className="min-w-0 flex-1 truncate text-right text-text-primary">
                  {row.home}
                </span>
                <span className="flex h-7 w-24 shrink-0 items-center justify-center rounded-sm bg-nav-mid px-2 font-semibold tabular-nums text-text-on-nav">
                  {row.score}
                </span>
                <span className="min-w-0 flex-1 truncate text-left text-text-primary">
                  {row.away}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
