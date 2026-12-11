"use client";

import { useMemo } from "react";
import { t } from "@/lib/i18n";
import { filterDashboardBySport } from "@/lib/filter-dashboard";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import type { DashboardFeed, Locale } from "@/types/sportbook";
import { MatchDashboardShell } from "./match-dashboard-shell";

type FilteredBettingDashboardProps = {
  locale: Locale;
  feed: DashboardFeed;
};

export function FilteredBettingDashboard({
  locale,
  feed,
}: FilteredBettingDashboardProps) {
  const { selectedSportId } = useSportsNav();
  const filtered = useMemo(
    () => filterDashboardBySport(feed, selectedSportId),
    [feed, selectedSportId],
  );

  if (filtered.championships.length === 0) {
    return (
      <section
        aria-live="polite"
        className="rounded bg-sb-surface-main p-6 text-center text-sm text-sb-text-muted shadow-sm"
      >
        {t(locale, "sports.noEvents")}
      </section>
    );
  }

  return <MatchDashboardShell locale={locale} feed={filtered} />;
}