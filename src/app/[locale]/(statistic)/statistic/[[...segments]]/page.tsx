import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatisticMatchesView } from "@/components/statistic/statistic-matches-view";
import { StatisticRatingView } from "@/components/statistic/statistic-rating-view";
import { StatisticContentSkeleton } from "@/components/statistic/statistic-skeleton";
import { StatisticTournamentView } from "@/components/statistic/statistic-tournament-view";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { t } from "@/lib/i18n";
import { isSupportedLocale } from "@/lib/locale";
import {
  buildStatisticPath,
  DEFAULT_STATISTIC_DATE,
  parseStatisticRoute,
} from "@/lib/statistic-route";
import { getStatisticPageData } from "@/services/statistic.service";
import type { Locale } from "@/types/sportbook";
import type { StatisticRouteState } from "@/types/statistic";

interface StatisticPageProps {
  params: Promise<{ locale: string; segments?: string[] }>;
}

async function StatisticPageContent({
  locale,
  route,
}: {
  locale: Locale;
  route: StatisticRouteState;
}) {
  const { feed } = await getStatisticPageData(locale, route);

  if (route.mode === "tournament") {
    return (
      <StatisticTournamentView
        locale={locale}
        tournament={feed.tournaments[route.tournamentId] ?? null}
      />
    );
  }

  if (route.mode === "rating") {
    return (
      <StatisticRatingView
        locale={locale}
        rating={feed.ratings[route.ratingId] ?? null}
      />
    );
  }

  if (route.mode === "team") {
    const teamLabel = route.teamId.replace(/-/g, " ");
    return (
      <section className="border border-border-list bg-surface-main">
        <header className="flex min-h-9 items-center justify-between gap-2 bg-statistic-header-bg bg-[linear-gradient(to_right,var(--color-statistic-header-accent)_3px,var(--color-statistic-header-bg)_3px)] bg-origin-padding px-4 py-1.5 text-sm font-bold uppercase tracking-wide text-text-on-nav">
          <span className="truncate">{teamLabel}</span>
          <Link
            href={buildStatisticPath(locale)}
            className="shrink-0 text-sm font-normal normal-case text-text-on-nav hover:underline"
          >
            {t(locale, "statistic.normal.backToOverview")}
          </Link>
        </header>
        <div className="px-4 py-8 text-center text-sm text-text-muted">
          {t(locale, "statistic.normal.noStats")}
        </div>
      </section>
    );
  }

  if (route.mode === "game") {
    const matchedGroup = feed.tournamentGroups.find(
      (g) =>
        g.sportSlug === route.sportSlug &&
        g.matches.some((m) => m.id === route.gameId),
    );
    const matchedGame = matchedGroup?.matches.find(
      (m) => m.id === route.gameId,
    );

    return (
      <section className="border border-border-list bg-surface-main">
        <header className="flex min-h-9 items-center justify-between gap-2 bg-statistic-header-bg bg-[linear-gradient(to_right,var(--color-statistic-header-accent)_3px,var(--color-statistic-header-bg)_3px)] bg-origin-padding px-4 py-1.5 text-sm font-normal text-text-on-nav">
          <span className="truncate">
            {matchedGroup ? matchedGroup.name : route.sportSlug}
          </span>
          <Link
            href={buildStatisticPath(locale)}
            className="shrink-0 text-sm text-text-on-nav hover:underline"
          >
            {t(locale, "statistic.normal.backToOverview")}
          </Link>
        </header>
        {matchedGame ? (
          <div className="flex flex-col items-center gap-3 px-4 py-8 text-center text-text-primary">
            <div className="text-sm text-text-muted tabular-nums">
              {matchedGame.dateTime}
            </div>
            <div className="flex items-center justify-center gap-4 text-base font-medium">
              <span>{matchedGame.home}</span>
              <span className="bg-statistic-score-bg px-4 py-1 text-sm font-normal tabular-nums text-text-on-nav">
                {matchedGame.score}
              </span>
              <span>{matchedGame.away}</span>
            </div>
            <div className="text-sm text-text-muted">
              {matchedGame.status === "finished"
                ? t(locale, "statistic.normal.matchFinished")
                : t(locale, "statistic.normal.matchUpcoming")}
            </div>
          </div>
        ) : (
          <div className="px-4 py-8 text-center text-sm text-text-muted">
            {t(locale, "statistic.normal.noStats")}
          </div>
        )}
      </section>
    );
  }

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
    return group.date === route.date;
  });

  return (
    <StatisticMatchesView
      locale={locale}
      route={route}
      activeDate={activeDate}
      groups={filteredGroups}
    />
  );
}

export default async function StatisticPage({ params }: StatisticPageProps) {
  const { locale, segments } = await params;

  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const route = parseStatisticRoute(segments);
  if (!route) {
    notFound();
  }

  return (
    <SectionErrorBoundary locale={locale}>
      <Suspense fallback={<StatisticContentSkeleton locale={locale} />}>
        <StatisticPageContent locale={locale} route={route} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
