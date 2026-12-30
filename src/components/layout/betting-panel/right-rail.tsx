"use client";

import { usePathname } from "next/navigation";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { RightRailBetSlipBand } from "@/components/layout/shell/right-rail-bet-slip-band";
import { RegistrationWidget } from "@/components/registration/registration-widget";
import { RightRailCollapsedEdge } from "@/components/layout/betting-panel/right-rail-collapsed-edge";
import { RightRailCollapseButton } from "@/components/layout/betting-panel/right-rail-collapse-button";
import { RightRailMobileAppWidget } from "@/components/layout/betting-panel/right-rail-mobile-app-widget";
import {
  RightRailCollapsedSkeleton,
  RightRailExpandedSkeleton,
  RightRailStatusCard,
} from "@/components/layout/betting-panel/right-rail-skeleton";
import { useRightRail } from "@/components/layout/shell/right-rail-provider";
import { RightRailStreamWidget } from "@/components/layout/betting-panel/right-rail-stream-widget";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { layoutColumnRight } from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type {
  Locale,
  RegistrationReferenceFeed,
  RightRailFavoriteBetsFeed,
  RightRailMobileAppPromoFeed,
  SidebarLoadState,
} from "@/types/sportbook";

type RightRailProps = {
  locale: Locale;
  rightRailFavoriteBets: RightRailFavoriteBetsFeed;
  rightRailMobileAppPromo: RightRailMobileAppPromoFeed;
  registrationReference: RegistrationReferenceFeed;
  state?: SidebarLoadState;
  errorMessage?: string;
  onRetry?: () => void;
};

/**
 * P4.1 column shell + P4.2 collapse (click-to-expand; vertical edge when collapsed).
 */
export function RightRail({
  locale,
  rightRailFavoriteBets,
  rightRailMobileAppPromo,
  registrationReference,
  state = "loaded",
  errorMessage,
  onRetry,
}: RightRailProps) {
  const { collapsed, activeStreams, closeStream } = useRightRail();
  const { selections } = useBetSlip();
  const pathname = usePathname() ?? "";
  const isResultsRoute = /^\/[a-z]{2}\/results(?:\/|$)/.test(pathname);
  const slipHasSelections = selections.length > 0;

  if (isResultsRoute) {
    if (activeStreams.length === 0) {
      return null;
    }
    return (
      <aside
        data-ui="right-rail"
        data-layout-column="right"
        aria-label={t(locale, "nav.normal.rightPanel")}
        className={cn(
          layoutColumnRight,
          "min-h-0 shrink-0 self-stretch",
          "w-full max-w-right-rail text-text-on-nav",
          "lg:fixed lg:right-[var(--layout-right-rail-right)] lg:top-[var(--sticky-sidebar-top)] lg:z-30 lg:max-h-[var(--sidebar-max-height)] lg:w-right-rail",
        )}
      >
        <SbScrollArea
          orientation="vertical"
          type="auto"
          className="min-h-0 w-full max-h-[var(--sidebar-max-height)] flex-1"
        >
          <div className="flex w-full min-w-0 flex-col gap-2">
            {activeStreams.map((stream) => (
              <RightRailStreamWidget
                key={stream.id}
                locale={locale}
                stream={stream}
                onClose={closeStream}
                titleSize="sm"
                swapTitleOnHover={false}
              />
            ))}
          </div>
        </SbScrollArea>
      </aside>
    );
  }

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
        "lg:fixed lg:right-[var(--layout-right-rail-right)] lg:top-[var(--sticky-sidebar-top)] lg:z-30 lg:max-h-[var(--sidebar-max-height)] lg:w-right-rail",
        "data-[collapsed=true]:w-collapsed-rail data-[collapsed=true]:max-w-collapsed-rail",
        "lg:data-[collapsed=true]:overflow-visible",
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
          {collapsed ? (
            <>
              <div
                data-region="right-rail-toolbar"
                className="mb-2 flex min-h-8 w-full shrink-0 items-center"
              >
                <RightRailCollapseButton locale={locale} collapsed={collapsed} />
              </div>
              {state === "loading" ? (
                <RightRailCollapsedSkeleton locale={locale} />
              ) : state === "empty" || state === "error" ? (
                <div
                  data-ui="right-rail-collapsed-status"
                  data-state={state}
                  role={state === "error" ? "alert" : "status"}
                  aria-label={
                    state === "error"
                      ? t(locale, "common.error.loadFailed")
                      : t(locale, "common.normal.noData")
                  }
                  className="flex min-h-8 w-full items-center justify-center rounded-lg bg-surface-main text-xs font-medium text-text-muted"
                >
                  {state === "error" ? "!" : "—"}
                </div>
              ) : (
                <RightRailCollapsedEdge
                  locale={locale}
                  favoriteBetsFeed={rightRailFavoriteBets}
                  mobileAppPromo={rightRailMobileAppPromo}
                />
              )}
            </>
          ) : (
            <SbScrollArea
              orientation="vertical"
              type="auto"
              className="min-h-0 max-h-[var(--sidebar-max-height)] flex-1 mr-[calc(var(--scrollbar-size)*-1)]"
              viewportClassName="flex flex-col gap-2"
            >
              <div
                data-region="right-rail-toolbar"
                className="mb-2 flex min-h-8 w-full shrink-0 items-center"
              >
                <RightRailCollapseButton locale={locale} collapsed={collapsed} />
              </div>
              <div
                data-region="right-rail-flyout"
                className="flex flex-col gap-2"
              >
                {state === "loading" ? (
                  <RightRailExpandedSkeleton locale={locale} />
                ) : state === "empty" || state === "error" ? (
                  <RightRailStatusCard
                    locale={locale}
                    variant={state}
                    message={errorMessage}
                    onRetry={onRetry}
                  />
                ) : (
                  <>
                    {activeStreams.map((stream) => (
                      <RightRailStreamWidget
                        key={stream.id}
                        locale={locale}
                        stream={stream}
                        onClose={closeStream}
                      />
                    ))}
                    {!slipHasSelections ? (
                      <RegistrationWidget
                        locale={locale}
                        registrationReference={registrationReference}
                      />
                    ) : null}
                    <div
                      data-region="right-rail-bet-slip-band"
                      className="flex flex-col gap-1"
                    >
                      <RightRailBetSlipBand
                        locale={locale}
                        favoriteBetsFeed={rightRailFavoriteBets}
                      />
                    </div>
                    <div className="shrink-0">
                      <RightRailMobileAppWidget
                        locale={locale}
                        feed={rightRailMobileAppPromo}
                      />
                    </div>
                  </>
                )}
              </div>
            </SbScrollArea>
          )}
        </div>
      </div>
    </aside>
  );
}
