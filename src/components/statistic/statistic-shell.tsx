import { StatisticMatchesView } from "@/components/statistic/statistic-matches-view";
import { StatisticRatingView } from "@/components/statistic/statistic-rating-view";
import { StatisticSidebar } from "@/components/statistic/statistic-sidebar";
import { StatisticSportsStrip } from "@/components/statistic/statistic-sports-strip";
import { StatisticTournamentView } from "@/components/statistic/statistic-tournament-view";
import { DEFAULT_STATISTIC_DATE } from "@/lib/statistic-route";
import type { StatisticPageData } from "@/types/statistic";

interface StatisticShellProps {
  data: StatisticPageData;
}

export function StatisticShell({ data }: StatisticShellProps) {
  const { locale, route, feed } = data;

  const activeDate =
    route.mode === "overview" ||
    route.mode === "date" ||
    route.mode === "sport-date"
      ? route.date
      : DEFAULT_STATISTIC_DATE;

  const filteredGroups = feed.tournamentGroups.filter((group) => {
    if (route.mode === "sport-date") {
      return (
        group.sportSlug === route.sportSlug && group.date === route.date
      );
    }
    if (route.mode === "overview" || route.mode === "date") {
      return group.date === route.date;
    }
    return false;
  });

  return (
    <div className="relative min-h-screen bg-transparent lg:h-dvh lg:min-h-0 lg:overflow-y-auto lg:[scrollbar-gutter:stable]">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 transform-gpu bg-page"
      />
      <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-2 p-2 lg:flex-row lg:items-start">
        <StatisticSidebar
          locale={locale}
          route={route}
          topCompetitions={feed.topCompetitions}
          rankings={feed.rankings}
          countries={feed.countries}
        />

        <main className="min-w-0 flex-1">
          <StatisticSportsStrip
            locale={locale}
            route={route}
            sports={feed.sports}
          />

          {route.mode === "tournament" ? (
            <StatisticTournamentView
              locale={locale}
              tournament={feed.tournaments[route.tournamentId] ?? null}
            />
          ) : route.mode === "rating" ? (
            <StatisticRatingView
              locale={locale}
              rating={feed.ratings[route.ratingId] ?? null}
            />
          ) : (
            <StatisticMatchesView
              locale={locale}
              route={route}
              activeDate={activeDate}
              groups={filteredGroups}
            />
          )}
        </main>
      </div>
    </div>
  );
}
