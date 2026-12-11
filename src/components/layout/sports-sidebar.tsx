"use client";

import { FavoriteMatchesSection } from "@/components/layout/favorite-matches-section";
import { LeftSidebarLiveMenuHeader } from "@/components/layout/left-sidebar-live-menu-header";
import { LeftSidebarShell } from "@/components/layout/left-sidebar-shell";
import { LeftSidebarSportsMenuTabs } from "@/components/layout/left-sidebar-sports-menu-tabs";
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
  SportMenuNode,
  TopCompetitionsFeed,
  TopGamesFeed,
} from "@/types/sportbook";

type SportsSidebarProps = {
  locale: Locale;
  items: SportMenuNode[];
  favoriteMatches: FavoriteMatchesFeed;
  recommended: RecommendedFeed;
  topCompetitions: TopCompetitionsFeed;
  topGames: TopGamesFeed;
};

export function SportsSidebar({
  locale,
  items,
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
          <FavoriteMatchesSection locale={locale} feed={favoriteMatches} />
          <RecommendedSection locale={locale} feed={recommended} />
          <TopCompetitionsSection locale={locale} feed={topCompetitions} />
          <TopGamesSection locale={locale} feed={topGames} />
        </>
      }
    >
      <>
        <LeftSidebarSportsMenuTabs locale={locale} />
        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-b-sb-xl rounded-t-none bg-sb-sidebar-surface shadow-[0_1px_0_rgb(0_0_0_/_6%)]"
          data-sb-region="left-sidebar-sports-panel"
        >
          {menuMode === "live" ? (
            <LeftSidebarLiveMenuHeader locale={locale} />
          ) : null}
          <LeftSidebarSportsTree locale={locale} items={items} />
        </div>
      </>
    </LeftSidebarShell>
  );
}