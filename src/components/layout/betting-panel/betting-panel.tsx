"use client";

import { usePathname } from "next/navigation";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { BetSlipBand } from "@/components/layout/shell/bet-slip-band";
import { RegistrationWidget } from "@/components/registration/registration-widget";
import { BettingPanelCollapsedEdge } from "@/components/layout/betting-panel/betting-panel-collapsed-edge";
import { BettingPanelCollapseButton } from "@/components/layout/betting-panel/betting-panel-collapse-button";
import { MobileAppWidget } from "@/components/layout/betting-panel/mobile-app-widget";
import {
  BettingPanelCollapsedSkeleton,
  BettingPanelExpandedSkeleton,
  BettingPanelStatusCard,
} from "@/components/layout/betting-panel/betting-panel-skeleton";
import { useBettingPanel } from "@/components/layout/shell/betting-panel-provider";
import { StreamWidget } from "@/components/layout/betting-panel/stream-widget";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { layoutColumnRight } from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type {
  Locale,
  RegistrationReferenceFeed,
  BettingPanelFavoriteBetsFeed,
  BettingPanelMobileAppPromoFeed,
  BettingPanelStreamTarget,
  SidebarLoadState,
} from "@/types/sportbook";

type BettingPanelProps = {
  locale: Locale;
  bettingPanelFavoriteBets: BettingPanelFavoriteBetsFeed;
  bettingPanelMobileAppPromo: BettingPanelMobileAppPromoFeed;
  registrationReference: RegistrationReferenceFeed;
  resultsDefaultStream?: BettingPanelStreamTarget | null;
  state?: SidebarLoadState;
  errorMessage?: string;
  onRetry?: () => void;
};

/**
 * P4.1 column shell + P4.2 collapse (click-to-expand; vertical edge when collapsed).
 */
export function BettingPanel({
  locale,
  bettingPanelFavoriteBets,
  bettingPanelMobileAppPromo,
  registrationReference,
  resultsDefaultStream,
  state = "loaded",
  errorMessage,
  onRetry,
}: BettingPanelProps) {
  const {
    collapsed,
    activeStreams,
    resultsDefaultDismissed,
    dismissResultsDefault,
    closeStream,
  } = useBettingPanel();
  const { selections } = useBetSlip();
  const pathname = usePathname() ?? "";
  const isResultsRoute = /^\/[a-z]{2}\/results(?:\/|$)/.test(pathname);
  const slipHasSelections = selections.length > 0;

  if (isResultsRoute) {
    const defaultResultsId = resultsDefaultStream?.id;
    const resultsStreams =
      resultsDefaultStream && !resultsDefaultDismissed
        ? [
            resultsDefaultStream,
            ...activeStreams.filter((s) => s.id !== defaultResultsId),
          ]
        : activeStreams;
    if (resultsStreams.length === 0) {
      return null;
    }
    return (
      <aside
        data-ui="betting-panel"
        data-layout-column="right"
        aria-label={t(locale, "nav.normal.rightPanel")}
        className={cn(
          layoutColumnRight,
          "min-h-0 shrink-0 self-stretch",
          "w-full max-w-betting-panel text-text-on-nav",
          "lg:fixed lg:right-[var(--layout-betting-panel-right)] lg:top-[var(--sticky-sidebar-top)] lg:z-30 lg:max-h-[var(--sidebar-max-height)] lg:w-betting-panel",
        )}
      >
        <SbScrollArea
          orientation="vertical"
          type="auto"
          tone="dark"
          className="min-h-0 w-full max-h-[var(--sidebar-max-height)] flex-1"
        >
          <div className="flex w-full min-w-0 flex-col gap-2">
            {resultsStreams.map((stream) => (
              <StreamWidget
                key={stream.id}
                locale={locale}
                stream={stream}
                onClose={(id) => {
                  if (id === defaultResultsId) {
                    dismissResultsDefault();
                  }
                  closeStream(id);
                }}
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
      data-ui="betting-panel"
      data-layout-column="right"
      data-collapsed={collapsed ? "true" : "false"}
      aria-label={t(locale, "nav.normal.rightPanel")}
      className={cn(
        layoutColumnRight,
        "min-h-0 shrink-0 self-stretch",
        "w-full max-w-betting-panel text-text-on-nav",
        "lg:fixed lg:right-[var(--layout-betting-panel-right)] lg:top-[var(--sticky-sidebar-top)] lg:z-30 lg:max-h-[var(--sidebar-max-height)] lg:w-betting-panel",
        "data-[collapsed=true]:w-collapsed-rail data-[collapsed=true]:max-w-collapsed-rail",
        "lg:data-[collapsed=true]:overflow-visible",
      )}
    >
      <div
        data-region="betting-panel-inner"
        className="flex min-h-0 flex-1 flex-col"
      >
        <div
          data-region="betting-panel-panel"
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            collapsed ? "gap-1.5" : "gap-2",
          )}
        >
          {collapsed ? (
            <>
              <div
                data-region="betting-panel-toolbar"
                className="mb-2 flex min-h-8 w-full shrink-0 items-center"
              >
                <BettingPanelCollapseButton locale={locale} collapsed={collapsed} />
              </div>
              {state === "loading" ? (
                <BettingPanelCollapsedSkeleton locale={locale} />
              ) : state === "empty" || state === "error" ? (
                <div
                  data-ui="betting-panel-collapsed-status"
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
                <BettingPanelCollapsedEdge
                  locale={locale}
                  favoriteBetsFeed={bettingPanelFavoriteBets}
                  mobileAppPromo={bettingPanelMobileAppPromo}
                />
              )}
            </>
          ) : (
            <SbScrollArea
              orientation="vertical"
              type="auto"
              tone="dark"
              reserveVerticalGutter
              className="min-h-0 max-h-[var(--sidebar-max-height)] flex-1 mr-[calc((var(--scrollbar-size)+var(--scrollbar-gap))*-1)]"
              viewportClassName="flex flex-col gap-2"
            >
              <div
                data-region="betting-panel-toolbar"
                className="mb-2 flex min-h-8 w-full shrink-0 items-center"
              >
                <BettingPanelCollapseButton locale={locale} collapsed={collapsed} />
              </div>
              <div
                data-region="betting-panel-flyout"
                className="flex flex-col gap-2"
              >
                {state === "loading" ? (
                  <BettingPanelExpandedSkeleton locale={locale} />
                ) : state === "empty" || state === "error" ? (
                  <BettingPanelStatusCard
                    locale={locale}
                    variant={state}
                    message={errorMessage}
                    onRetry={onRetry}
                  />
                ) : (
                  <>
                    {activeStreams.map((stream) => (
                      <StreamWidget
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
                      data-region="betting-panel-bet-slip-band"
                      className="flex flex-col gap-1"
                    >
                      <BetSlipBand
                        locale={locale}
                        favoriteBetsFeed={bettingPanelFavoriteBets}
                      />
                    </div>
                    <div className="shrink-0">
                      <MobileAppWidget
                        locale={locale}
                        feed={bettingPanelMobileAppPromo}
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
