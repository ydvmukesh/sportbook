"use client";

import {
  IconBolt,
  IconChevronDown,
  IconCricket,
  IconInfoCircleFilled,
  IconMinus,
  IconPlus,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { SbButton } from "@/components/ui/sb-button";
import { SmoothCollapse } from "@/components/ui/smooth-collapse";
import { SbCheckbox } from "@/components/ui/sb-checkbox";
import { SbPopoverCard } from "@/components/ui/sb-popover-card";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import {
  SbScrollSelect,
  type SbScrollSelectOption,
} from "@/components/ui/sb-scroll-select";
import { SbSegmentedTabs } from "@/components/ui/sb-segmented-tabs";
import { cn } from "@/lib/cn";
import { formatDisplayOdds } from "@/lib/format-display-odds";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import { BaselineOddsPanel } from "./baseline-odds-panel";
import { StakeSettingsPanel } from "./stake-settings-panel";
import { BetSlipSaveLoad } from "./bet-slip-save-load";
import { ClearBetSlipDialog } from "./clear-bet-slip-dialog";
import { useBetSlip } from "./bet-slip-provider";

type CouponTab = "slip" | "myBets";

type BetSlipPanelProps = {
  locale: Locale;
  /** Shell-composed chrome (e.g. favorite-bet widget); no layout imports inside bet-slip. */
  emptyChrome?: ReactNode;
  registrationFooter?: ReactNode;
  hideTabs?: boolean;
  activeTab?: CouponTab;
  style?: CSSProperties;
};

const COUPON_TABS: CouponTab[] = ["slip", "myBets"];

const tabLabelKey: Record<CouponTab, string> = {
  slip: "shell.normal.betSlip",
  myBets: "shell.normal.myBets",
};

const BET_TYPE_OPTIONS: SbScrollSelectOption[] = [
  { id: "single", labelKey: "betSlip.normal.betTypeSingle" },
  { id: "accumulator", labelKey: "betSlip.normal.betTypeAccumulator" },
  { id: "system", labelKey: "betSlip.normal.betTypeSystem" },
];

const MULTI_BET_TYPE_OPTIONS: SbScrollSelectOption[] = [
  { id: "accumulator", labelKey: "betSlip.normal.betTypeAccumulator" },
  { id: "chain", labelKey: "betSlip.normal.betTypeChain" },
  { id: "anti-accumulator", labelKey: "betSlip.normal.betTypeAntiAccumulator" },
  { id: "lucky", labelKey: "betSlip.normal.betTypeLucky" },
  { id: "singles", labelKey: "betSlip.normal.betTypeSingles" },
];

const ODDS_POLICY_OPTIONS: SbScrollSelectOption[] = [
  { id: "increase", labelKey: "betSlip.normal.oddsAcceptIncrease" },
  { id: "confirm", labelKey: "betSlip.normal.oddsConfirm" },
  { id: "any", labelKey: "betSlip.normal.oddsAcceptAny" },
];

function CouponSettingsIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block bg-nav-mid", className)}
      style={{
        maskImage: "url(/assets/ui/icon-settings.svg)",
        WebkitMaskImage: "url(/assets/ui/icon-settings.svg)",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskSize: "contain",
        WebkitMaskSize: "contain",
      }}
    />
  );
}

