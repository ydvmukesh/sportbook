"use client";

import { LeftSidebarCollapsedRail } from "@/components/layout/left-sidebar-collapsed-rail";
import { LeftSidebarDeck } from "@/components/layout/left-sidebar-deck";
import { LeftSidebarLiveMenuHeader } from "@/components/layout/left-sidebar-live-menu-header";
import { LeftSidebarShell } from "@/components/layout/left-sidebar-shell";
import { LeftSidebarSportsMenuHeader } from "@/components/layout/left-sidebar-sports-menu-header";
import { LeftSidebarSportsMenuTabs } from "@/components/layout/left-sidebar-sports-menu-tabs";
import { SportsMenuBottomActions } from "@/components/layout/sports-menu-bottom-actions";
import { LeftSidebarSportsTree } from "@/components/layout/left-sidebar-sports-tree";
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
      collapsedRail={<LeftSidebarCollapsedRail locale={locale} menu={menu} />}
      deck={
        <LeftSidebarDeck
          locale={locale}
          favoriteMatches={favoriteMatches}
          recommended={recommended}
          topCompetitions={topCompetitions}
          topGames={topGames}
        />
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
          ) : (
            <LeftSidebarSportsMenuHeader locale={locale} />
          )}
          <LeftSidebarSportsTree locale={locale} menu={menu} />
          <SportsMenuBottomActions locale={locale} />
        </div>
      </>
    </LeftSidebarShell>
  );
}