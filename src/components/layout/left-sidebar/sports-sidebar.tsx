"use client";

import { LeftSidebarCollapsedRail } from "@/components/layout/shell/left-sidebar-collapsed-rail";
import { LeftSidebarDeck } from "@/components/layout/left-sidebar/left-sidebar-deck";
import { LeftSidebarLiveMenuHeader } from "@/components/layout/left-sidebar/left-sidebar-live-menu-header";
import { LeftSidebarShell } from "@/components/layout/shell/left-sidebar-shell";
import {
  LeftSidebarCollapsedSkeleton,
  LeftSidebarExpandedSkeleton,
  LeftSidebarStatusCard,
} from "@/components/layout/left-sidebar/left-sidebar-skeleton";
import { LeftSidebarSportsMenuHeader } from "@/components/layout/left-sidebar/left-sidebar-sports-menu-header";
import { LeftSidebarSportsMenuTabs } from "@/components/layout/left-sidebar/left-sidebar-sports-menu-tabs";
import { SportsMenuBottomActions } from "@/components/layout/left-sidebar/sports-menu-bottom-actions";
import { LeftSidebarSportsTree } from "@/components/layout/left-sidebar/left-sidebar-sports-tree";
import { useLeftSidebar } from "@/components/layout/shell/left-sidebar-provider";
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
  const { collapsed } = useLeftSidebar();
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
      <LeftSidebarCollapsedSkeleton locale={locale} />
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
      <LeftSidebarCollapsedRail
        locale={locale}
        menu={menu}
        liveMeta={liveMeta}
      />
    );

  const deck =
    effectiveState === "loaded" ? (
      <LeftSidebarDeck
        locale={locale}
        favoriteMatchesResource={favoriteMatchesResource}
        recommendedResource={recommendedResource}
        topCompetitions={topCompetitions}
        topGames={topGames}
      />
    ) : null;

  const body =
    effectiveState === "loading" ? (
      <LeftSidebarExpandedSkeleton locale={locale} />
    ) : effectiveState === "empty" || effectiveState === "error" ? (
      <LeftSidebarStatusCard
        locale={locale}
        variant={effectiveState}
        message={errorMessage}
        onRetry={onRetry}
      />
    ) : (
      <>
        <LeftSidebarSportsMenuTabs locale={locale} />
        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-b-xl rounded-t-none bg-sidebar-surface shadow-[var(--shadow-surface-hairline)]"
          data-region="left-sidebar-sports-panel"
        >
          {menuMode === "live" ? (
            <LeftSidebarLiveMenuHeader locale={locale} liveMeta={liveMeta} />
          ) : (
            <LeftSidebarSportsMenuHeader
              locale={locale}
              sportsEventsCount={liveMeta.sportsEventsCount}
            />
          )}
          <LeftSidebarSportsTree locale={locale} menu={menu} />
          <SportsMenuBottomActions locale={locale} />
        </div>
      </>
    );

  return (
    <LeftSidebarShell
      locale={locale}
      collapsed={collapsed}
      collapsedRail={collapsedRail}
      deck={deck}
    >
      {body}
    </LeftSidebarShell>
  );
}
