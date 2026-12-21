"use client";

import { useMemo } from "react";
import { t } from "@/lib/i18n";
import { filterDashboardBySport } from "@/lib/filter-dashboard";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import type { DashboardFeed, Locale, SportsMenuFeed } from "@/types/sportbook";
import { MatchDashboardShell } from "./match-dashboard-shell";

type FilteredBettingDashboardProps = {
  locale: Locale;
  feed: DashboardFeed;
  sportsMenu?: SportsMenuFeed;
};

export function FilteredBettingDashboard({
  locale,
  feed,
  sportsMenu,
}: FilteredBettingDashboardProps) {
  const { selectedSportId, liveCoverage } = useSportsNav();
  const filtered = useMemo(
    () => filterDashboardBySport(feed, selectedSportId, liveCoverage),
    [feed, selectedSportId, liveCoverage],
  );

  if (filtered.championships.length === 0) {
    return (
      <section
        aria-live="polite"
        className="rounded bg-surface-main p-6 text-center text-sm text-text-muted shadow-sm"
      >
        {t(locale, "sports.normal.noEvents")}
      </section>
    );
  }

  return (
    <MatchDashboardShell
      locale={locale}
      feed={filtered}
      sportsMenu={sportsMenu}
    />
  );
}