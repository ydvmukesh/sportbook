import type { ReactNode } from "react";
import { SbTooltipProvider } from "@/components/ui/sb-tooltip";
import { BetSlipProvider } from "@/components/bet-slip/bet-slip-provider";
import { ResultsProvider } from "@/components/results/results-provider";
import { SportsNavProvider } from "@/components/sports/sports-nav-provider";
import type { BettingShellData, SidebarLoadState } from "@/types/sportbook";
import {
  layoutColumnMain,
  mainColumnTrackClassName,
} from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { BettingLayoutGrid } from "./betting-layout-grid";
import { LeftSidebarGridSync } from "./left-sidebar-grid-sync";
import { LeftSidebarProvider } from "./left-sidebar-provider";
import { MobileBottomBar } from "@/components/layout/mobile/mobile-bottom-bar";
import { MobileHeaderActions } from "@/components/layout/mobile/mobile-header-actions";
import { MobileEdgeRail } from "@/components/layout/mobile/mobile-edge-rail";
import { MobileIconRail } from "@/components/layout/mobile/mobile-icon-rail";
import { RightRailGridSync } from "./right-rail-grid-sync";
import { RightRailProvider } from "./right-rail-provider";
import { RightRail } from "@/components/layout/betting-panel/right-rail";
import { LeftSidebarSlot } from "@/components/layout/sports-nav/left-sidebar-slot";

type SportbookShellProps = {
  data: BettingShellData;
  /** Route `page.tsx` output for `#main-content` (home, live, future routes). */
  mainContent: ReactNode;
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
    favoriteMatchesResource,
    recommendedResource,
    topCompetitions,
    topGames,
    rightRailFavoriteBets,
    rightRailMobileAppPromo,
    registrationReference,
  } = data;

  return (
    <BetSlipProvider>
      <SportsNavProvider initialSportId="">
        <LeftSidebarProvider>
          <RightRailProvider>
            <ResultsProvider>
              <SbTooltipProvider>
                <div
                  data-layout="sportbook-shell"
                  className="relative flex min-h-full w-full flex-col bg-page pb-0 md:pb-14 lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:pb-0"
                >
                  <div className="mx-auto flex w-full flex-1 flex-col lg:min-h-0">
                    <div
                      data-region="tablet-header-actions"
                      className="hidden shrink-0 items-center justify-end gap-2 bg-page px-2 py-2 md:flex lg:hidden"
                    >
                      <MobileHeaderActions
                        locale={locale}
                        registrationReference={registrationReference}
                      />
                    </div>
                    <BettingLayoutGrid>
                      <LeftSidebarGridSync />
                      <RightRailGridSync />
                      <MobileIconRail locale={locale} items={sportsMenu.railShortcuts} />
                      <LeftSidebarSlot
                        locale={locale}
                        menu={sportsMenu}
                        liveMeta={sportsMenuLiveMeta}
                        favoriteMatchesResource={favoriteMatchesResource}
                        recommendedResource={recommendedResource}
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
                          {mainContent}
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
            </ResultsProvider>
          </RightRailProvider>
        </LeftSidebarProvider>
      </SportsNavProvider>
    </BetSlipProvider>
  );
}