/** P8.8 — reference segmented tabs (mirrors registration chrome). */
export function BetSlipPanel({
  locale,
  emptyChrome,
  registrationFooter,
  hideTabs = false,
  activeTab,
  style,
}: BetSlipPanelProps) {
  const [couponTab, setCouponTab] = useState<CouponTab>("slip");
  const [settingsPhase, setSettingsPhase] = useState<"closed" | "open" | "leaving">(
    "closed",
  );
  const settingsOpen = settingsPhase === "open";
  const [baselinePhase, setBaselinePhase] = useState<"closed" | "open" | "leaving">(
    "closed",
  );
  const baselineOpen = baselinePhase === "open";
  const [stakePhase, setStakePhase] = useState<"closed" | "open" | "leaving">(
    "closed",
  );
  const stakeSettingsOpen = stakePhase === "open";
  const [baselineOdds, setBaselineOdds] = useState("");
  const [cancelOnScoreChange, setCancelOnScoreChange] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const clearSlipTriggerRef = useRef<HTMLButtonElement>(null);
  const [stake, setStake] = useState(300);
  const [stakeStep, setStakeStep] = useState("100");
  const [quickAmounts, setQuickAmounts] = useState<[string, string, string]>([
    "10",
    "600",
    "1500",
  ]);
  const [multiBetType, setMultiBetType] = useState<string>("accumulator");
  const [perEventStakes, setPerEventStakes] = useState<Record<string, number>>({});
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [settings, setSettings] = useState({
    automax: false,
    balance: true,
    potentialWinnings: true,
    selectAccount: true,
  });
  const effectiveTab = activeTab ?? couponTab;
  const { selections, removeSelection, removeBuilderOutcome, clearAll, totalOdds } = useBetSlip();
  const [prevSelections, setPrevSelections] = useState(selections);
  const [renderedSelections, setRenderedSelections] = useState(selections);
  const [leavingIds, setLeavingIds] = useState<string[]>([]);
  const [boosterDismissed, setBoosterDismissed] = useState(false);

  if (selections !== prevSelections) {
    if (selections.length < 4 && boosterDismissed) {
      setBoosterDismissed(false);
    }
    setPrevSelections(selections);
    const activeById = new Map(selections.map((s) => [s.id, s]));
    const nextLeaving = renderedSelections
      .filter((s) => !activeById.has(s.id))
      .map((s) => s.id);
    const preserved = renderedSelections
      .map((s) => activeById.get(s.id) ?? s)
      .filter((s) => activeById.has(s.id) || nextLeaving.includes(s.id));
    const preservedIds = new Set(preserved.map((s) => s.id));
    const added = selections.filter((s) => !preservedIds.has(s.id));
    setRenderedSelections([...preserved, ...added]);
    setLeavingIds(nextLeaving);
  }

  useEffect(() => {
    if (leavingIds.length === 0) return;
    const timer = window.setTimeout(() => {
      const leavingSet = new Set(leavingIds);
      setRenderedSelections((prev) => prev.filter((s) => !leavingSet.has(s.id)));
      setLeavingIds([]);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [leavingIds]);

  const hasTicket = selections.length > 1;
  const isTicket = hasTicket || (renderedSelections.length > 1 && leavingIds.length > 0);
  /** Hide while multiple rows are painted (incl. leave animation) so the band does not stack on list rows. */
  const showEmbeddedFavoriteBet =
    !hasTicket &&
    renderedSelections.length <= 1 &&
    leavingIds.length === 0;
  const isSinglesMode = hasTicket && multiBetType === "singles";
  const potentialWinnings = Number((stake * totalOdds).toFixed(2));

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const closeBaseline = () => {
    setBaselinePhase((prev) => (prev === "open" ? "leaving" : prev));
  };

  const closeSettings = () => {
    setSettingsPhase((prev) => (prev === "open" ? "leaving" : prev));
  };

  const closeStakeSettings = () => {
    setStakePhase((prev) => (prev === "open" ? "leaving" : prev));
  };

  const parsedStakeStep = Math.max(
    1,
    Number.parseInt(stakeStep, 10) || 100,
  );

  const parsedQuickAmounts = quickAmounts.map((value) =>
    Math.max(0, Number.parseInt(value, 10) || 0),
  );

  const toggleBaseline = () => {
    closeSettings();
    closeStakeSettings();
    setBaselinePhase((prev) => (prev === "open" ? "leaving" : "open"));
  };

  const toggleStakeSettings = () => {
    closeBaseline();
    closeSettings();
    setStakePhase((prev) => (prev === "open" ? "leaving" : "open"));
  };

  const openCouponSettings = () => {
    closeBaseline();
    closeStakeSettings();
    setSettingsPhase((prev) => (prev === "open" ? "leaving" : "open"));
  };

  if (selections.length === 0) {
    if (baselinePhase !== "closed") setBaselinePhase("closed");
    if (stakePhase !== "closed") setStakePhase("closed");
  }

  const settingOptions: { key: keyof typeof settings; labelKey: string }[] = [
    { key: "automax", labelKey: "betSlip.normal.settingsAutomax" },
    { key: "balance", labelKey: "betSlip.normal.settingsBalance" },
    { key: "potentialWinnings", labelKey: "betSlip.normal.settingsPotentialWinnings" },
    { key: "selectAccount", labelKey: "betSlip.normal.settingsSelectAccount" },
  ];

  return (
    <section
      data-region="bet-slip-panel"
      aria-label={t(locale, "shell.normal.betSlip")}
      style={style}
      className={cn(
        "flex min-h-0 shrink-0 flex-col gap-2 p-0 text-text-primary transition-[max-height] duration-200 ease-out",
        selections.length > 0 && "max-h-[calc(100vh-6.875rem)]",
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-border-list">
        {!hideTabs ? (
          <SbSegmentedTabs
            layout="flush"
            uppercase={false}
            className="shrink-0 px-0 pt-0"
            ariaLabel={t(locale, "betSlip.normal.tabsLabel")}
            value={effectiveTab}
            onValueChange={(id) => setCouponTab(id as CouponTab)}
            items={COUPON_TABS.map((id) => ({
              id,
              tabId: `sb-coupon-tab-${id === "slip" ? "slip" : "my-bets"}`,
              panelId: `sb-coupon-panel-${id === "slip" ? "slip" : "my-bets"}`,
              tooltip: t(locale, tabLabelKey[id]),
              label:
                id === "slip" && selections.length > 0 ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span>{t(locale, tabLabelKey[id])}</span>
                    <span className="inline-flex min-w-[1.125rem] items-center justify-center rounded bg-surface-main px-1 text-xs font-semibold leading-snug text-nav-mid tabular-nums">
                      {selections.length}
                    </span>
                  </span>
                ) : (
                  t(locale, tabLabelKey[id])
                ),
            }))}
          />
        ) : null}

        <div className="relative flex min-h-0 flex-1 flex-col">
          {effectiveTab === "slip" ? (
            <SbScrollArea type="auto" className="min-h-0 flex-1">
              <div
                role="tabpanel"
                id="sb-coupon-panel-slip"
                aria-labelledby="sb-coupon-tab-slip"
                className="flex flex-col p-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium tracking-wide text-nav-mid">
                    {t(locale, "shell.normal.betSlipEmpty")}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <SbTooltip
                      content={t(locale, "betSlip.normal.settings")}
                      side="bottom"
                      align="end"
                    >
                      <button
                        type="button"
                        onClick={openCouponSettings}
                        aria-expanded={settingsOpen}
                        className={cn(
                          "group/settings flex cursor-pointer items-center justify-center rounded-md border-0",
                          "bg-sidebar-row-active p-1 hover:bg-sidebar-row-hover",
                          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
                        )}
                        aria-label={t(locale, "betSlip.normal.settings")}
                      >
                        <CouponSettingsIcon className="size-3.5 transition-transform duration-900 ease group-hover/settings:rotate-120" />
                      </button>
                    </SbTooltip>
                  </div>
                </div>

                <SmoothCollapse open={renderedSelections.length > 0}>
                  <div
                    className={cn(
                      "mt-2",
                      isTicket && "overflow-hidden rounded-md shadow-xs",
                    )}
                  >
                    <ul
                      className={cn(
                        "m-0 flex list-none flex-col p-0",
                        !isTicket && "gap-2",
                      )}
                    >
                      {renderedSelections.map((sel, index) => {
                        const isUnavailable = Boolean(sel.blocked || sel.expired);
                        const isLeaving = leavingIds.includes(sel.id);
                        return (
                          <li
                            key={sel.id}
                            className={cn(
                              "grid",
                              isLeaving
                                ? "pointer-events-none animate-[sb-slip-row-exit_320ms_cubic-bezier(0.16,1,0.3,1)_forwards]"
                                : "animate-[sb-slip-row-enter_320ms_cubic-bezier(0.16,1,0.3,1)]",
                            )}
                          >
                            <div
                              className={cn(
                                "min-h-0 overflow-hidden",
                                !isTicket && "rounded-md shadow-xs",
                              )}
                            >
                              <div
                                className={cn(
                                  "relative origin-center bg-surface-main p-2.5 text-xs transition-all duration-200",
                                  isLeaving
                                    ? "animate-[sb-slip-card-exit_320ms_cubic-bezier(0.16,1,0.3,1)_forwards]"
                                    : "animate-[sb-slip-card-enter_320ms_cubic-bezier(0.16,1,0.3,1)]",
                                  sel.isLive && "pt-4",
                                  isTicket && "border-b-2 border-dotted border-border-list",
                                )}
                              >
                                {isTicket && index > 0 ? (
                                  <>
                                    <span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute -top-2 -left-2 z-20 size-4 rounded-full bg-border-list"
                                    />
                                    <span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute -top-2 -right-2 z-20 size-4 rounded-full bg-border-list"
                                    />
                                  </>
                                ) : null}
                                {isTicket &&
                                  (index < renderedSelections.length - 1 ||
                                    (hasTicket && !isSinglesMode)) ? (
                                  <>
                                    <span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute -bottom-2 -left-2 z-20 size-4 rounded-full bg-border-list"
                                    />
                                    <span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute -bottom-2 -right-2 z-20 size-4 rounded-full bg-border-list"
                                    />
                                  </>
                                ) : null}
                                {isUnavailable ? (
                                  <div
                                    data-ui="bet-slip-event-blocked"
                                    className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-text-primary/75"
                                  >
                                    <span className="text-sm font-semibold text-text-on-nav">
                                      {t(
                                        locale,
                                        sel.expired
                                          ? "betSlip.normal.eventExpired"
                                          : "betSlip.normal.eventBlocked",
                                      )}
                                    </span>
                                  </div>
                                ) : null}
                                {sel.isLive ? (
                                  <span className="absolute top-0 left-2.5 rounded-b bg-accent-cta px-1.5 py-0.5 text-2xs font-semibold leading-none text-text-on-nav uppercase">
                                    {t(locale, "betSlip.normal.liveBadge")}
                                  </span>
                                ) : null}
                                <div className="flex items-center justify-between gap-2">
                                  <span className="inline-flex min-w-0 items-center gap-1.5 text-nav-mid">
                                    <IconCricket className="size-3.5 shrink-0" stroke={1.75} aria-hidden />
                                    <span className="truncate">
                                      {t(locale, "champ.normal.bigBashLeague")}
                                    </span>
                                  </span>
                                  <SbTooltip content={t(locale, "betSlip.normal.deleteSelection")}>
                                    <button
                                      type="button"
                                      aria-label={t(locale, "betSlip.normal.removeSelection")}
                                      onClick={() => removeSelection(sel.id)}
                                      className={cn(
                                        "relative z-20 shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-colors",
                                        isUnavailable
                                          ? "text-text-on-nav hover:text-text-on-nav/80"
                                          : "text-text-muted hover:text-live",
                                      )}
                                    >
                                      <IconX className="size-3.5" stroke={2} aria-hidden />
                                    </button>
                                  </SbTooltip>
                                </div>
                                <p className="mt-1.5 mb-0 truncates text-sm font-semibold text-text-primary">
                                  {t(locale, sel.homeNameKey)} - {t(locale, sel.awayNameKey)}
                                  {sel.scoreText ? (
                                    <span className="ml-1.5 font-semibold text-accent-cta tabular-nums">
                                      [ {sel.scoreText} ]
                                    </span>
                                  ) : null}
                                </p>
                                {sel.incompatibleOutcomes && sel.incompatibleOutcomes.length > 0 ? (
                                  <div className="mt-2 flex flex-col gap-1.5">
                                    {sel.incompatibleOutcomes.map((item) =>
                                      item.incompatible ? (
                                        <div
                                          key={item.id}
                                          data-ui="bet-slip-incompatible-event"
                                          className="relative flex items-center justify-between gap-2 overflow-hidden rounded-lg bg-text-primary/75 px-2.5 py-1.5"
                                        >
                                          <span className="truncate text-sm text-text-primary/60 select-none">
                                            {item.label}
                                          </span>
                                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-semibold text-text-on-nav">
                                            {t(locale, "betSlip.normal.incompatibleEvent")}
                                          </span>
                                          <button
                                            type="button"
                                            aria-label={t(locale, "betSlip.normal.removeSelection")}
                                            onClick={() => removeBuilderOutcome(sel.eventId, item.id)}
                                            className="relative z-10 shrink-0 cursor-pointer border-0 bg-transparent p-0 text-text-on-nav transition-colors hover:text-text-on-nav/80"
                                          >
                                            <IconX className="size-3.5" stroke={2} aria-hidden />
                                          </button>
                                        </div>
                                      ) : (
                                        <div
                                          key={item.id}
                                          className="flex items-center justify-between gap-2 px-1"
                                        >
                                          <span className="truncate text-sm text-nav-mid">
                                            {item.label}
                                          </span>
                                          <button
                                            type="button"
                                            aria-label={t(locale, "betSlip.normal.removeSelection")}
                                            onClick={() => removeBuilderOutcome(sel.eventId, item.id)}
                                            className="shrink-0 cursor-pointer border-0 bg-transparent p-0 text-text-muted transition-colors hover:text-live"
                                          >
                                            <IconX className="size-3.5" stroke={2} aria-hidden />
                                          </button>
                                        </div>
                                      ),
                                    )}
                                  </div>
                                ) : sel.incompatible ? (
                                  <div
                                    data-ui="bet-slip-incompatible-event"
                                    className="relative mt-2 flex items-center justify-between gap-2 overflow-hidden rounded-lg bg-text-primary/75 px-2.5 py-1.5"
                                  >
                                    <span className="truncate text-sm text-text-primary/60 select-none">
                                      1X2: {t(locale, sel.outcomeLabelKey)}
                                    </span>
                                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-semibold text-text-on-nav">
                                      {t(locale, "betSlip.normal.incompatibleEvent")}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={t(locale, "betSlip.normal.removeSelection")}
                                      onClick={() => removeSelection(sel.id)}
                                      className="relative z-10 shrink-0 cursor-pointer border-0 bg-transparent p-0 text-text-on-nav transition-colors hover:text-text-on-nav/80"
                                    >
                                      <IconX className="size-3.5" stroke={2} aria-hidden />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="mt-2 flex items-center gap-2">
                                    <span
                                      className={cn(
                                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold tabular-nums",
                                        sel.trend === "down"
                                          ? "bg-live/15 text-live"
                                          : sel.trend === "up"
                                            ? "bg-accent-cta/15 text-accent-cta"
                                            : isTicket
                                              ? "bg-border-list text-nav-mid"
                                              : "border border-border-list bg-surface-main text-nav-mid",
                                      )}
                                    >
                                      {formatDisplayOdds(sel.odds)}
                                    </span>
                                    <span className="text-xs text-nav-mid">
                                      1X2: {t(locale, sel.outcomeLabelKey)}
                                    </span>
                                  </div>
                                )}
                                {isSinglesMode ? (
                                  <div className="mt-2.5 flex flex-col gap-1.5">
                                    <span className="text-xs text-nav-mid">
                                      {t(locale, "betSlip.normal.betOnThisEvent")}
                                    </span>
                                    <div className="flex h-6 items-center overflow-hidden rounded-md border border-odds-cell-border bg-surface-main">
                                      <SbTooltip content={t(locale, "betSlip.normal.stakeUnder")}>
                                        <button
                                          type="button"
                                          aria-label={t(locale, "betSlip.normal.decreaseStake")}
                                          onClick={() =>
                                            setPerEventStakes((prev) => ({
                                              ...prev,
                                              [sel.id]: Math.max(10, (prev[sel.id] ?? 1610) - 50),
                                            }))
                                          }
                                          className="flex size-6 shrink-0 cursor-pointer items-center justify-center border-0 border-r border-odds-cell-border bg-surface-main text-nav-mid transition-colors hover:bg-sidebar-menu-section-band"
                                        >
                                          <IconMinus className="size-3" stroke={2} aria-hidden />
                                        </button>
                                      </SbTooltip>
                                      <input
                                        type="number"
                                        min={1}
                                        value={perEventStakes[sel.id] ?? 1610}
                                        onChange={(e) => {
                                          const next = Number(e.target.value);
                                          setPerEventStakes((prev) => ({
                                            ...prev,
                                            [sel.id]:
                                              Number.isFinite(next) && next >= 0 ? next : 0,
                                          }));
                                        }}
                                        aria-label={t(locale, "betSlip.normal.betOnThisEvent")}
                                        className="h-full w-full min-w-0 border-0 bg-transparent text-center text-sm text-nav-mid tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                      />
                                      <SbTooltip content={t(locale, "betSlip.normal.stakeOver")}>
                                        <button
                                          type="button"
                                          aria-label={t(locale, "betSlip.normal.increaseStake")}
                                          onClick={() =>
                                            setPerEventStakes((prev) => ({
                                              ...prev,
                                              [sel.id]: (prev[sel.id] ?? 1610) + 50,
                                            }))
                                          }
                                          className="flex size-6 shrink-0 cursor-pointer items-center justify-center border-0 border-l border-odds-cell-border bg-surface-main text-nav-mid transition-colors hover:bg-sidebar-menu-section-band"
                                        >
                                          <IconPlus className="size-3" stroke={2} aria-hidden />
                                        </button>
                                      </SbTooltip>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 pt-0.5 text-sm font-semibold text-nav-mid">
                                      <span>{t(locale, "betSlip.normal.potentialWinnings")}</span>
                                      <span className="tabular-nums">
                                        {Number(
                                          ((perEventStakes[sel.id] ?? 1610) * sel.odds).toFixed(2),
                                        )}{" "}
                                        INR
                                      </span>
                                    </div>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                    <SmoothCollapse open={hasTicket && !isSinglesMode}>
                      <div
                        data-ui="bet-slip-accumulator-booster"
                        className="relative bg-booster-bg p-2.5 text-xs text-text-primary"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2 -left-2 z-20 size-4 rounded-full bg-border-list"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2 -right-2 z-20 size-4 rounded-full bg-border-list"
                        />
                        <div className="flex items-center gap-1.5">
                          <IconBolt
                            className="size-3.5 shrink-0 fill-accent-cta text-accent-cta"
                            aria-hidden
                          />
                          <span className="font-semibold text-text-primary">
                            {t(locale, "betSlip.normal.accumulatorBoosterTitle")}
                          </span>
                          <SbTooltip
                            content={
                              <span className="flex flex-col gap-2 text-left leading-snug">
                                <span>{t(locale, "betSlip.normal.accumulatorBoosterInfo1")}</span>
                                <span>{t(locale, "betSlip.normal.accumulatorBoosterInfo2")}</span>
                              </span>
                            }
                            side="top"
                          >
                            <button
                              type="button"
                              aria-label={t(locale, "betSlip.normal.accumulatorBoosterTitle")}
                              className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-scrollbar-thumb-hover transition-colors hover:text-text-primary"
                            >
                              <IconInfoCircleFilled className="size-3.5 shrink-0" aria-hidden />
                            </button>
                          </SbTooltip>
                          {selections.length >= 4 && !boosterDismissed ? (
                            <button
                              type="button"
                              aria-label={t(locale, "betSlip.normal.deleteSelection")}
                              onClick={() => setBoosterDismissed(true)}
                              className="ml-auto inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-muted transition-colors hover:text-live"
                            >
                              <IconX className="size-3.5" stroke={2} aria-hidden />
                            </button>
                          ) : null}
                        </div>
                        {selections.length >= 4 && !boosterDismissed ? (
                          <div className="mt-2 flex items-center gap-2">
                            <span className="inline-flex items-center rounded-full bg-accent-cta px-3 py-0.5 text-sm font-semibold text-text-on-nav tabular-nums">
                              1.01
                            </span>
                            <span className="text-sm text-nav-mid">
                              {t(locale, "betSlip.normal.accumulatorBoosterOdds")}
                            </span>
                          </div>
                        ) : (
                          <p className="mt-1 mb-0 leading-snug text-text-primary">
                            {t(locale, "betSlip.normal.accumulatorBoosterBody")}
                          </p>
                        )}
                      </div>
                    </SmoothCollapse>
                  </div>
                </SmoothCollapse>

                <SmoothCollapse open={renderedSelections.length === 0}>
                  <div className="mt-2 rounded-md bg-surface-main px-3 py-5">
                    <p className="m-0 text-center text-sm leading-snug text-balance text-text-primary">
                      {t(locale, "betSlip.normal.emptyReference")}
                    </p>
                  </div>
                </SmoothCollapse>

                {emptyChrome ? (
                  <SmoothCollapse open={showEmbeddedFavoriteBet}>
                    <div className="mt-2">{emptyChrome}</div>
                  </SmoothCollapse>
                ) : null}

                <SmoothCollapse open={selections.length > 0}>
                  <div className="flex flex-col gap-2 pt-2">
                    <div className="flex items-center gap-1">
                      <div className="min-w-0 flex-1">
                        <SbScrollSelect
                          key={isTicket ? "ticket-multi" : "ticket-single"}
                          locale={locale}
                          name="bet-type"
                          options={isTicket ? MULTI_BET_TYPE_OPTIONS : BET_TYPE_OPTIONS}
                          defaultOptionId={isTicket ? multiBetType : "single"}
                          ariaLabel={t(locale, "betSlip.normal.betTypeSingle")}
                          searchable={false}
                          onValueChange={(id) => {
                            if (isTicket) setMultiBetType(id);
                          }}
                        />
                      </div>
                      <SbTooltip
                        content={t(locale, "betSlip.normal.clearAll")}
                        side="top"
                        align="end"
                      >
                        <button
                          ref={clearSlipTriggerRef}
                          type="button"
                          onClick={() => setClearConfirmOpen(true)}
                          aria-label={t(locale, "betSlip.normal.clearAll")}
                          className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-sidebar-row-active text-nav-mid transition-colors hover:bg-sidebar-row-hover"
                        >
                          <IconTrash className="size-3.5" stroke={1.75} aria-hidden />
                        </button>
                      </SbTooltip>
                    </div>

                    <div className="relative flex flex-col gap-2">
                      {baselinePhase !== "closed" ? (
                        <BaselineOddsPanel
                          locale={locale}
                          open={baselineOpen}
                          oddsValue={baselineOdds}
                          cancelOnScoreChange={cancelOnScoreChange}
                          onOddsValueChange={setBaselineOdds}
                          onCancelOnScoreChange={setCancelOnScoreChange}
                          onClose={closeBaseline}
                          onExited={() => setBaselinePhase("closed")}
                          onSave={closeBaseline}
                          onClearSlip={() => setClearConfirmOpen(true)}
                          className="absolute inset-x-0 top-0 z-10"
                        />
                      ) : null}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm text-nav-mid">
                          {t(locale, "betSlip.normal.overallOdds")}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-semibold text-nav-mid tabular-nums">
                            {isSinglesMode
                              ? t(locale, "match.normal.oddsEmpty")
                              : formatDisplayOdds(totalOdds)}
                          </span>
                          {!isSinglesMode ? (
                            <SbTooltip content={t(locale, "betSlip.normal.settings")}>
                              <button
                                type="button"
                                onClick={toggleBaseline}
                                aria-expanded={baselineOpen}
                                aria-label={t(locale, "betSlip.normal.settings")}
                                className="flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-sidebar-row-active text-nav-mid transition-colors hover:bg-sidebar-row-hover"
                              >
                                <CouponSettingsIcon className="size-3" />
                              </button>
                            </SbTooltip>
                          ) : null}
                        </div>
                      </div>
                      <div
                        data-ui="bet-slip-stake-divider"
                        className="h-px w-full bg-bet-slip-divider"
                        aria-hidden
                      />
                      <div className="flex flex-col gap-1.5">
                        <span className="text-sm text-nav-mid">
                          {t(locale, "betSlip.normal.stakeAmount")}
                        </span>
                        <div
                          data-ui="bet-slip-stake-band"
                          className="flex flex-col gap-1.5"
                        >
                          {stakePhase !== "closed" ? (
                            <StakeSettingsPanel
                              locale={locale}
                              open={stakeSettingsOpen}
                              stakeStep={stakeStep}
                              quickAmounts={quickAmounts}
                              onStakeStepChange={setStakeStep}
                              onQuickAmountChange={(index, value) => {
                                setQuickAmounts((prev) => {
                                  const next: [string, string, string] = [...prev];
                                  next[index] = value;
                                  return next;
                                });
                              }}
                              onClose={closeStakeSettings}
                              onExited={() => setStakePhase("closed")}
                              onSave={closeStakeSettings}
                            />
                          ) : (
                            <>
                              <div className="flex items-center gap-1.5">
                                <div className="flex h-6 flex-1 items-center overflow-hidden rounded-md border border-bet-slip-divider bg-surface-main">
                                  <SbTooltip content={t(locale, "betSlip.normal.stakeUnder")}>
                                    <button
                                      type="button"
                                      aria-label={t(locale, "betSlip.normal.decreaseStake")}
                                      onClick={() =>
                                        setStake((prev) =>
                                          Math.max(10, prev - parsedStakeStep),
                                        )
                                      }
                                      className="flex size-6 shrink-0 cursor-pointer items-center justify-center border-0 border-r border-bet-slip-divider bg-surface-main text-nav-mid transition-colors hover:bg-sidebar-menu-section-band"
                                    >
                                      <IconMinus className="size-3" stroke={2} aria-hidden />
                                    </button>
                                  </SbTooltip>
                                  <input
                                    type="number"
                                    min={1}
                                    value={stake}
                                    onChange={(e) => {
                                      const next = Number(e.target.value);
                                      setStake(Number.isFinite(next) && next >= 0 ? next : 0);
                                    }}
                                    aria-label={t(locale, "betSlip.normal.stakeAmount")}
                                    className="h-full w-full min-w-0 border-0 bg-transparent text-center text-sm text-nav-mid tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                  />
                                  <SbTooltip content={t(locale, "betSlip.normal.stakeOver")}>
                                    <button
                                      type="button"
                                      aria-label={t(locale, "betSlip.normal.increaseStake")}
                                      onClick={() => setStake((prev) => prev + parsedStakeStep)}
                                      className="flex size-6 shrink-0 cursor-pointer items-center justify-center border-0 border-l border-bet-slip-divider bg-surface-main text-nav-mid transition-colors hover:bg-sidebar-menu-section-band"
                                    >
                                      <IconPlus className="size-3" stroke={2} aria-hidden />
                                    </button>
                                  </SbTooltip>
                                </div>
                                <SbTooltip content={t(locale, "betSlip.normal.settings")}>
                                  <button
                                    type="button"
                                    onClick={toggleStakeSettings}
                                    aria-expanded={stakeSettingsOpen}
                                    aria-label={t(locale, "betSlip.normal.settings")}
                                    className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-sidebar-row-active text-nav-mid transition-colors hover:bg-sidebar-row-hover"
                                  >
                                    <CouponSettingsIcon className="size-3.5" />
                                  </button>
                                </SbTooltip>
                              </div>
                              <div className="grid grid-cols-3 gap-1.5">
                                {parsedQuickAmounts.map((chip, index) => (
                                  <button
                                    key={`quick-chip-${index}`}
                                    type="button"
                                    onClick={() => setStake((prev) => prev + chip)}
                                    className="h-6 cursor-pointer rounded-md border-0 bg-sidebar-row-active text-sm font-medium text-nav-mid tabular-nums transition-colors hover:bg-sidebar-row-hover"
                                  >
                                    +{chip}
                                  </button>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {stakePhase === "closed" ? (
                        <>
                          <div
                            data-ui="bet-slip-stake-divider"
                            className="h-px w-full bg-bet-slip-divider"
                            aria-hidden
                          />

                          <div className="flex items-center justify-between gap-2 text-sm text-nav-mid">
                            <span>{t(locale, "betSlip.normal.maximumStake")}</span>
                            <button
                              type="button"
                              onClick={() => setStake(1610)}
                              className="cursor-pointer border-0 border-b border-dashed border-nav-mid bg-transparent p-0 text-sm text-nav-mid tabular-nums"
                            >
                              {t(locale, "betSlip.normal.maxStakeValue")}
                            </button>
                          </div>
                        </>
                      ) : null}

                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-nav-mid">
                          {t(locale, "betSlip.normal.whenOddsChange")}
                        </span>
                        <SbScrollSelect
                          locale={locale}
                          name="odds-policy"
                          options={ODDS_POLICY_OPTIONS}
                          defaultOptionId="increase"
                          ariaLabel={t(locale, "betSlip.normal.whenOddsChange")}
                          searchable={false}
                          className="[&_[role=combobox]]:h-control [&_[role=combobox]]:py-0"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          aria-expanded={promoOpen}
                          onClick={() => setPromoOpen((prev) => !prev)}
                          className="flex h-8 w-full cursor-pointer items-center justify-between rounded-md border border-border-list bg-surface-main px-2.5 text-sm text-text-muted"
                        >
                          <span>{t(locale, "betSlip.normal.promoCode")}</span>
                          <IconChevronDown
                            className={cn(
                              "size-4 text-nav-mid transition-transform",
                              promoOpen && "rotate-180",
                            )}
                            stroke={2}
                            aria-hidden
                          />
                        </button>
                        {promoOpen ? (
                          <input
                            type="text"
                            value={promoCode}
                            onChange={(e) => setPromoCode(e.target.value)}
                            placeholder={t(locale, "betSlip.normal.promoCode")}
                            className="h-8 w-full rounded-md border border-border-list bg-surface-main px-2.5 text-sm text-nav-mid outline-none focus-visible:border-nav-mid"
                          />
                        ) : null}
                      </div>
                    </div>
                  </div>
                </SmoothCollapse>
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
                <div className="flex min-h-[8.75rem] flex-col items-center justify-center rounded-md bg-surface-main p-3">
                  <p className="m-0 px-1 text-center text-md leading-snug text-balance text-text-primary">
                    {t(locale, "betSlip.normal.myBetsEmpty")}
                  </p>
                </div>
              </div>
            </SbScrollArea>
          )}
          <div className="flex shrink-0 flex-col px-2 pt-1 pb-2">
            <SmoothCollapse
              open={
                selections.length > 0 &&
                !isSinglesMode &&
                settings.potentialWinnings &&
                stakePhase === "closed"
              }
            >
              <div className="mb-2 flex items-center justify-between gap-2 border-t border-border-subtle/25 pt-1.5 text-sm font-semibold text-nav-mid">
                <span>{t(locale, "betSlip.normal.potentialWinnings")}</span>
                <span className="tabular-nums">{potentialWinnings} INR</span>
              </div>
            </SmoothCollapse>
            {registrationFooter}
          </div>
          {settingsPhase !== "closed" ? (
            <SbPopoverCard
              data-ui="bet-slip-settings-panel"
              open={settingsOpen}
              onExited={() => setSettingsPhase("closed")}
              title={t(locale, "betSlip.normal.settingsTitle")}
              onClose={closeSettings}
              closeLabel={t(locale, "betSlip.normal.settingsClose")}
              className="absolute inset-x-2 top-2 z-20"
              footer={
                <SbButton
                  type="button"
                  variant="secondary"
                  className="min-w-0 flex-1"
                  onClick={closeSettings}
                >
                  {t(locale, "betSlip.normal.save")}
                </SbButton>
              }
            >
              <div className="mt-2 flex flex-col gap-1.5">
                {settingOptions.map(({ key, labelKey }) => (
                  <SbCheckbox
                    key={key}
                    checked={settings[key]}
                    onChange={() => toggleSetting(key)}
                  >
                    {t(locale, labelKey)}
                  </SbCheckbox>
                ))}
              </div>
            </SbPopoverCard>
          ) : null}
        </div>
      </div>
      {effectiveTab === "slip" ? (
        <div className="shrink-0">
          <BetSlipSaveLoad locale={locale} />
        </div>
      ) : null}
      <ClearBetSlipDialog
        locale={locale}
        open={clearConfirmOpen}
        returnFocusRef={clearSlipTriggerRef}
        onCancel={() => {
          setClearConfirmOpen(false);
          queueMicrotask(() => clearSlipTriggerRef.current?.focus({ preventScroll: true }));
        }}
        onConfirm={() => {
          clearAll();
          setClearConfirmOpen(false);
          queueMicrotask(() => clearSlipTriggerRef.current?.focus({ preventScroll: true }));
        }}
      />
    </section>
  );
}