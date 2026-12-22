"use client";

import { useEffect, useState } from "react";
import {
  IconChevronDown,
  IconChevronsDown,
  IconChevronsUp,
  IconChevronUp,
  IconInfoCircleFilled,
  IconLockFilled,
  IconPinFilled,
  IconSearch,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { cn } from "@/lib/cn";
import { formatDisplayOdds } from "@/lib/format-display-odds";
import { t } from "@/lib/i18n";
import { safeGetItem, safeSetItem } from "@/lib/safe-storage";
import type { Locale, SportEvent } from "@/types/sportbook";

type DrawerOutcome = {
  id: string;
  label: string;
  odds: number;
  highlighted?: boolean;
  locked?: boolean;
};

type DrawerMarketGroup = {
  id: string;
  title: string;
  category: "main" | "innings";
  columns?: 2 | 3;
  hasInfo?: boolean;
  outcomes: DrawerOutcome[];
};

const CORE_MARKETS: DrawerMarketGroup[] = [
  {
    id: "1x2",
    title: "1X2",
    category: "main",
    columns: 3,
    hasInfo: true,
    outcomes: [
      { id: "w1", label: "W1", odds: 1.28 },
      { id: "x", label: "X", odds: 50 },
      { id: "w2", label: "W2", odds: 3.81 },
    ],
  },
  {
    id: "double-chance",
    title: "Double Chance",
    category: "main",
    columns: 3,
    outcomes: [
      { id: "1x", label: "1X", odds: 1.264 },
      { id: "12", label: "12", odds: 1.001 },
      { id: "2x", label: "2X", odds: 3.68 },
    ],
  },
  {
    id: "team-wins",
    title: "Team Wins",
    category: "main",
    columns: 2,
    outcomes: [
      { id: "tw-1", label: "W1", odds: 1.275 },
      { id: "tw-2", label: "W2", odds: 3.8 },
    ],
  },
  {
    id: "total-runs-2",
    title: "Total Runs 2",
    category: "innings",
    columns: 2,
    hasInfo: true,
    outcomes: [
      { id: "tr2-25o", label: "First 25 Overs Over 126.5", odds: 2.056 },
      { id: "tr2-25u", label: "First 25 Overs Under 126.5", odds: 1.715 },
      { id: "tr2-30o", label: "First 30 Overs Over 152.5", odds: 1.73 },
      { id: "tr2-30u", label: "First 30 Overs Under 152.5", odds: 2.035 },
      { id: "tr2-35o", label: "First 35 Overs Over 182.5", odds: 1.87 },
      { id: "tr2-35u", label: "First 35 Overs Under 182.5", odds: 1.87 },
    ],
  },
  {
    id: "total-1",
    title: "Total 1",
    category: "main",
    columns: 2,
    outcomes: [
      { id: "t1-o", label: "288.5 Over", odds: 1.95 },
      { id: "t1-u", label: "288.5 Under", odds: 1.8 },
    ],
  },
  {
    id: "total-2",
    title: "Total 2",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "t2-272o", label: "272.5 Over", odds: 1.365 },
      { id: "t2-272u", label: "272.5 Under", odds: 2.975 },
      { id: "t2-292o", label: "292.5 Over", odds: 1.765, highlighted: true },
      { id: "t2-292u", label: "292.5 Under", odds: 1.99, highlighted: true },
    ],
  },
  {
    id: "total-runs-2-eo",
    title: "Total Runs 2 Even/Odd",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "eo-25e", label: "First 25 Overs Even", odds: 1.9 },
      { id: "eo-25o", label: "First 25 Overs Odd", odds: 1.9 },
      { id: "eo-30e", label: "First 30 Overs Even", odds: 1.9 },
      { id: "eo-30o", label: "First 30 Overs Odd", odds: 1.9 },
    ],
  },
  {
    id: "draw",
    title: "Draw",
    category: "main",
    columns: 2,
    outcomes: [
      { id: "draw-yes", label: "Yes", odds: 50 },
      { id: "draw-no", label: "No", odds: 1.001 },
    ],
  },
  {
    id: "super-over",
    title: "Super Over Winner",
    category: "main",
    columns: 2,
    hasInfo: true,
    outcomes: [
      { id: "so-w1", label: "W1", odds: 75 },
      { id: "so-w2", label: "W2", odds: 75 },
    ],
  },
];

