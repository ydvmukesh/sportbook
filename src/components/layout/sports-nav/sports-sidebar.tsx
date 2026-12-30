"use client";

import { NavSidebarCollapsedRail } from "@/components/layout/shell/nav-sidebar-collapsed-rail";
import { SportsNavDeck } from "@/components/layout/sports-nav/sports-nav-deck";
import { LiveMenuHeader } from "@/components/layout/sports-nav/live-menu-header";
import { NavSidebarShell } from "@/components/layout/shell/nav-sidebar-shell";
import {
  SportsNavCollapsedSkeleton,
  SportsNavExpandedSkeleton,
  SportsNavStatusCard,
} from "@/components/layout/sports-nav/sports-nav-skeleton";
import { SportsMenuHeader } from "@/components/layout/sports-nav/sports-menu-header";
import { SportsMenuTabs } from "@/components/layout/sports-nav/sports-menu-tabs";
import { SportsMenuBottomActions } from "@/components/layout/sports-nav/sports-menu-bottom-actions";
import { SportsTree } from "@/components/layout/sports-nav/sports-tree";
import { useNavSidebar } from "@/components/layout/shell/nav-sidebar-provider";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { t } from "@/lib/i18n";
import type { ResourceState } from "@/lib/ui-state";
import type {
  FavoriteMatchesFeed,
  Locale,
  RecommendedFeed,
  SidebarLoadState,
  SportsMenuFeed,
  SportsMenuLiveMeta,
  TopCompetitionsFeed,
  TopGamesFeed,
} from "@/types/sportbook";

type SportsSidebarProps = {
  locale: Locale;
  menu: SportsMenuFeed;
  liveMeta: SportsMenuLiveMeta;
  favoriteMatchesResource: ResourceState<FavoriteMatchesFeed>;
  recommendedResource: ResourceState<RecommendedFeed>;
  topCompetitions: TopCompetitionsFeed;
  topGames: TopGamesFeed;
  state?: SidebarLoadState;
  errorMessage?: string;
  onRetry?: () => void;
};

export function SportsSidebar({
  locale,
  menu,
  liveMeta,
  favoriteMatchesResource,
  recommendedResource,
  topCompetitions,
  topGames,
  state = "loaded",
  errorMessage,
  onRetry,
}: SportsSidebarProps) {
  const { collapsed } = useNavSidebar();
  const { menuMode } = useSportsNav();

  const isMenuEmpty =
    menu.top.length === 0 &&
    menu.categoriesAz.length === 0 &&
    menu.play1x.length === 0 &&
    menu.additionalSections.length === 0;
  const effectiveState: SidebarLoadState =
    state === "loaded" && isMenuEmpty ? "empty" : state;

  const collapsedRail =
    effectiveState === "loading" ? (
      <SportsNavCollapsedSkeleton locale={locale} />
    ) : effectiveState === "empty" || effectiveState === "error" ? (
      <div
        data-ui="left-sidebar-collapsed-status"
        data-state={effectiveState}
        role={effectiveState === "error" ? "alert" : "status"}
        aria-label={
          effectiveState === "error"
            ? t(locale, "common.error.loadFailed")
            : t(locale, "common.normal.noData")
        }
        className="flex min-h-8 w-full items-center justify-center rounded-lg bg-sidebar-surface text-xs font-medium text-text-muted"
      >
        {effectiveState === "error" ? "!" : "—"}
      </div>
    ) : (
      <NavSidebarCollapsedRail
        locale={locale}
        menu={menu}
        liveMeta={liveMeta}
      />
    );

  const deck =
    effectiveState === "loaded" ? (
      <SportsNavDeck
        locale={locale}
        favoriteMatchesResource={favoriteMatchesResource}
        recommendedResource={recommendedResource}
        topCompetitions={topCompetitions}
        topGames={topGames}
      />
    ) : null;

  const body =
    effectiveState === "loading" ? (
      <SportsNavExpandedSkeleton locale={locale} />
    ) : effectiveState === "empty" || effectiveState === "error" ? (
      <SportsNavStatusCard
        locale={locale}
        variant={effectiveState}
        message={errorMessage}
        onRetry={onRetry}
      />
    ) : (
      <>
        <SportsMenuTabs locale={locale} />
        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-b-xl rounded-t-none bg-sidebar-surface shadow-[var(--shadow-surface-hairline)]"
          data-region="left-sidebar-sports-panel"
        >
          {menuMode === "live" ? (
            <LiveMenuHeader locale={locale} liveMeta={liveMeta} />
          ) : (
            <SportsMenuHeader
              locale={locale}
              sportsEventsCount={liveMeta.sportsEventsCount}
            />
          )}
          <SportsTree locale={locale} menu={menu} />
          <SportsMenuBottomActions locale={locale} />
        </div>
      </>
    );

  return (
    <NavSidebarShell
      locale={locale}
      collapsed={collapsed}
      collapsedRail={collapsedRail}
      deck={deck}
    >
      {body}
    </NavSidebarShell>
  );
}
