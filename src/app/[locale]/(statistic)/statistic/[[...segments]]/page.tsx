import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StatisticMatchesView } from "@/components/statistic/statistic-matches-view";
import { StatisticRatingView } from "@/components/statistic/statistic-rating-view";
import { StatisticContentSkeleton } from "@/components/statistic/statistic-skeleton";
import { StatisticTournamentView } from "@/components/statistic/statistic-tournament-view";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { isSupportedLocale } from "@/lib/locale";
import {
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