const QUICK_EVENTS_MARKETS: DrawerMarketGroup[] = [
  {
    id: "qe-over-runs",
    title: "Over, Total Runs Team 1. Quick events",
    category: "innings",
    columns: 2,
    hasInfo: true,
    outcomes: [
      { id: "qe-o35", label: "25 - Over, Over 3.5", odds: 1.344 },
      { id: "qe-u35", label: "25 - Over, Under 3.5", odds: 2.725 },
      { id: "qe-o55", label: "25 - Over, Over 5.5", odds: 1.95, highlighted: true },
      { id: "qe-u55", label: "25 - Over, Under 5.5", odds: 1.795, highlighted: true },
    ],
  },
  {
    id: "qe-delivery",
    title: "Over, Delivery, Total Runs Team 1. Quick events",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "qe-d1o", label: "25 - Over, 1 - Delivery, Over 0.5", odds: 1.64 },
      { id: "qe-d1u", label: "25 - Over, 1 - Delivery, Under 0.5", odds: 2.08 },
      { id: "qe-d2o", label: "25 - Over, 2 - Delivery, Over 3.5", odds: 6.2 },
      { id: "qe-d2u", label: "25 - Over, 2 - Delivery, Under 3.5", odds: 1.08 },
    ],
  },
  {
    id: "qe-extras",
    title: "Team 1, Extras In Over. Quick events",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "qe-ex-y", label: "Extras In Over 26 - Yes", odds: 4 },
      { id: "qe-ex-n", label: "Extras In Over 26 - No", odds: 1.195 },
    ],
  },
  {
    id: "qe-each-over",
    title: "Overs Interval. Team 1 Total Runs In Each Over. Quick events",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "qe-eo-o", label: "Overs 25-26. Over 3.5 - Yes", odds: 2.025 },
      { id: "qe-eo-u", label: "Overs 25-26. Under 3.5 - Yes", odds: 5.83 },
    ],
  },
  {
    id: "qe-eo",
    title: "Over, Total Runs Team 1 Even/Odd. Quick events",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "qe-e", label: "26 - Over, Even", odds: 1.9 },
      { id: "qe-o", label: "26 - Over, Odd", odds: 1.9 },
    ],
  },
  {
    id: "qe-interval",
    title: "Overs Interval. Team 1 Total Runs In Interval. Quick events",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "qe-int-o", label: "Overs 25-26. Over 11.5", odds: 1.85 },
      { id: "qe-int-u", label: "Overs 25-26. Under 11.5", odds: 1.85 },
    ],
  },
  {
    id: "qe-comparison",
    title: "Team 1, Totals in Overs, Comparison. Quick events",
    category: "innings",
    columns: 3,
    outcomes: [
      { id: "qe-c1", label: "Over 26 > Over 27", odds: 2.1 },
      { id: "qe-cx", label: "Over 26 = Over 27", odds: 7.5 },
      { id: "qe-c2", label: "Over 26 < Over 27", odds: 1.95 },
    ],
  },
  {
    id: "qe-3way",
    title: "Team 1 Total Runs In Over (3Way). Quick events",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "qe-3w-o9", label: "Over 26, Over 9", odds: 4.6 },
      { id: "qe-3w-e0", label: "Over 26, Exactly 0", odds: 19.5 },
    ],
  },
  {
    id: "qe-in-overs",
    title: "Overs Interval. Team 1 Total Runs In Overs. Quick events",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "qe-io-1", label: "Over 26 - TO 4.5, And Over 27 - TU 4.5", odds: 3.43 },
      { id: "qe-io-2", label: "Over 26 - TU 4.5, And Over 27 - TO 4.5", odds: 2.925 },
    ],
  },
];

