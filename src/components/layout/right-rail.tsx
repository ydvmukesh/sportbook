"use client";

import { BetSlipPanel } from "@/components/bet-slip/bet-slip-panel";
import { RegistrationWidget } from "@/components/registration/registration-widget";
import { RightRailCollapsedEdge } from "@/components/layout/right-rail-collapsed-edge";
import { RightRailCollapseButton } from "@/components/layout/right-rail-collapse-button";
import { RightRailFavoriteBetWidget } from "@/components/layout/right-rail-favorite-bet-widget";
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
      data-sb="right-rail"
      data-layout-column="right"
      data-sb-collapsed={collapsed ? "true" : "false"}
      aria-label={t(locale, "nav.rightPanel")}
      className={cn(
        layoutColumnRight,
        "min-h-0 shrink-0 self-stretch",
        "w-full max-w-sb-right-rail bg-sb-nav-mid text-sb-text-on-nav",
        "data-[sb-collapsed=true]:w-sb-mobile-icon-rail data-[sb-collapsed=true]:max-w-sb-mobile-icon-rail",
      )}
    >
      <div
        data-sb-region="right-rail-inner"
        className="flex min-h-0 flex-1 flex-col p-sb-1 px-sb-2 pb-sb-2"
      >
        <div
          data-sb-region="right-rail-panel"
          className="flex min-h-0 flex-1 flex-col gap-sb-2"
        >
          <div
            data-sb-region="right-rail-toolbar"
            className="flex min-h-9 shrink-0 items-center"
          >
            <RightRailCollapseButton locale={locale} collapsed={collapsed} />
          </div>
          {collapsed ? <RightRailCollapsedEdge locale={locale} /> : null}
          <div
            data-sb-region="right-rail-flyout"
            className={cn(
              "flex min-h-0 flex-1 flex-col",
              collapsed && "hidden",
            )}
          >
            <div className="flex min-h-0 flex-1 flex-col gap-sb-2 overflow-y-auto">
              <RegistrationWidget locale={locale} />
              <BetSlipPanel locale={locale} />
              <RightRailFavoriteBetWidget
                locale={locale}
                feed={rightRailFavoriteBets}
              />
              <RightRailMobileAppWidget
                locale={locale}
                feed={rightRailMobileAppPromo}
              />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}