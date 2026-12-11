import { SkipLink } from "@/components/a11y/skip-link";
import { SbTooltipProvider } from "@/components/a11y/sb-tooltip";
import { BetSlipProvider } from "@/components/bet-slip/bet-slip-provider";
import { FilteredBettingDashboard } from "@/components/dashboard/filtered-betting-dashboard";
import { ExpressDaySection } from "@/components/dashboard/express-day-section";
import { HomeHeroBlock } from "@/components/promo/home-hero-block";
import { TopEventsStrip } from "@/components/promo/top-events-strip";
import { SportsNavProvider } from "@/components/sports/sports-nav-provider";
import { t } from "@/lib/i18n";
import type { HomePageData } from "@/types/sportbook";
import { layoutColumnMain } from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { BettingLayoutGrid } from "./betting-layout-grid";
import { LeftSidebarGridSync } from "./left-sidebar-grid-sync";
import { LeftSidebarProvider } from "./left-sidebar-provider";
import { MobileBottomBar, MobileHeaderActions } from "./mobile-chrome";
import { MobileEdgeRail } from "./mobile-edge-rail";
import { MobileIconRail } from "./mobile-icon-rail";
import { RightRailGridSync } from "./right-rail-grid-sync";
import { RightRailProvider } from "./right-rail-provider";
import { RightRail } from "./right-rail";
import { SiteChrome } from "./site-chrome";
import { SportsSidebar } from "./sports-sidebar";

type SportbookShellProps = {
  data: HomePageData;
};

export function SportbookShell({ data }: SportbookShellProps) {
  const {
    locale,
    sportsMenu,
    favoriteMatches,
    recommended,
    topCompetitions,
    topGames,
    dashboard,
    topEvents,
    expressDay,
    homeHero,
    rightRailFavoriteBets,
    rightRailMobileAppPromo,
  } = data;

  return (
    <BetSlipProvider>
      <SportsNavProvider initialSportId="football">
        <LeftSidebarProvider>
          <RightRailProvider>
          <SbTooltipProvider>
            <div className="relative mx-auto flex min-h-full w-full max-w-[var(--sb-viewport-desktop-compare-width)] flex-col bg-sb-page pb-0 md:pb-14 lg:pb-0">
              <SkipLink locale={locale} />
              <SiteChrome>
                <header className="flex items-center justify-between gap-2 bg-sb-nav-deep px-4 py-2 text-sm text-sb-text-on-nav">
                  <div className="min-w-0">
                    <span className="font-semibold">{t(locale, "app.brand")}</span>
                  </div>
                  <MobileHeaderActions locale={locale} />
                </header>
              </SiteChrome>
              <BettingLayoutGrid>
                <LeftSidebarGridSync />
                <RightRailGridSync />
                <MobileIconRail locale={locale} items={sportsMenu} />
                <SportsSidebar
                  locale={locale}
                  items={sportsMenu}
                  favoriteMatches={favoriteMatches}
                  recommended={recommended}
                  topCompetitions={topCompetitions}
                  topGames={topGames}
                />
                <main
                  id="main-content"
                  data-layout-column="main"
                  tabIndex={-1}
                  className={cn(
                    layoutColumnMain,
                    "overflow-y-auto bg-sb-surface-panel p-2 md:p-3 lg:min-h-[calc(100vh-var(--sb-layout-site-header-height)-var(--sb-space-4))]",
                  )}
                >
                  <HomeHeroBlock locale={locale} feed={homeHero} />
                  <TopEventsStrip locale={locale} items={topEvents.items} />
                  <FilteredBettingDashboard locale={locale} feed={dashboard} />
                  <ExpressDaySection locale={locale} feed={expressDay} />
                </main>
                <MobileEdgeRail locale={locale} />
                <RightRail
                  locale={locale}
                  rightRailFavoriteBets={rightRailFavoriteBets}
                  rightRailMobileAppPromo={rightRailMobileAppPromo}
                />
              </BettingLayoutGrid>
              <MobileBottomBar locale={locale} />
            </div>
          </SbTooltipProvider>
          </RightRailProvider>
        </LeftSidebarProvider>
      </SportsNavProvider>
    </BetSlipProvider>
  );
}