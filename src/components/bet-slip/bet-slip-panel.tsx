"use client";

import { IconSettings } from "@tabler/icons-react";
import { useState, type CSSProperties } from "react";
import { SbButton } from "@/components/ui/sb-button";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { SbSegmentedTabs } from "@/components/ui/sb-segmented-tabs";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { RightRailFavoriteBetWidget } from "@/components/layout/right-rail-favorite-bet-widget";
import { RightRailRegistrationFooter } from "@/components/layout/right-rail-registration-footer";
import type { Locale, RightRailFavoriteBetsFeed } from "@/types/sportbook";
import { BetSlipSaveLoad } from "./bet-slip-save-load";
import { useBetSlip } from "./bet-slip-provider";

type CouponTab = "slip" | "myBets";

type BetSlipPanelProps = {
  locale: Locale;
  favoriteBetsFeed?: RightRailFavoriteBetsFeed;
  hideTabs?: boolean;
  activeTab?: CouponTab;
  style?: CSSProperties;
};

const COUPON_TABS: CouponTab[] = ["slip", "myBets"];

const tabLabelKey: Record<CouponTab, string> = {
  slip: "shell.normal.betSlip",
  myBets: "shell.normal.myBets",
};

/** P8.8 — reference segmented tabs (mirrors registration chrome). */
export function BetSlipPanel({
  locale,
  favoriteBetsFeed,
  hideTabs = false,
  activeTab,
  style,
}: BetSlipPanelProps) {
  const [couponTab, setCouponTab] = useState<CouponTab>("slip");
  const effectiveTab = activeTab ?? couponTab;
  const { selections, removeSelection, clearAll, totalOdds } = useBetSlip();

  return (
    <section
      data-region="bet-slip-panel"
      aria-label={t(locale, "shell.normal.betSlip")}
      style={style}
      className="flex min-h-0 shrink-0 flex-col gap-2 p-0 text-text-primary"
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-border-list">
        {!hideTabs ? (
          <SbSegmentedTabs
            layout="flush"
            className="shrink-0 px-0 pt-0"
            ariaLabel={t(locale, "betSlip.normal.tabsLabel")}
            value={effectiveTab}
            onValueChange={(id) => setCouponTab(id as CouponTab)}
            items={COUPON_TABS.map((id) => ({
              id,
              tabId: `sb-coupon-tab-${id === "slip" ? "slip" : "my-bets"}`,
              panelId: `sb-coupon-panel-${id === "slip" ? "slip" : "my-bets"}`,
              tooltip: t(locale, tabLabelKey[id]),
              label: t(locale, tabLabelKey[id]),
            }))}
          />
        ) : null}

        {effectiveTab === "slip" ? (
          <SbScrollArea type="auto" className="min-h-0 flex-1">
            <div
              role="tabpanel"
              id="sb-coupon-panel-slip"
              aria-labelledby="sb-coupon-tab-slip"
              className="flex flex-col gap-2 p-2"
            >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium tracking-wide text-nav-mid uppercase">
                {t(locale, "shell.normal.betSlipEmpty")}
              </span>
              <div className="flex items-center gap-1.5">
                {selections.length > 0 ? (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="cursor-pointer border-0 bg-transparent p-0 text-xs text-text-muted underline"
                  >
                    {t(locale, "betSlip.normal.clearAll")}
                  </button>
                ) : null}
                <button
                  type="button"
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-md border-0",
                    "bg-sidebar-row-active p-1 hover:bg-sidebar-row-hover",
                    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
                  )}
                  aria-label={t(locale, "betSlip.normal.settings")}
                >
                  <IconSettings className="h-4 w-4 text-nav-mid" stroke={1.75} aria-hidden />
                </button>
              </div>
            </div>

            {selections.length === 0 ? (
              <div className="rounded-md bg-surface-main px-3 py-5">
                <p className="m-0 text-center text-sm leading-snug text-balance text-text-primary">
                  {t(locale, "betSlip.normal.emptyReference")}
                </p>
              </div>
            ) : null}

            {selections.length === 0 && favoriteBetsFeed ? (
              <RightRailFavoriteBetWidget
                locale={locale}
                feed={favoriteBetsFeed}
                embedded
              />
            ) : null}

            {selections.length > 0 ? (
              <div className="flex flex-col gap-2">
                <ul className="flex max-h-48 flex-col gap-2 overflow-y-auto">
                  {selections.map((sel) => (
                    <li
                      key={sel.id}
                      className="rounded-sm border border-border-subtle bg-surface-panel p-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <SelectionSummary locale={locale} selection={sel} />
                        <button
                          type="button"
                          aria-label={t(locale, "betSlip.normal.removeSelection")}
                          onClick={() => removeSelection(sel.id)}
                          className="shrink-0 cursor-pointer border-0 bg-transparent px-1 text-base leading-none text-text-muted hover:text-live"
                        >
                          ×
                        </button>
                      </div>
                      <p className="mt-1 mb-0 font-semibold tabular-nums">
                        {sel.odds.toFixed(2)}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-border-subtle pt-2">
                  <p className="mb-2 flex justify-between text-xs text-text-muted">
                    <span>{t(locale, "betSlip.normal.totalOdds")}</span>
                    <span className="font-semibold text-text-primary">
                      {totalOdds.toFixed(2)}
                    </span>
                  </p>
                  <SbButton
                    type="button"
                    variant="secondary"
                    className="w-full rounded-md text-sm font-semibold"
                  >
                    {t(locale, "betSlip.normal.placeBet")}
                  </SbButton>
                </div>
              </div>
            ) : null}
            </div>
          </SbScrollArea>
        ) : (
          <SbScrollArea className="min-h-0 flex-1">
            <div
              role="tabpanel"
              id="sb-coupon-panel-my-bets"
              aria-labelledby="sb-coupon-tab-my-bets"
              className="flex flex-col p-2"
            >
              <div className="flex min-h-24 flex-col rounded-md bg-surface-main p-2">
                <p className="m-0 px-1 py-3 text-center text-xs leading-[1.45] text-balance text-nav-mid">
                  {t(locale, "betSlip.normal.myBetsEmpty")}
                </p>
              </div>
            </div>
          </SbScrollArea>
        )}
        <div className="shrink-0 px-2 pt-1 pb-2">
          <RightRailRegistrationFooter locale={locale} />
        </div>
      </div>
      {effectiveTab === "slip" ? (
        <div className="shrink-0">
          <BetSlipSaveLoad locale={locale} />
        </div>
      ) : null}
    </section>
  );
}

function SelectionSummary({
  locale,
  selection,
}: {
  locale: Locale;
  selection: {
    homeNameKey: string;
    awayNameKey: string;
    outcomeLabelKey: string;
  };
}) {
  return (
    <div className="min-w-0">
      <p className="truncate text-text-primary">
        {t(locale, selection.homeNameKey)} — {t(locale, selection.awayNameKey)}
      </p>
      <p className="text-text-muted">{t(locale, selection.outcomeLabelKey)}</p>
    </div>
  );
}