const STATS_MARKETS: DrawerMarketGroup[] = [
  {
    id: "stats-dismissal-2way",
    title: "Team 1, Method Of Next Batsman Dismissal (2Way). Stats",
    category: "innings",
    columns: 2,
    hasInfo: true,
    outcomes: [
      { id: "st-d2y", label: "Caught, Wicket 4 - Yes", odds: 1.38 },
      { id: "st-d2n", label: "Caught, Wicket 4 - No", odds: 2.8 },
    ],
  },
  {
    id: "stats-dismissal-6way",
    title: "Team 1, Method Of Next Batsman Dismissal (6Way). Stats",
    category: "innings",
    columns: 2,
    outcomes: [
      { id: "st-c", label: "Caught, Wicket 4", odds: 1.38 },
      { id: "st-ro", label: "Run Out, Wicket 4", odds: 26 },
      { id: "st-st", label: "Stumped, Wicket 4", odds: 26 },
      { id: "st-lbw", label: "Leg Before Wicket, Wicket 4", odds: 8.8 },
    ],
  },
  {
    id: "stats-next-wicket",
    title: "Team 1, When Will Next Wicket Fall. Stats",
    category: "innings",
    columns: 2,
    hasInfo: true,
    outcomes: [
      { id: "st-nw-o", label: "Runs At Fall Of Wicket 4 Over 151.5", odds: 1.704 },
      { id: "st-nw-u", label: "Runs At Fall Of Wicket 4 Under 151.5", odds: 2 },
    ],
  },
  {
    id: "stats-extras-eo",
    title: "Total Extras - Even/Odd. Stats",
    category: "main",
    columns: 2,
    outcomes: [
      { id: "st-ee", label: "Even", odds: 1.9 },
      { id: "st-eo", label: "Odd", odds: 1.9 },
    ],
  },
  {
    id: "stats-fours-eo",
    title: "Total 4's - Even/Odd. Stats",
    category: "main",
    columns: 2,
    outcomes: [
      { id: "st-4e", label: "Even", odds: 1.9 },
      { id: "st-4o", label: "Odd", odds: 1.9 },
    ],
  },
];

type MarketTab = "all" | "main" | "innings";

type EventMarketsDrawerProps = {
  locale: Locale;
  event: SportEvent;
  hideSubSections?: boolean;
};

const STORAGE_KEY = "sb_markets_drawer_state_v1";

type PersistedDrawerState = {
  collapsedGroups: Record<string, boolean>;
  pinnedGroups: string[];
  quickEventsOpen: boolean;
  statsOpen: boolean;
};

