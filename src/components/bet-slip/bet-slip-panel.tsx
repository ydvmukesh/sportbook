"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import { BetSlipSaveLoad } from "./bet-slip-save-load";
import { useBetSlip } from "./bet-slip-provider";

type BetSlipPanelProps = {
  locale: Locale;
};

type CouponTab = "slip" | "myBets";

const couponTabBase = cn(
  "flex-1 cursor-pointer border-0 border-b-[3px] border-transparent py-2.5 px-2",
  "text-sm font-medium bg-nav-control text-[rgb(200_216_232/0.85)]",
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-cta",
);

export function BetSlipPanel({ locale }: BetSlipPanelProps) {
  const [couponTab, setCouponTab] = useState<CouponTab>("slip");
  const { selections, removeSelection, clearAll, totalOdds } = useBetSlip();

  return (
    <section
      data-region="bet-slip-panel"
      aria-label={t(locale, "shell.betSlip")}
      className={cn(
        "flex min-h-48 flex-1 flex-col overflow-hidden rounded-md bg-sidebar-surface p-0 text-text-primary",
      )}
    >
      <div
        role="tablist"
        aria-label={t(locale, "betSlip.tabsLabel")}
        className="m-0 flex shrink-0 gap-0 bg-nav-mid p-0"
      >
        <button
          type="button"
          role="tab"
          id="sb-coupon-tab-slip"
          aria-selected={couponTab === "slip"}
          aria-controls="sb-coupon-panel-slip"
          onClick={() => setCouponTab("slip")}
          className={cn(
            couponTabBase,
            couponTab === "slip" &&
              "border-b-[#5ba3e0] bg-sidebar-surface text-text-primary",
          )}
        >
          {t(locale, "shell.betSlip")}
        </button>
        <button
          type="button"
          role="tab"
          id="sb-coupon-tab-my-bets"
          aria-selected={couponTab === "myBets"}
          aria-controls="sb-coupon-panel-my-bets"
          onClick={() => setCouponTab("myBets")}
          className={cn(
            couponTabBase,
            couponTab === "myBets" &&
              "border-b-[#5ba3e0] bg-sidebar-surface text-text-primary",
          )}
        >
          {t(locale, "shell.myBets")}
        </button>
      </div>

      {couponTab === "slip" ? (
        <div
          role="tabpanel"
          id="sb-coupon-panel-slip"
          aria-labelledby="sb-coupon-tab-slip"
          className="flex min-h-0 flex-1 flex-col p-2"
        >
          <div className="flex min-h-40 flex-1 flex-col rounded-md bg-surface-main p-2">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wide text-nav-control uppercase">
                {t(locale, "shell.betSlipEmpty")}
              </span>
              <div className="flex items-center gap-1.5">
                {selections.length > 0 ? (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="cursor-pointer border-0 bg-transparent p-0 text-xs text-text-muted underline"
                  >
                    {t(locale, "betSlip.clearAll")}
                  </button>
                ) : null}
                <button
                  type="button"
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-sm border-0",
                    "bg-surface-panel p-1 hover:bg-sidebar-row-hover",
                    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
                  )}
                  aria-label={t(locale, "betSlip.settings")}
                >
                  <Image
                    src="/assets/ui/icon-settings.svg"
                    alt=""
                    width={14}
                    height={14}
                    aria-hidden
                  />
                </button>
              </div>
            </div>

            <BetSlipSaveLoad locale={locale} />

            {selections.length === 0 ? (
              <p className="my-auto px-1 py-2 text-center text-xs leading-[1.45] text-text-muted">
                {t(locale, "betSlip.emptyReference")}
              </p>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col gap-2">
                <ul className="flex flex-col gap-2 overflow-y-auto">
                  {selections.map((sel) => (
                    <li
                      key={sel.id}
                      className="rounded-sm border border-border-subtle bg-surface-panel p-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <SelectionSummary locale={locale} selection={sel} />
                        <button
                          type="button"
                          aria-label={t(locale, "betSlip.removeSelection")}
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
                <div className="mt-auto border-t border-border-subtle pt-2">
                  <p className="mb-2 flex justify-between text-xs text-text-muted">
                    <span>{t(locale, "betSlip.totalOdds")}</span>
                    <span className="font-semibold text-text-primary">
                      {totalOdds.toFixed(2)}
                    </span>
                  </p>
                  <button
                    type="button"
                    className={cn(
                      "w-full cursor-pointer rounded-md border-0 px-3 py-2.5",
                      "text-sm font-semibold text-white bg-accent-cta hover:bg-accent-cta-hover",
                    )}
                  >
                    {t(locale, "betSlip.placeBet")}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          role="tabpanel"
          id="sb-coupon-panel-my-bets"
          aria-labelledby="sb-coupon-tab-my-bets"
          className="flex min-h-0 flex-1 flex-col p-2"
        >
          <div className="flex min-h-40 flex-1 flex-col rounded-md bg-surface-main p-2">
            <p className="my-auto px-1 py-2 text-center text-xs leading-[1.45] text-text-muted">
              {t(locale, "betSlip.myBetsEmpty")}
            </p>
          </div>
        </div>
      )}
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