"use client";

import { BetSlipPanel } from "@/components/bet-slip/bet-slip-panel";
import { RegistrationWidget } from "@/components/registration/registration-widget";
import { RightRailCollapsedEdge } from "@/components/layout/right-rail-collapsed-edge";
import { RightRailCollapseButton } from "@/components/layout/right-rail-collapse-button";
import { RightRailMobileAppWidget } from "@/components/layout/right-rail-mobile-app-widget";
import { useRightRail } from "@/components/layout/right-rail-provider";
import { layoutColumnRight } from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type {
  Locale,
  RightRailFavoriteBetsFeed,
  RightRailMobileAppPromoFeed,
} from "@/types/sportbook";

type RightRailProps = {
  locale: Locale;
  rightRailFavoriteBets: RightRailFavoriteBetsFeed;
  rightRailMobileAppPromo: RightRailMobileAppPromoFeed;
};

/**
 * P4.1 column shell + P4.2 collapse (click-to-expand; vertical edge when collapsed).
 */
export function RightRail({
  locale,
  rightRailFavoriteBets,
  rightRailMobileAppPromo,
}: RightRailProps) {
  const { collapsed } = useRightRail();

  return (
    <aside
      data-ui="right-rail"
      data-layout-column="right"
      data-collapsed={collapsed ? "true" : "false"}
      aria-label={t(locale, "nav.normal.rightPanel")}
      className={cn(
        layoutColumnRight,
        "min-h-0 shrink-0 self-stretch",
        "w-full max-w-right-rail text-text-on-nav",
        "data-[collapsed=true]:w-collapsed-rail data-[collapsed=true]:max-w-collapsed-rail",
        "lg:data-[collapsed=true]:relative lg:data-[collapsed=true]:overflow-visible",
      )}
    >
      <div
        data-region="right-rail-inner"
        className="flex min-h-0 flex-1 flex-col"
      >
        <div
          data-region="right-rail-panel"
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            collapsed ? "gap-1.5" : "gap-2",
          )}
        >
          <div
            data-region="right-rail-toolbar"
            className="flex min-h-9 w-full shrink-0 items-center"
          >
            <RightRailCollapseButton locale={locale} collapsed={collapsed} />
          </div>
          {collapsed ? (
            <RightRailCollapsedEdge
              locale={locale}
              favoriteBetsFeed={rightRailFavoriteBets}
              mobileAppPromo={rightRailMobileAppPromo}
            />
          ) : null}
          <div
            data-region="right-rail-flyout"
            className={cn(
              "flex min-h-0 flex-1 flex-col",
              collapsed && "hidden",
            )}
          >
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-2">
                <RegistrationWidget locale={locale} />
                <div
                  data-region="right-rail-bet-slip-band"
                  className="flex flex-col gap-1"
                >
                  <BetSlipPanel
                    locale={locale}
                    favoriteBetsFeed={rightRailFavoriteBets}
                  />
                </div>
              </div>
              <div className="shrink-0">
                <RightRailMobileAppWidget
                  locale={locale}
                  feed={rightRailMobileAppPromo}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
