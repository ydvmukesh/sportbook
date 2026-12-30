"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IconDeviceMobile } from "@tabler/icons-react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { BetSlipBand } from "@/components/layout/shell/bet-slip-band";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { MobileAppWidget } from "@/components/layout/betting-panel/mobile-app-widget";
import { useBettingPanel } from "@/components/layout/shell/betting-panel-provider";
import { addVerticalScrollListener } from "@/lib/desktop-scroll-parent";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type {
  Locale,
  BettingPanelFavoriteBetsFeed,
  BettingPanelMobileAppPromoFeed,
} from "@/types/sportbook";

type BettingPanelCollapsedEdgeProps = {
  locale: Locale;
  favoriteBetsFeed: BettingPanelFavoriteBetsFeed;
  mobileAppPromo: BettingPanelMobileAppPromoFeed;
};

const edgeStripBase = cn(
  "relative flex flex-none cursor-pointer items-center justify-center rounded-lg border-0",
  "pt-3.5 pb-3.5 pl-0 pr-0 text-sm font-medium leading-[1.2] tracking-wide",
  "[writing-mode:vertical-rl] rotate-180",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-text-on-nav",
);

/** P4.2 / P8.22 / P8.23 / P8.24 — vertical REGISTRATION, Bet slip & mobile app popovers @ collapsed desktop right rail. */
export function BettingPanelCollapsedEdge({
  locale,
  favoriteBetsFeed,
  mobileAppPromo,
}: BettingPanelCollapsedEdgeProps) {
  const { expand } = useBettingPanel();
  const { selections } = useBetSlip();
  const [slipTab, setSlipTab] = useState<"slip" | "myBets">("slip");
  const slipPopoverRef = useRef<HTMLDivElement>(null);
  const [slipTopPx, setSlipTopPx] = useState<number | null>(null);

  const measureSlipTop = useCallback(() => {
    const el = slipPopoverRef.current;
    if (!el) return;
    const top = Math.max(0, Math.round(el.getBoundingClientRect().top));
    setSlipTopPx(top);
  }, []);

  useEffect(() => {
    measureSlipTop();
    const removeScroll = addVerticalScrollListener(measureSlipTop);
    window.addEventListener("resize", measureSlipTop);
    return () => {
      removeScroll();
      window.removeEventListener("resize", measureSlipTop);
    };
  }, [measureSlipTop]);
  const mobileAppLabel = t(locale, "bettingPanel.normal.mobileApp.title");
  const betSlipLabel = t(locale, "shell.normal.betSlip");
  const myBetsLabel = t(locale, "shell.normal.myBets");

  return (
    <div
      data-region="betting-panel-collapsed-edge"
      className="flex flex-col gap-1.5"
    >
      <button
        type="button"
        className={cn(
          edgeStripBase,
          "uppercase text-text-on-nav bg-accent-cta hover:bg-accent-cta-hover",
        )}
        onClick={() => expand()}
      >
        {t(locale, "shell.normal.registration")}
      </button>

      <div
        className="group/slip relative flex flex-col"
        onMouseEnter={measureSlipTop}
        onFocus={measureSlipTop}
      >
        <div className="flex flex-col overflow-hidden rounded-lg">
          <SbTooltip content={betSlipLabel} side="top" align="end">
            <button
              type="button"
              aria-label={t(locale, "mobile.normal.openBetSlip")}
              className={cn(
                edgeStripBase,
                "rounded-none",
                slipTab === "slip"
                  ? "bg-primary text-text-on-nav hover:bg-primary-hover"
                  : "bg-primary-hover text-nav-toggle-text hover:bg-primary-emphasis hover:text-text-on-nav",
              )}
              onMouseEnter={() => setSlipTab("slip")}
              onFocus={() => setSlipTab("slip")}
              onClick={() => expand()}
            >
              <span className="inline-flex items-center gap-1.5">
                <span>{betSlipLabel}</span>
                {selections.length > 0 ? (
                  <span
                    className="inline-flex min-w-[1.125rem] items-center justify-center rounded bg-surface-main px-1 py-0.5 text-sm font-semibold leading-none text-nav-mid tabular-nums"
                    aria-hidden
                  >
                    {selections.length}
                  </span>
                ) : null}
              </span>
            </button>
          </SbTooltip>
          <button
            type="button"
            aria-label={myBetsLabel}
            className={cn(
              edgeStripBase,
              "hidden rounded-none group-hover/slip:flex group-focus-within/slip:flex",
              slipTab === "myBets"
                ? "bg-primary text-text-on-nav hover:bg-primary-hover"
                : "bg-primary-hover text-nav-toggle-text hover:bg-primary-emphasis hover:text-text-on-nav",
            )}
            onMouseEnter={() => setSlipTab("myBets")}
            onFocus={() => setSlipTab("myBets")}
            onClick={() => expand()}
          >
            {myBetsLabel}
          </button>
        </div>
        <div
          ref={slipPopoverRef}
          data-region="betting-panel-betslip-popover"
          className={cn(
            "pointer-events-none invisible absolute top-0 right-full z-50 w-betting-panel pr-1.5 opacity-0 transition-opacity",
            "group-hover/slip:pointer-events-auto group-hover/slip:visible group-hover/slip:opacity-100",
            "group-focus-within/slip:pointer-events-auto group-focus-within/slip:visible group-focus-within/slip:opacity-100",
          )}
        >
          <div className="overflow-hidden rounded-lg shadow-[var(--shadow-flyout-panel)]">
            <BetSlipBand
              locale={locale}
              favoriteBetsFeed={favoriteBetsFeed}
              hideTabs
              activeTab={slipTab}
              style={{
                maxHeight:
                  slipTopPx != null
                    ? `min(580px, calc(100vh - ${slipTopPx}px - var(--space-4)))`
                    : "min(580px, var(--sidebar-max-height))",
              }}
            />
          </div>
        </div>
      </div>

      <div className="group/app relative">
        <SbTooltip content={mobileAppLabel} side="top" align="end">
          <button
            type="button"
            aria-label={mobileAppLabel}
            className={cn(
              "flex min-h-8 w-full cursor-pointer items-center justify-center rounded-lg border-0",
              "bg-primary text-text-on-nav hover:bg-primary-hover",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-text-on-nav",
            )}
            onClick={() => expand()}
          >
            <IconDeviceMobile
              className="size-4.5 shrink-0"
              stroke={1.75}
              aria-hidden
            />
          </button>
        </SbTooltip>
        <div
          data-region="betting-panel-mobile-app-popover"
          className={cn(
            "pointer-events-none invisible absolute top-0 right-full z-50 w-betting-panel pr-1.5 opacity-0 transition-opacity",
            "group-hover/app:pointer-events-auto group-hover/app:visible group-hover/app:opacity-100",
            "group-focus-within/app:pointer-events-auto group-focus-within/app:visible group-focus-within/app:opacity-100",
          )}
        >
          <div className="overflow-hidden rounded-lg shadow-[var(--shadow-flyout-panel)]">
            <MobileAppWidget locale={locale} feed={mobileAppPromo} />
          </div>
        </div>
      </div>
    </div>
  );
}
