import type { ReactNode } from "react";
import { SkipLink } from "@/components/a11y/skip-link";
import { SbTooltipProvider } from "@/components/a11y/sb-tooltip";
import { BetSlipProvider } from "@/components/bet-slip/bet-slip-provider";
import { FilteredBettingDashboard } from "@/components/dashboard/filtered-betting-dashboard";
import { ExpressDaySection } from "@/components/dashboard/express-day-section";
import { HomeHeroBlock } from "@/components/promo/home-hero-block";
import { SportsNavProvider } from "@/components/sports/sports-nav-provider";
import type { HomePageData, SidebarLoadState } from "@/types/sportbook";
import {
  layoutColumnMain,
  mainColumnTrackClassName,
} from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { BettingLayoutGrid } from "./betting-layout-grid";
import { LeftSidebarGridSync } from "./left-sidebar-grid-sync";
import { LeftSidebarProvider } from "./left-sidebar-provider";
import { MobileBottomBar } from "./mobile-chrome";
import { MobileEdgeRail } from "./mobile-edge-rail";
import { MobileIconRail } from "./mobile-icon-rail";
import { RightRailGridSync } from "./right-rail-grid-sync";
import { RightRailProvider } from "./right-rail-provider";
import { RightRail } from "./right-rail";
import { SportsSidebar } from "./sports-sidebar";

type SportbookShellProps = {
  data: HomePageData;
  /** Optional replacement for `#main-content` on sub-routes (keeps header & sidebars identical). */
  mainContent?: ReactNode;
  /** Loading / empty / error state for left & right sidebars. */
  sidebarState?: SidebarLoadState;
};

export function SportbookShell({
  data,
  mainContent,
  sidebarState = "loaded",
}: SportbookShellProps) {
  const {
    locale,
    sportsMenu,
    sportsMenuLiveMeta,
    favoriteMatches,
    recommended,
    topCompetitions,
    topGames,
    dashboard,
    expressDay,
    homeHero,
    rightRailFavoriteBets,
    rightRailMobileAppPromo,
    registrationReference,
  } = data;

  return (
    <BetSlipProvider>
      <SportsNavProvider initialSportId="">
        <LeftSidebarProvider>
          <RightRailProvider>
            <SbTooltipProvider>
              <div
                data-layout="sportbook-shell"
                className="relative flex min-h-full w-full flex-col bg-page pb-0 md:pb-14 lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:pb-0"
              >
                <div className="mx-auto flex w-full flex-1 flex-col lg:min-h-0">
                  <SkipLink locale={locale} />
                  <BettingLayoutGrid>
                    <LeftSidebarGridSync />
                    <RightRailGridSync />
                    <MobileIconRail locale={locale} items={sportsMenu.railShortcuts} />
                    <SportsSidebar
                      locale={locale}
                      menu={sportsMenu}
                      liveMeta={sportsMenuLiveMeta}
                      favoriteMatches={favoriteMatches}
                      recommended={recommended}
                      topCompetitions={topCompetitions}
                      topGames={topGames}
                      state={sidebarState}
                    />
                    <main
                      id="main-content"
                      data-layout-column="main"
                      tabIndex={-1}
                      className={cn(
                        layoutColumnMain,
                        "overflow-x-clip",
                      )}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none hidden lg:sticky lg:top-0 lg:z-30 lg:block lg:h-2 lg:w-full lg:bg-page"
                      />
                      <div
                        data-region="main-column-track"
                        className={mainColumnTrackClassName}
                      >
                        {mainContent ?? (
                          <>
                            <HomeHeroBlock locale={locale} feed={homeHero} />
                            <FilteredBettingDashboard
                              locale={locale}
                              feed={dashboard}
                              sportsMenu={sportsMenu}
                            />
                            <ExpressDaySection locale={locale} feed={expressDay} />
                          </>
                        )}
                      </div>
                    </main>
                    <MobileEdgeRail
                      locale={locale}
                      registrationReference={registrationReference}
                    />
                    <RightRail
                      locale={locale}
                      rightRailFavoriteBets={rightRailFavoriteBets}
                      rightRailMobileAppPromo={rightRailMobileAppPromo}
                      registrationReference={registrationReference}
                      state={sidebarState}
                    />
                  </BettingLayoutGrid>
                </div>
                <MobileBottomBar locale={locale} />
              </div>
            </SbTooltipProvider>
          </RightRailProvider>
        </LeftSidebarProvider>
      </SportsNavProvider>
    </BetSlipProvider>
  );
}