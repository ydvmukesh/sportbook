"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  IconChevronsDown,
  IconChevronsUp,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { BettingOnPlayersView } from "@/components/dashboard/betting-on-players-view";
import { useEventMarketsData } from "@/components/dashboard/event-markets-data-provider";
import { EventMarketsFilterMenu } from "@/components/dashboard/event-markets-filter-menu";
import { EventMarketsModals } from "@/components/dashboard/event-markets-modals";
import { EventMarketsNotificationsMenu } from "@/components/dashboard/event-markets-notifications-menu";
import { EventMarketsPeriodMenu } from "@/components/dashboard/event-markets-period-menu";
import { EventMarketsSettingsMenu } from "@/components/dashboard/event-markets-settings-menu";
import { EventMarketsViewModeMenu } from "@/components/dashboard/event-markets-view-mode-menu";
import { MarketGroupCard } from "@/components/dashboard/market-group-card";
import { NoBetsState } from "@/components/dashboard/no-bets-state";
import { EventMarketsDrawerSkeleton } from "@/components/dashboard/live-match-detail-skeleton";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { SbSearchInput } from "@/components/ui/sb-search-input";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  getServerSelectedPeriod,
  getServerSelectedViewMode,
  readMarketsDrawerState,
  readSelectedPeriod,
  readSelectedViewMode,
  subscribeSelectedPeriod,
  subscribeSelectedViewMode,
  writeMarketsDrawerState,
  writeSelectedPeriod,
  writeSelectedViewMode,
  type PersistedMarketsDrawerState,
} from "@/lib/markets-drawer-storage";
import type { DrawerMarketGroup, Locale, SportEvent } from "@/types/sportbook";

type MarketTab =
  | "all"
  | "main"
  | "innings"
  | "overs"
  | "deliveries"
  | "wickets"
  | "players"
  | "teamStats"
  | "popular"
  | "total"
  | "handicap";

type DrawerPeriod = "regular" | "quick" | "stats";

type EventMarketsDrawerProps = {
  locale: Locale;
  event: SportEvent;
  hideSubSections?: boolean;
  variant?: "drawer" | "detail";
  period?: DrawerPeriod;
  onPeriodChange?: (period: DrawerPeriod) => void;
  isLoading?: boolean;
  isPrematch?: boolean;
  forceEmptyMarkets?: boolean;
};

function readPersistedDrawerState(): PersistedMarketsDrawerState {
  if (typeof window === "undefined") {
    return {
      collapsedGroups: {},
      pinnedGroups: [],
      quickEventsOpen: false,
      statsOpen: false,
    };
  }
  return readMarketsDrawerState();
}

