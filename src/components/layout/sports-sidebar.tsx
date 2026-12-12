"use client";

import { FavoriteMatchesSection } from "@/components/layout/favorite-matches-section";
import { LeftSidebarLiveMenuHeader } from "@/components/layout/left-sidebar-live-menu-header";
import { LeftSidebarShell } from "@/components/layout/left-sidebar-shell";
import { LeftSidebarSportsMenuTabs } from "@/components/layout/left-sidebar-sports-menu-tabs";
import { SportsMenuBottomActions } from "@/components/layout/sports-menu-bottom-actions";
import { LeftSidebarSportsTree } from "@/components/layout/left-sidebar-sports-tree";
import { RecommendedSection } from "@/components/layout/recommended-section";
import { TopCompetitionsSection } from "@/components/layout/top-competitions-section";
import { TopGamesSection } from "@/components/layout/top-games-section";
import { useLeftSidebar } from "@/components/layout/left-sidebar-provider";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import type {
  FavoriteMatchesFeed,
  Locale,
  RecommendedFeed,
  SportsMenuFeed,
  TopCompetitionsFeed,
  TopGamesFeed,
} from "@/types/sportbook";

type SportsSidebarProps = {
  locale: Locale;
  menu: SportsMenuFeed;
  favoriteMatches: FavoriteMatchesFeed;
  recommended: RecommendedFeed;
  topCompetitions: TopCompetitionsFeed;
  topGames: TopGamesFeed;
};

export function SportsSidebar({
  locale,
  menu,
  favoriteMatches,
  recommended,
  topCompetitions,
  topGames,
}: SportsSidebarProps) {
  const { collapsed } = useLeftSidebar();
  const { menuMode } = useSportsNav();

  return (
    <LeftSidebarShell
      locale={locale}
      collapsed={collapsed}
      deck={
        <>
          <div
            className="flex flex-col divide-y divide-white/15 overflow-hidden rounded-lg bg-sidebar-deck-row shadow-[0_2px_6px_rgb(0_0_0_/_12%)]"
            data-region="left-sidebar-deck-stack"
          >
            <FavoriteMatchesSection locale={locale} feed={favoriteMatches} stacked />
            <RecommendedSection locale={locale} feed={recommended} stacked />
            <TopCompetitionsSection locale={locale} feed={topCompetitions} stacked />
            <TopGamesSection locale={locale} feed={topGames} stacked />
          </div>
        </>
      }
    >
      <>
        <LeftSidebarSportsMenuTabs locale={locale} />
        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-b-xl rounded-t-none bg-sidebar-surface shadow-[0_1px_0_rgb(0_0_0_/_6%)]"
          data-region="left-sidebar-sports-panel"
        >
          {menuMode === "live" ? (
            <LeftSidebarLiveMenuHeader locale={locale} />
          ) : null}
          <LeftSidebarSportsTree locale={locale} menu={menu} />
          <SportsMenuBottomActions locale={locale} />
        </div>
      </>
    </LeftSidebarShell>
  );
}