function readPersistedDrawerState(): PersistedDrawerState {
  if (typeof window === "undefined") {
    return {
      collapsedGroups: {},
      pinnedGroups: [],
      quickEventsOpen: false,
      statsOpen: false,
    };
  }
  try {
    const raw = safeGetItem(STORAGE_KEY);
    if (!raw) {
      return {
        collapsedGroups: {},
        pinnedGroups: [],
        quickEventsOpen: false,
        statsOpen: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedDrawerState>;
    return {
      collapsedGroups: parsed.collapsedGroups ?? {},
      pinnedGroups: Array.isArray(parsed.pinnedGroups) ? parsed.pinnedGroups : [],
      quickEventsOpen: Boolean(parsed.quickEventsOpen),
      statsOpen: Boolean(parsed.statsOpen),
    };
  } catch {
    return {
      collapsedGroups: {},
      pinnedGroups: [],
      quickEventsOpen: false,
      statsOpen: false,
    };
  }
}

export function EventMarketsDrawer({
  locale,
  event,
  hideSubSections = false,
}: EventMarketsDrawerProps) {
  const { addSelection, selections } = useBetSlip();
  const [activeTab, setActiveTab] = useState<MarketTab>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>(
    () => readPersistedDrawerState().collapsedGroups,
  );
  const [pinnedGroups, setPinnedGroups] = useState<string[]>(
    () => readPersistedDrawerState().pinnedGroups,
  );
  const [quickEventsOpen, setQuickEventsOpen] = useState<boolean>(
    () => readPersistedDrawerState().quickEventsOpen,
  );
  const [statsOpen, setStatsOpen] = useState<boolean>(
    () => readPersistedDrawerState().statsOpen,
  );

  useEffect(() => {
    try {
      const payload: PersistedDrawerState = {
        collapsedGroups,
        pinnedGroups,
        quickEventsOpen,
        statsOpen,
      };
      safeSetItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [collapsedGroups, pinnedGroups, quickEventsOpen, statsOpen]);

  const allCollapsed =
    CORE_MARKETS.every((g) => collapsedGroups[g.id]) &&
    !quickEventsOpen &&
    !statsOpen;

  const toggleGroupCollapse = (id: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const togglePinGroup = (id: string) => {
    setPinnedGroups((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [id, ...prev],
    );
  };

  const handleToggleAll = () => {
    const next = !allCollapsed;
    const map: Record<string, boolean> = {};
    for (const g of CORE_MARKETS) map[g.id] = next;
    for (const g of QUICK_EVENTS_MARKETS) map[g.id] = next;
    for (const g of STATS_MARKETS) map[g.id] = next;
    setCollapsedGroups(map);
    setQuickEventsOpen(!next);
    setStatsOpen(!next);
  };

  const filterGroups = (groups: DrawerMarketGroup[]) => {
    const q = searchQuery.trim().toLowerCase();
    return [...groups]
      .filter((g) => (activeTab === "all" ? true : g.category === activeTab))
      .filter((g) =>
        !q
          ? true
          : g.title.toLowerCase().includes(q) ||
          g.outcomes.some((o) => o.label.toLowerCase().includes(q)),
      )
      .sort((a, b) => {
        const aPin = pinnedGroups.includes(a.id);
        const bPin = pinnedGroups.includes(b.id);
        if (aPin === bPin) return 0;
        return aPin ? -1 : 1;
      });
  };

  const renderMarketCard = (group: DrawerMarketGroup) => {
    const isCollapsed = Boolean(collapsedGroups[group.id]);
    const isPinned = pinnedGroups.includes(group.id);
    const colsClass = group.columns === 3 ? "grid-cols-3" : "grid-cols-2";

    return (
      <div
        key={group.id}
        className="overflow-hidden rounded-lg bg-champ-head"
      >
        <div className="flex h-8 items-center justify-between gap-2 px-2.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => togglePinGroup(group.id)}
              aria-label={t(locale, "match.normal.pin")}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 transition-colors",
                isPinned
                  ? "text-nav-mid"
                  : "text-scrollbar-thumb-hover hover:text-nav-mid",
              )}
            >
              <IconPinFilled
                className={cn("size-3.5 transition-transform", isPinned && "-rotate-90")}
                aria-hidden
              />
            </button>
            <span className="truncate text-sm font-medium text-text-primary">
              {group.title}
            </span>
            {group.hasInfo ? (
              <IconInfoCircleFilled
                className="size-3.5 shrink-0 text-scrollbar-thumb-hover"
                aria-hidden
              />
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => toggleGroupCollapse(group.id)}
            aria-expanded={!isCollapsed}
            className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-nav-mid"
          >
            {isCollapsed ? (
              <IconChevronDown className="size-4" stroke={2} aria-hidden />
            ) : (
              <IconChevronUp className="size-4" stroke={2} aria-hidden />
            )}
          </button>
        </div>
        {!isCollapsed ? (
          <div className={cn("grid gap-1 px-1 pb-1", colsClass)}>
            {group.outcomes.map((outcome) => {
              const selId = `${event.id}-${group.id}-${outcome.id}`;
              const isSelected = selections.some((s) => s.id === selId);
              return (
                <button
                  key={outcome.id}
                  type="button"
                  disabled={outcome.locked}
                  aria-pressed={isSelected}
                  onClick={() => {
                    if (outcome.locked) return;
                    addSelection({
                      id: selId,
                      eventId: event.id,
                      homeNameKey: event.home.nameKey,
                      awayNameKey: event.away.nameKey,
                      outcomeLabelKey: "outcome.normal.w1",
                      odds: outcome.odds,
                      isLive: event.isLive,
                      scoreText: event.scoreText
                        ? `${event.scoreText.home}`
                        : undefined,
                    });
                  }}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-md border-0 px-2.5 py-1.5 text-sm transition-colors",
                    outcome.locked
                      ? "cursor-not-allowed bg-surface-main/75 text-scrollbar-thumb-hover"
                      : isSelected
                        ? "cursor-pointer bg-market-toggle-hover text-odds-value"
                        : outcome.highlighted
                          ? "cursor-pointer bg-market-highlight hover:bg-market-toggle-hover"
                          : "cursor-pointer bg-surface-main hover:bg-market-toggle-hover",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex min-w-0 items-center gap-1.5 text-left",
                      outcome.locked
                        ? "text-scrollbar-thumb-hover"
                        : "text-text-primary",
                    )}
                  >
                    {outcome.locked ? (
                      <IconLockFilled
                        className="size-3.5 shrink-0 text-scrollbar-thumb-hover"
                        aria-hidden
                      />
                    ) : null}
                    <span className="truncate">{outcome.label}</span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 tabular-nums",
                      outcome.locked
                        ? "font-medium text-scrollbar-thumb-hover"
                        : "font-semibold text-odds-value",
                    )}
                  >
                    {formatDisplayOdds(outcome.odds)}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  };

  const renderColumns = (groups: DrawerMarketGroup[], extraClass?: string) => {
    if (groups.length <= 1) {
      return (
        <div className={cn("flex flex-col gap-2", extraClass)}>
          {groups.map(renderMarketCard)}
        </div>
      );
    }
    const left = groups.filter((_, i) => i % 2 === 0);
    const right = groups.filter((_, i) => i % 2 === 1);
    return (
      <div className={cn("grid grid-cols-1 items-start gap-2 lg:grid-cols-2", extraClass)}>
        <div className="flex flex-col gap-2">{left.map(renderMarketCard)}</div>
        <div className="flex flex-col gap-2">{right.map(renderMarketCard)}</div>
      </div>
    );
  };

  const visibleCore = filterGroups(CORE_MARKETS);
  const visibleQuick = filterGroups(QUICK_EVENTS_MARKETS);
  const visibleStats = filterGroups(STATS_MARKETS);

  const mainCount = CORE_MARKETS.filter((g) => g.category === "main").length;
  const inningsCount = CORE_MARKETS.filter((g) => g.category === "innings").length;

  return (
    <div
      data-ui="match-markets-drawer"
      className="border-b border-border-list bg-border-list"
    >
      <div className="flex min-h-[2.5rem] items-stretch justify-between gap-2 bg-nav-mid pl-3 pr-0 text-text-on-nav border-black/50 border-t-1">
          <div className="flex items-start gap-4">
            {(
              [
                {
                  id: "all" as const,
                  label: `${t(locale, "match.normal.allMarketsTab")} (${CORE_MARKETS.length})`,
                },
                {
                  id: "main" as const,
                  label: `${t(locale, "match.normal.mainMarketsTab")} (${mainCount})`,
                },
                {
                  id: "innings" as const,
                  label: `${t(locale, "match.normal.inningsTab")} (${inningsCount})`,
                },
              ]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "cursor-pointer border-0 border-b-2 bg-transparent py-2 text-md font-medium transition-colors",
                  activeTab === tab.id
                    ? "border-accent-cta text-text-on-nav"
                    : "border-transparent text-nav-toggle-text hover:text-text-on-nav",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex items-stretch">
            <div className="flex items-center gap-2 pr-2.5">
              {searchOpen ? (
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(locale, "match.normal.searchMarketsPlaceholder")}
                  className="h-6 w-40 rounded border-0 bg-surface-main px-2 text-sm text-text-primary outline-none"
                />
              ) : null}
              <button
                type="button"
                aria-label={t(locale, "match.normal.searchMarketsPlaceholder")}
                onClick={() => setSearchOpen((prev) => !prev)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-page/50 text-text-on-nav transition-colors hover:bg-page/75"
              >
                <IconSearch className="size-4" stroke={2} aria-hidden />
              </button>
            </div>
            <SbTooltip
              content={
                allCollapsed
                  ? t(locale, "match.normal.expandAllMarkets")
                  : t(locale, "match.normal.collapseAllMarkets")
              }
            >
              <button
                type="button"
                aria-label={
                  allCollapsed
                    ? t(locale, "match.normal.expandAllMarkets")
                    : t(locale, "match.normal.collapseAllMarkets")
                }
                onClick={handleToggleAll}
                className="inline-flex w-10 cursor-pointer items-center justify-center border-0 border-l border-dashboard-chrome-fg/15 bg-transparent text-text-on-nav transition-colors hover:bg-button-primary-hover"
              >
                {allCollapsed ? (
                  <IconChevronsDown className="size-5" stroke={2} aria-hidden />
                ) : (
                  <IconChevronsUp className="size-5" stroke={2} aria-hidden />
                )}
              </button>
            </SbTooltip>
          </div>
        </div>

      <div className="flex flex-col gap-2.5 p-2.5">
        <SbScrollArea
          type="auto"
          className="max-h-[53.125rem]"
          scrollbarClassName="bg-champ-head"
          thumbClassName="bg-scrollbar-thumb-hover hover:bg-nav-mid"
        >
          {renderColumns(visibleCore)}
        </SbScrollArea>

          {!hideSubSections ? (
            <>
              <div className="overflow-hidden rounded-md">
                <button
                  type="button"
                  aria-expanded={quickEventsOpen}
                  onClick={() => setQuickEventsOpen((prev) => !prev)}
                  className="group flex h-8 w-full cursor-pointer items-center justify-between border-0 bg-nav-mid pl-3 pr-0 text-md font-medium text-text-on-nav transition-colors"
                >
                  <span>{t(locale, "match.normal.subGameQuickEvents")}</span>
                  <span className="flex h-full w-9 items-center justify-center border-l border-dashboard-chrome-fg/15 transition-colors group-hover:bg-button-primary-hover">
                    {quickEventsOpen ? (
                      <IconChevronsUp className="size-4" stroke={2} aria-hidden />
                    ) : (
                      <IconChevronsDown className="size-4" stroke={2} aria-hidden />
                    )}
                  </span>
                </button>
                {quickEventsOpen ? renderColumns(visibleQuick, "pt-2") : null}
              </div>

              <div className="overflow-hidden rounded-md">
                <button
                  type="button"
                  aria-expanded={statsOpen}
                  onClick={() => setStatsOpen((prev) => !prev)}
                  className="group flex h-8 w-full cursor-pointer items-center justify-between border-0 bg-nav-mid pl-3 pr-0 text-md font-medium text-text-on-nav transition-colors"
                >
                  <span>{t(locale, "match.normal.subGameStats")}</span>
                  <span className="flex h-full w-9 items-center justify-center border-l border-dashboard-chrome-fg/15 transition-colors group-hover:bg-button-primary-hover">
                    {statsOpen ? (
                      <IconChevronsUp className="size-4" stroke={2} aria-hidden />
                    ) : (
                      <IconChevronsDown className="size-4" stroke={2} aria-hidden />
                    )}
                  </span>
                </button>
                {statsOpen ? renderColumns(visibleStats, "pt-2") : null}
              </div>
            </>
          ) : null}
      </div>
        </div>
        );
}
