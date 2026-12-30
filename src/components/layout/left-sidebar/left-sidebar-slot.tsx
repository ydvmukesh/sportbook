"use client";

import { usePathname } from "next/navigation";
import { SportsSidebar } from "@/components/layout/left-sidebar/sports-sidebar";
import { ResultsSidebar } from "@/components/results/results-sidebar";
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

type LeftSidebarSlotProps = {
  locale: Locale;
  menu: SportsMenuFeed;
  liveMeta: SportsMenuLiveMeta;
  favoriteMatchesResource: ResourceState<FavoriteMatchesFeed>;
  recommendedResource: ResourceState<RecommendedFeed>;
  topCompetitions: TopCompetitionsFeed;
  topGames: TopGamesFeed;
  state?: SidebarLoadState;
};

/** Switches between the dedicated `ResultsSidebar` on `/[locale]/results` and `SportsSidebar` everywhere else. */
export function LeftSidebarSlot(props: LeftSidebarSlotProps) {
  const pathname = usePathname() ?? "";
  const isResultsRoute = /^\/[a-z]{2}\/results(?:\/|$)/.test(pathname);

  if (isResultsRoute) {
    return (
      <ResultsSidebar
        locale={props.locale}
        menu={props.menu}
        liveMeta={props.liveMeta}
      />
    );
  }

  return <SportsSidebar {...props} />;
}
