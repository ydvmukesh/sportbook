"use client";

import { useCallback, useMemo } from "react";
import { filterDashboardBySport } from "@/lib/filter-dashboard";
import { UPCOMING_EVENTS_FEED } from "@/lib/upcoming-dashboard";
import {
  FIRST_PERIOD_EVENTS_FEED,
  SECOND_PERIOD_EVENTS_FEED,
} from "@/lib/period-dashboard";
import { MatchFeedSkeleton } from "@/components/dashboard/home-skeletons";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import type { DashboardFeed, Locale, SportsMenuFeed } from "@/types/sportbook";
import { MatchDashboardShell } from "./match-dashboard-shell";

type FilteredBettingDashboardProps = {
  locale: Locale;
  feed: DashboardFeed;
  sportsMenu?: SportsMenuFeed;
  championshipKeys?: string[];
  /** Initial / tab-switch loading state only; never set for live WebSocket odds ticks. */
  isLoading?: boolean;
};

export function FilteredBettingDashboard({
  locale,
  feed,
  sportsMenu,
  championshipKeys,
  isLoading = false,
}: FilteredBettingDashboardProps) {
  const {
    selectedSportId,
    setSelectedSportId,
    liveCoverage,
    setLiveCoverage,
    dashboardTab,
    setDashboardTab,
  } = useSportsNav();
  const handleResetFilters = useCallback(() => {
    setLiveCoverage("all");
    setDashboardTab("matches");
    setSelectedSportId("all");
  }, [setLiveCoverage, setDashboardTab, setSelectedSportId]);
  const baseFeed =
    dashboardTab === "upcoming"
      ? UPCOMING_EVENTS_FEED
      : dashboardTab === "p1"
        ? FIRST_PERIOD_EVENTS_FEED
        : dashboardTab === "p2"
          ? SECOND_PERIOD_EVENTS_FEED
          : feed;
  const filtered = useMemo(() => {
    const bySport = filterDashboardBySport(
      baseFeed,
      selectedSportId,
      dashboardTab === "upcoming" ? "all" : liveCoverage,
    );
    if (!championshipKeys || championshipKeys.length === 0) return bySport;
    return {
      ...bySport,
      championships: bySport.championships.filter(
        (champ) =>
          championshipKeys.includes(champ.id) ||
          (champ.slug != null && championshipKeys.includes(champ.slug)),
      ),
    };
  }, [baseFeed, dashboardTab, selectedSportId, liveCoverage, championshipKeys]);

  if (isLoading) {
    return <MatchFeedSkeleton locale={locale} />;
  }

  return (
    <MatchDashboardShell
      locale={locale}
      feed={filtered}
      sportsMenu={sportsMenu}
      liveStreamOnly={liveCoverage === "stream"}
      onResetFilters={handleResetFilters}
    />
  );
}