export function EventMarketsDrawer({
  locale,
  event,
  hideSubSections = false,
  variant = "drawer",
  period,
  onPeriodChange,
  isLoading = false,
  isPrematch,
  forceEmptyMarkets = false,
}: EventMarketsDrawerProps) {
  const isDetail = variant === "detail";
  const effectivePrematch = isPrematch ?? !event.isLive;
  const {
    betBuilderMarkets: BET_BUILDER_MARKETS,
    coreMarkets: CORE_MARKETS,
    quickEventsMarkets: QUICK_EVENTS_MARKETS,
    statsMarkets: STATS_MARKETS,
    prematchPeriodItems: PREMATCH_PERIOD_ITEMS,
    prematchFilterCategories: PREMATCH_FILTER_CATEGORIES,
  } = useEventMarketsData();
  const { addSelection, toggleBuilderOutcome, clearAll, selections } = useBetSlip();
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
  const [periodOpen, setPeriodOpen] = useState(false);
  const persistedPeriod = useSyncExternalStore(
    subscribeSelectedPeriod,
    readSelectedPeriod,
    getServerSelectedPeriod,
  );
  const selectedPeriod = period ?? persistedPeriod;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [detailColumns, setDetailColumns] = useState<1 | 2>(2);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [prematchPeriodLabel, setPrematchPeriodLabel] = useState("Regular time");
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [toolbarWidth, setToolbarWidth] = useState(1200);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  useEffect(() => {
    const el = toolbarRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      setToolbarWidth(el.clientWidth);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const [viewModeOpen, setViewModeOpen] = useState(false);
  const [pendingViewMode, setPendingViewMode] = useState<
    "list" | "builder" | "players" | null
  >(null);
  const viewMode = useSyncExternalStore(
    subscribeSelectedViewMode,
    readSelectedViewMode,
    getServerSelectedViewMode,
  );
  const [authErrorOpen, setAuthErrorOpen] = useState(false);
  const periodRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const viewModeRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      !periodOpen &&
      !filterMenuOpen &&
      !viewModeOpen &&
      !settingsOpen &&
      !notificationOpen &&
      !authErrorOpen
    ) {
      return;
    }
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (periodOpen && periodRef.current && !periodRef.current.contains(target)) {
        setPeriodOpen(false);
      }
      if (
        filterMenuOpen &&
        filterMenuRef.current &&
        !filterMenuRef.current.contains(target)
      ) {
        setFilterMenuOpen(false);
      }
      if (
        viewModeOpen &&
        viewModeRef.current &&
        !viewModeRef.current.contains(target)
      ) {
        setViewModeOpen(false);
      }
      if (settingsOpen && settingsRef.current && !settingsRef.current.contains(target)) {
        setSettingsOpen(false);
      }
      if (
        notificationOpen &&
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setNotificationOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPeriodOpen(false);
        setFilterMenuOpen(false);
        setViewModeOpen(false);
        setSettingsOpen(false);
        setNotificationOpen(false);
        setAuthErrorOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [periodOpen, filterMenuOpen, viewModeOpen, settingsOpen, notificationOpen, authErrorOpen]);

  useEffect(() => {
    if (periodOpen || filterMenuOpen || viewModeOpen || settingsOpen || notificationOpen) {
      window.dispatchEvent(
        new CustomEvent("sportbook:close-floating-menus", {
          detail: { source: "markets-drawer" },
        }),
      );
    }
  }, [periodOpen, filterMenuOpen, viewModeOpen, settingsOpen, notificationOpen]);

  useEffect(() => {
    const handleCloseFloating = (e: Event) => {
      const custom = e as CustomEvent<{ source?: string }>;
      if (custom.detail?.source !== "markets-drawer") {
        setPeriodOpen(false);
        setFilterMenuOpen(false);
        setViewModeOpen(false);
        setSettingsOpen(false);
        setNotificationOpen(false);
      }
    };
    window.addEventListener("sportbook:close-floating-menus", handleCloseFloating);
    return () =>
      window.removeEventListener("sportbook:close-floating-menus", handleCloseFloating);
  }, []);

  useEffect(() => {
    writeMarketsDrawerState({
      collapsedGroups,
      pinnedGroups,
      quickEventsOpen,
      statsOpen,
    });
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
      .filter((g) => {
        if (isDetail && effectivePrematch && viewMode === "builder") return true;
        if (activeTab === "all") return true;
        if (activeTab === "popular") return g.category === "main";
        if (activeTab === "total") return g.category === "innings";
        if (activeTab === "handicap") {
          return g.id.includes("handicap") || g.title.toLowerCase().includes("handicap");
        }
        if (activeTab === "main" || activeTab === "innings") {
          return g.category === activeTab;
        }
        if (activeTab === "players" || activeTab === "teamStats") {
          return g.statsCategory === activeTab;
        }
        if (activeTab === "wickets" && selectedPeriod === "stats") {
          return g.statsCategory === "wickets";
        }
        return (g.quickCategory ?? "overs") === activeTab;
      })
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

  const selectedIds = new Set(
    selections.flatMap((s) =>
      s.incompatibleOutcomes
        ? [s.id, ...s.incompatibleOutcomes.map((o) => o.id)]
        : [s.id],
    ),
  );

  if (isLoading) {
    return <EventMarketsDrawerSkeleton variant={variant} />;
  }

  const renderMarketCard = (group: DrawerMarketGroup) => (
    <MarketGroupCard
      key={group.id}
      locale={locale}
      group={
        group.id === "1x2"
          ? { ...group, infoTooltip: t(locale, "match.normal.market1x2Info") }
          : group
      }
      eventId={event.id}
      isPinned={pinnedGroups.includes(group.id)}
      isCollapsed={Boolean(collapsedGroups[group.id])}
      selectedIds={selectedIds}
      onTogglePin={togglePinGroup}
      onToggleCollapse={toggleGroupCollapse}
      onSelectOutcome={(groupId, outcome) => {
        const nextSelection = {
          id: `${event.id}-${groupId}-${outcome.id}`,
          eventId: event.id,
          homeNameKey: event.home.nameKey,
          awayNameKey: event.away.nameKey,
          outcomeLabelKey: "outcome.normal.w1",
          odds: outcome.odds,
          isLive: event.isLive,
          scoreText: event.scoreText ? `${event.scoreText.home}` : undefined,
        };
        if (isDetail && effectivePrematch && viewMode === "builder") {
          toggleBuilderOutcome(
            nextSelection,
            `${prematchPeriodLabel}: ${group.title}: ${outcome.label}`,
          );
          return;
        }
        addSelection(nextSelection);
      }}
    />
  );

  const renderColumns = (groups: DrawerMarketGroup[], extraClass?: string) => {
    if (
      (isDetail &&
        (detailColumns === 1 || (effectivePrematch && viewMode === "builder"))) ||
      groups.length <= 1
    ) {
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

  const primarySourceGroups =
    isDetail && effectivePrematch && viewMode === "builder"
      ? BET_BUILDER_MARKETS
      : isDetail && selectedPeriod === "quick"
        ? QUICK_EVENTS_MARKETS
        : isDetail && selectedPeriod === "stats"
          ? STATS_MARKETS
          : CORE_MARKETS;
  const visiblePrimary = filterGroups(primarySourceGroups);
  const visibleQuick = filterGroups(QUICK_EVENTS_MARKETS);
  const visibleStats = filterGroups(STATS_MARKETS);

  const mainCount = primarySourceGroups.filter((g) => g.category === "main").length;
  const inningsCount = primarySourceGroups.filter((g) => g.category === "innings").length;
  const oversCount = primarySourceGroups.filter(
    (g) => (g.quickCategory ?? "overs") === "overs",
  ).length;
  const deliveriesCount = primarySourceGroups.filter(
    (g) => g.quickCategory === "deliveries",
  ).length;
  const wicketsCount = primarySourceGroups.filter(
    (g) => g.quickCategory === "wickets",
  ).length;
  const playersCount = primarySourceGroups.filter(
    (g) => g.statsCategory === "players",
  ).length;
  const statsWicketsCount = primarySourceGroups.filter(
    (g) => g.statsCategory === "wickets",
  ).length;
  const teamStatsCount = primarySourceGroups.filter(
    (g) => g.statsCategory === "teamStats",
  ).length;

  const marketTabs =
    isDetail && effectivePrematch
      ? ([
        {
          id: "all" as const,
          label: `${t(locale, "match.normal.allMarketsTab")} (${primarySourceGroups.length})`,
        },
        {
          id: "popular" as const,
          label: `${t(locale, "match.normal.popularTab")} (${mainCount})`,
        },
        {
          id: "total" as const,
          label: `${t(locale, "match.normal.totalTab")} (${inningsCount})`,
        },
        {
          id: "handicap" as const,
          label: `${t(locale, "match.normal.handicapTab")} (2)`,
        },
      ] as const)
      : isDetail && selectedPeriod === "quick"
        ? ([
          {
            id: "all" as const,
            label: `${t(locale, "match.normal.allMarketsTab")} (${primarySourceGroups.length})`,
          },
          {
            id: "overs" as const,
            label: `${t(locale, "match.normal.oversTab")} (${oversCount})`,
          },
          {
            id: "deliveries" as const,
            label: `${t(locale, "match.normal.deliveriesTab")} (${deliveriesCount})`,
          },
          {
            id: "wickets" as const,
            label: `${t(locale, "match.normal.wicketsTab")} (${wicketsCount})`,
          },
        ] as const)
        : isDetail && selectedPeriod === "stats"
          ? ([
            {
              id: "all" as const,
              label: `${t(locale, "match.normal.allMarketsTab")} (${primarySourceGroups.length})`,
            },
            {
              id: "players" as const,
              label: `${t(locale, "match.normal.playersTab")} (${playersCount})`,
            },
            {
              id: "wickets" as const,
              label: `${t(locale, "match.normal.wicketsTab")} (${statsWicketsCount})`,
            },
            {
              id: "teamStats" as const,
              label: `${t(locale, "match.normal.teamStatsTab")} (${teamStatsCount})`,
            },
          ] as const)
          : ([
            {
              id: "all" as const,
              label: `${t(locale, "match.normal.allMarketsTab")} (${primarySourceGroups.length})`,
            },
            {
              id: "main" as const,
              label: `${t(locale, "match.normal.mainMarketsTab")} (${mainCount})`,
            },
            {
              id: "innings" as const,
              label: `${t(locale, "match.normal.inningsTab")} (${inningsCount})`,
            },
          ] as const);

  const periodOptions = [
    { id: "regular" as const, label: t(locale, "match.normal.regularTime") },
    { id: "quick" as const, label: t(locale, "match.normal.subGameQuickEvents") },
    { id: "stats" as const, label: t(locale, "match.normal.subGameStats") },
  ];
  const activePeriodLabel =
    periodOptions.find((opt) => opt.id === selectedPeriod)?.label ??
    t(locale, "match.normal.regularTime");

  const subSectionsNode = !hideSubSections
    ? (
      [
        {
          id: "quick",
          label: t(locale, "match.normal.subGameQuickEvents"),
          open: quickEventsOpen,
          onToggle: () => setQuickEventsOpen((prev) => !prev),
          groups: visibleQuick,
        },
        {
          id: "stats",
          label: t(locale, "match.normal.subGameStats"),
          open: statsOpen,
          onToggle: () => setStatsOpen((prev) => !prev),
          groups: visibleStats,
        },
      ] as const
    )
      .filter((section) => section.groups.length > 0)
      .map((section) => (
        <div key={section.id} className="overflow-hidden rounded-md">
          <button
            type="button"
            aria-expanded={section.open}
            onClick={section.onToggle}
            className="group flex h-8 w-full cursor-pointer items-center justify-between border-0 bg-nav-mid pl-3 pr-0 text-md font-medium text-text-on-nav transition-colors"
          >
            <span>{section.label}</span>
            <span className="flex h-full w-9 items-center justify-center border-l border-dashboard-chrome-fg/15 transition-colors group-hover:bg-button-primary-hover">
              {section.open ? (
                <IconChevronsUp className="size-4" stroke={2} aria-hidden />
              ) : (
                <IconChevronsDown className="size-4" stroke={2} aria-hidden />
              )}
            </span>
          </button>
          {section.open ? renderColumns(section.groups, "pt-2") : null}
        </div>
      ))
    : null;

  const effectiveToolbarWidth = searchOpen ? toolbarWidth - 150 : toolbarWidth;
  const prematchTabLimit =
    effectiveToolbarWidth < 560
      ? 0
      : effectiveToolbarWidth < 700
        ? 1
        : effectiveToolbarWidth < 830
          ? 2
          : effectiveToolbarWidth < 980
            ? 3
            : 4;
  const visibleMarketTabs =
    isDetail && effectivePrematch
      ? marketTabs.slice(0, prematchTabLimit)
      : marketTabs;
  const hasHiddenPrematchTabs =
    isDetail && effectivePrematch && visibleMarketTabs.length < marketTabs.length;
  const showViewModeLabel = effectiveToolbarWidth >= 780;
  const hasSubSections =
    selectedPeriod === "regular" &&
    Boolean(subSectionsNode && subSectionsNode.length > 0);
  const isFilterFilteredEmpty =
    !forceEmptyMarkets &&
    (searchQuery.trim().length > 0 || activeTab !== "all") &&
    visiblePrimary.length === 0 &&
    !hasSubSections;
  const hasNoMarkets =
    forceEmptyMarkets ||
    (!isFilterFilteredEmpty && visiblePrimary.length === 0 && !hasSubSections);

  return (
    <div
      data-ui="match-markets-drawer"
      className={cn(
        "bg-border-list",
        isDetail ? "rounded-lg" : "border-b border-border-list",
      )}
    >
      <div
        ref={toolbarRef}
        className={cn(
          "flex min-h-[2.25rem] items-stretch justify-between gap-2 bg-nav-mid pl-3 pr-0 text-text-on-nav",
          isDetail ? "rounded-t-lg" : "border-t border-black/50",
        )}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {isDetail ? (
            <EventMarketsPeriodMenu
              effectivePrematch={effectivePrematch}
              open={periodOpen}
              onToggleOpen={() => {
                setFilterMenuOpen(false);
                setViewModeOpen(false);
                setSettingsOpen(false);
                setNotificationOpen(false);
                setPeriodOpen((prev) => !prev);
              }}
              onClose={() => setPeriodOpen(false)}
              prematchPeriodLabel={prematchPeriodLabel}
              prematchPeriodItems={PREMATCH_PERIOD_ITEMS}
              onSelectPrematchPeriod={(label) => setPrematchPeriodLabel(label)}
              selectedPeriod={selectedPeriod}
              activePeriodLabel={activePeriodLabel}
              periodOptions={periodOptions}
              onSelectDrawerPeriod={(id) => {
                if (onPeriodChange) {
                  onPeriodChange(id);
                } else {
                  writeSelectedPeriod(id);
                }
                setActiveTab("all");
              }}
              menuRef={periodRef}
            />
          ) : null}
          {!hasNoMarkets && !(isDetail && effectivePrematch && viewMode !== "list") ? (
            <>
              {visibleMarketTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "cursor-pointer whitespace-nowrap border-0 border-b-2 bg-transparent py-2 text-md font-medium transition-colors",
                    activeTab === tab.id
                      ? "border-accent-cta text-text-on-nav"
                      : "border-transparent text-nav-toggle-text hover:text-text-on-nav",
                  )}
                >
                  {tab.label}
                </button>
              ))}
              {isDetail &&
                effectivePrematch &&
                (hasHiddenPrematchTabs || prematchPeriodLabel === "Regular time") ? (
                <EventMarketsFilterMenu
                  locale={locale}
                  open={filterMenuOpen}
                  onToggleOpen={() => {
                    setPeriodOpen(false);
                    setViewModeOpen(false);
                    setSettingsOpen(false);
                    setNotificationOpen(false);
                    setFilterMenuOpen((prev) => !prev);
                  }}
                  onClose={() => setFilterMenuOpen(false)}
                  categories={PREMATCH_FILTER_CATEGORIES}
                  onSelectCoreTab={(tab) => setActiveTab(tab)}
                  menuRef={filterMenuRef}
                />
              ) : null}
            </>
          ) : null}
        </div>
        <div className="flex shrink-0 items-stretch">
          {!hasNoMarkets && isDetail && effectivePrematch ? (
            <EventMarketsViewModeMenu
              locale={locale}
              viewMode={viewMode}
              showLabel={showViewModeLabel}
              open={viewModeOpen}
              onToggleOpen={() => {
                setPeriodOpen(false);
                setFilterMenuOpen(false);
                setSettingsOpen(false);
                setNotificationOpen(false);
                setViewModeOpen((prev) => !prev);
              }}
              onSelectMode={(id) => {
                setViewModeOpen(false);
                if (
                  id !== viewMode &&
                  viewMode === "builder" &&
                  selections.some((sel) => Boolean(sel.incompatibleOutcomes))
                ) {
                  setPendingViewMode(id);
                  return;
                }
                writeSelectedViewMode(id);
              }}
              menuRef={viewModeRef}
            />
          ) : null}
          <div className="flex items-center gap-1 px-2.5">
            {isDetail && selectedPeriod === "regular" ? (
              <EventMarketsNotificationsMenu
                locale={locale}
                effectivePrematch={effectivePrematch}
                open={notificationOpen}
                onToggleOpen={() => {
                  setPeriodOpen(false);
                  setSettingsOpen(false);
                  setNotificationOpen((prev) => !prev);
                }}
                onClose={() => setNotificationOpen(false)}
                onAuthRequired={() => setAuthErrorOpen(true)}
                menuRef={notificationRef}
              />
            ) : null}
            {isDetail && !(effectivePrematch && viewMode === "players") ? (
              <EventMarketsSettingsMenu
                locale={locale}
                open={settingsOpen}
                columns={detailColumns}
                onToggleOpen={(syncDraft) => {
                  setPeriodOpen(false);
                  setNotificationOpen(false);
                  syncDraft();
                  setSettingsOpen((prev) => !prev);
                }}
                onSaveColumns={(cols) => {
                  setDetailColumns(cols);
                  setSettingsOpen(false);
                }}
                menuRef={settingsRef}
              />
            ) : null}
            <SbSearchInput
              collapsible
              open={searchOpen}
              onOpenChange={setSearchOpen}
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t(locale, "match.normal.searchMarketsPlaceholder")}
              ariaLabel={t(locale, "match.normal.searchMarketsPlaceholder")}
              inputClassName="w-36 sm:w-48"
            />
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
              className={cn(
                "inline-flex w-10 cursor-pointer items-center justify-center border-0 border-l border-dashboard-chrome-fg/15 bg-transparent text-text-on-nav transition-colors hover:bg-button-primary-hover",
                isDetail && "rounded-tr-lg",
              )}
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

      {isDetail && effectivePrematch && viewMode === "players" ? (
        <BettingOnPlayersView
          locale={locale}
          event={event}
          searchQuery={searchQuery}
        />
      ) : isFilterFilteredEmpty ? (
        <NoBetsState
          locale={locale}
          roundedBottom={isDetail}
          title={t(locale, "match.normal.nothingFound")}
          subtitle={t(locale, "match.normal.tryAdjustingFilter")}
        />
      ) : hasNoMarkets ? (
        <NoBetsState locale={locale} roundedBottom={isDetail} />
      ) : isDetail ? (
        <SbScrollArea
          type="auto"
          className="max-h-[53.125rem] rounded-b-lg"
          scrollbarClassName="bg-champ-head"
          thumbClassName="bg-scrollbar-thumb-hover hover:bg-nav-mid"
        >
          <div className="flex flex-col gap-2 p-2">
            {renderColumns(visiblePrimary)}
            {selectedPeriod === "regular" ? subSectionsNode : null}
          </div>
        </SbScrollArea>
      ) : (
        <div className="flex flex-col gap-2 p-2">
          <SbScrollArea
            type="auto"
            className="max-h-[53.125rem]"
            scrollbarClassName="bg-champ-head"
            thumbClassName="bg-scrollbar-thumb-hover hover:bg-nav-mid"
          >
            {renderColumns(visiblePrimary)}
          </SbScrollArea>
          {subSectionsNode}
        </div>
      )}

      <EventMarketsModals
        locale={locale}
        confirmBuilderClearOpen={pendingViewMode !== null}
        onCancelBuilderClear={() => setPendingViewMode(null)}
        onConfirmBuilderClear={() => {
          if (pendingViewMode) {
            clearAll();
            writeSelectedViewMode(pendingViewMode);
          }
          setPendingViewMode(null);
        }}
        authErrorOpen={authErrorOpen}
        onCloseAuthError={() => setAuthErrorOpen(false)}
      />
    </div >
  );
}
