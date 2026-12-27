"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  IconBell,
  IconChevronDown,
  IconChevronsDown,
  IconChevronsUp,
  IconChevronUp,
  IconInfoCircleFilled,
  IconLayoutGrid,
  IconMenu2,
  IconSearch,
  IconSettings,
  IconTool,
  IconUserCheck,
  IconX,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { BettingOnPlayersView } from "@/components/dashboard/betting-on-players-view";
import {
  MarketGroupCard,
  type MarketGroupCardData,
} from "@/components/dashboard/market-group-card";
import { EventMarketsDrawerSkeleton } from "@/components/dashboard/live-match-detail-skeleton";
import { SbButton } from "@/components/ui/sb-button";
import { SbCheckbox } from "@/components/ui/sb-checkbox";
import { SbModal } from "@/components/ui/sb-modal";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { SbSearchInput } from "@/components/ui/sb-search-input";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  getServerSelectedPeriod,
  readMarketsDrawerState,
  readSelectedPeriod,
  subscribeSelectedPeriod,
  writeMarketsDrawerState,
  writeSelectedPeriod,
  type PersistedMarketsDrawerState,
} from "@/lib/markets-drawer-storage";
import type { Locale, SportEvent } from "@/types/sportbook";

type DrawerMarketGroup = MarketGroupCardData & {
  category: "main" | "innings";
  quickCategory?: "overs" | "deliveries" | "wickets";
  statsCategory?: "players" | "wickets" | "teamStats";
};

const CORE_MARKETS: DrawerMarketGroup[] = [
  {
    id: "1x2",
    title: "1X2",
    category: "main",
    columns: 3,
    hasInfo: true,
    outcomes: [
      { id: "w1", label: "W1", odds: 1.28, trend: "down" },
      { id: "x", label: "X", odds: 50 },
      { id: "w2", label: "W2", odds: 3.81, trend: "up" },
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
    quickCategory: "overs",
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
    quickCategory: "deliveries",
    columns: 2,
    outcomes: [
      { id: "qe-d1o", label: "25 - Over, 1 - Delivery, Over 0.5", odds: 1.64, locked: true },
      { id: "qe-d1u", label: "25 - Over, 1 - Delivery, Under 0.5", odds: 2.08, locked: true },
      { id: "qe-d2o", label: "25 - Over, 2 - Delivery, Over 3.5", odds: 6.2 },
      { id: "qe-d2u", label: "25 - Over, 2 - Delivery, Under 3.5", odds: 1.08 },
    ],
  },
  {
    id: "qe-extras",
    title: "Team 1, Extras In Over. Quick events",
    category: "innings",
    quickCategory: "deliveries",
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
    quickCategory: "overs",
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
    statsCategory: "wickets",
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
    statsCategory: "wickets",
    columns: 1,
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
    statsCategory: "wickets",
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
    statsCategory: "teamStats",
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
    statsCategory: "players",
    columns: 2,
    outcomes: [
      { id: "st-4e", label: "Even", odds: 1.9 },
      { id: "st-4o", label: "Odd", odds: 1.9 },
    ],
  },
];

const PREMATCH_PERIOD_ITEMS = [
  { id: "regular", label: "Regular time" },
  { id: "1h", label: "1st half" },
  { id: "2h", label: "2nd half" },
  { id: "corners", label: "Corners" },
  { id: "corners-1h", label: "Corners. 1st half" },
  { id: "corners-2h", label: "Corners. 2nd half" },
  { id: "duel-1", label: "Duel between Players (1st half)" },
  { id: "duel-2", label: "Duel between Players (2nd half)" },
] as const;

const PREMATCH_FILTER_CATEGORIES = [
  { id: "all", label: "All markets", count: 1304 },
  { id: "popular", label: "Popular", count: 300 },
  { id: "total", label: "Total", count: 100 },
  { id: "handicap", label: "Handicap", count: 14 },
  { id: "players", label: "Players", count: 2 },
  { id: "goals", label: "Goals", count: 238 },
  { id: "intervals", label: "Intervals", count: 93 },
  { id: "result-total", label: "Result + Total", count: 153 },
  { id: "asian", label: "Asian markets", count: 46 },
] as const;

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
  | "total";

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
}: EventMarketsDrawerProps) {
  const isDetail = variant === "detail";
  const effectivePrematch = isPrematch ?? !event.isLive;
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
  const [periodOpen, setPeriodOpen] = useState(false);
  const persistedPeriod = useSyncExternalStore(
    subscribeSelectedPeriod,
    readSelectedPeriod,
    getServerSelectedPeriod,
  );
  const selectedPeriod = period ?? persistedPeriod;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [detailColumns, setDetailColumns] = useState<1 | 2>(2);
  const [draftColumns, setDraftColumns] = useState<1 | 2>(2);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [instantEnabled, setInstantEnabled] = useState(false);
  const [instantScore, setInstantScore] = useState(false);
  const [instantCorners, setInstantCorners] = useState(false);
  const [instantYellowCards, setInstantYellowCards] = useState(false);
  const [matchDetailsEnabled, setMatchDetailsEnabled] = useState(false);
  const [scoreNotification, setScoreNotification] = useState(false);
  const [matchCorners, setMatchCorners] = useState(false);
  const [matchYellowCards, setMatchYellowCards] = useState(false);
  const [prematchPeriodLabel, setPrematchPeriodLabel] = useState("Regular time");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [filterMenuQuery, setFilterMenuQuery] = useState("");
  const [selectedFilterCategory, setSelectedFilterCategory] = useState("all");
  const [viewModeOpen, setViewModeOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "builder" | "players">("list");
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
        if (activeTab === "all") return true;
        if (activeTab === "popular") return g.category === "main";
        if (activeTab === "total") return g.category === "innings";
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

  const selectedIds = new Set(selections.map((s) => s.id));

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
        addSelection({
          id: `${event.id}-${groupId}-${outcome.id}`,
          eventId: event.id,
          homeNameKey: event.home.nameKey,
          awayNameKey: event.away.nameKey,
          outcomeLabelKey: "outcome.normal.w1",
          odds: outcome.odds,
          isLive: event.isLive,
          scoreText: event.scoreText ? `${event.scoreText.home}` : undefined,
        });
      }}
    />
  );

  const renderColumns = (groups: DrawerMarketGroup[], extraClass?: string) => {
    if ((isDetail && detailColumns === 1) || groups.length <= 1) {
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
    isDetail && selectedPeriod === "quick"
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

  return (
    <div
      data-ui="match-markets-drawer"
      className={cn(
        "bg-border-list",
        isDetail ? "rounded-lg" : "border-b border-border-list",
      )}
    >
      <div
        className={cn(
          "flex min-h-[2.25rem] items-stretch justify-between gap-2 bg-nav-mid pl-3 pr-0 text-text-on-nav",
          isDetail ? "rounded-t-lg" : "border-t border-black/50",
        )}
      >
        <div className="flex items-start gap-4">
          {isDetail ? (
            <div ref={periodRef} className="relative flex h-full items-stretch">
              <button
                type="button"
                aria-expanded={periodOpen}
                aria-haspopup="listbox"
                onClick={() => {
                  setFilterMenuOpen(false);
                  setViewModeOpen(false);
                  setSettingsOpen(false);
                  setNotificationOpen(false);
                  setPeriodOpen((prev) => !prev);
                }}
                className="flex h-full min-w-[10.5rem] cursor-pointer items-center justify-between gap-2 border-0 border-r border-white/15 bg-transparent pr-3 text-md font-normal text-text-on-nav"
              >
                <span>{effectivePrematch ? prematchPeriodLabel : activePeriodLabel}</span>
                {periodOpen ? (
                  <IconChevronUp className="size-3.5 shrink-0" stroke={2} aria-hidden />
                ) : (
                  <IconChevronDown className="size-3.5 shrink-0" stroke={2} aria-hidden />
                )}
              </button>
              {periodOpen ? (
                <ToolbarDropdown
                  placement="below"
                  maxHeightRem={effectivePrematch ? 16 : 12}
                  align="left"
                  showArrow={false}
                  dataUi="period-selector-dropdown"
                  className={cn("overflow-hidden p-0", effectivePrematch ? "w-52" : "w-44")}
                >
                  <div
                    role="listbox"
                    aria-label={effectivePrematch ? prematchPeriodLabel : activePeriodLabel}
                    className="flex flex-col"
                  >
                    {effectivePrematch
                      ? PREMATCH_PERIOD_ITEMS.map((opt) => {
                          const active = prematchPeriodLabel === opt.label;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onClick={() => {
                                setPrematchPeriodLabel(opt.label);
                                setPeriodOpen(false);
                              }}
                              className={cn(
                                "h-control w-full cursor-pointer truncate border-0 border-b border-border-list px-3 text-left text-md font-normal transition-colors last:border-b-0",
                                active
                                  ? "bg-sidebar-row-active text-nav-mid"
                                  : "bg-white text-nav-mid hover:bg-champ-head",
                              )}
                            >
                              {opt.label}
                            </button>
                          );
                        })
                      : periodOptions.map((opt) => {
                          const active = selectedPeriod === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onClick={() => {
                                if (onPeriodChange) {
                                  onPeriodChange(opt.id);
                                } else {
                                  writeSelectedPeriod(opt.id);
                                }
                                setActiveTab("all");
                                setPeriodOpen(false);
                              }}
                              className={cn(
                                "h-control w-full cursor-pointer border-0 border-b border-border-list px-3 text-left text-md font-normal transition-colors last:border-b-0",
                                active
                                  ? "bg-sidebar-row-active text-nav-mid"
                                  : "bg-white text-nav-mid hover:bg-champ-head",
                              )}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                  </div>
                </ToolbarDropdown>
              ) : null}
            </div>
          ) : null}
          {!(isDetail && effectivePrematch && viewMode === "players") ? (
            <>
              {marketTabs.map((tab) => (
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
              {isDetail && effectivePrematch ? (
                <div ref={filterMenuRef} className="relative flex items-center self-center">
                  <SbTooltip
                    content={t(locale, "match.normal.filterMarkets")}
                    side="top"
                    disableTooltip={filterMenuOpen}
                  >
                    <button
                      type="button"
                      aria-expanded={filterMenuOpen}
                      aria-label={t(locale, "match.normal.filterMarkets")}
                      onClick={() => {
                        setPeriodOpen(false);
                        setViewModeOpen(false);
                        setSettingsOpen(false);
                        setNotificationOpen(false);
                        setFilterMenuOpen((prev) => !prev);
                      }}
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-md border-0 px-1.5 transition-colors",
                        filterMenuOpen
                          ? "bg-champ-head text-nav-mid"
                          : "bg-transparent text-text-on-nav/80 hover:bg-champ-head hover:text-nav-mid",
                      )}
                    >
                      <IconMenu2 className="size-4" stroke={1.75} aria-hidden />
                      {filterMenuOpen ? (
                        <IconChevronUp className="size-3" stroke={2} aria-hidden />
                      ) : (
                        <IconChevronDown className="size-3" stroke={2} aria-hidden />
                      )}
                    </button>
                  </SbTooltip>
                  {filterMenuOpen ? (
                    <ToolbarDropdown
                      placement="below"
                      maxHeightRem={19}
                      align="left"
                      showArrow
                      dataUi="prematch-filter-markets-dropdown"
                      className="w-56 overflow-hidden p-0"
                    >
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 border-b border-border-list bg-sidebar-menu-section-band px-2.5 py-2">
                          <input
                            type="text"
                            value={filterMenuQuery}
                            onChange={(e) => setFilterMenuQuery(e.target.value)}
                            placeholder={t(locale, "match.normal.search")}
                            className="w-full border-0 bg-transparent text-sm text-nav-mid placeholder:text-text-muted focus:outline-none"
                          />
                          <IconSearch className="size-4 shrink-0 text-nav-mid" stroke={2} aria-hidden />
                        </div>
                        <div className="flex flex-col">
                          {PREMATCH_FILTER_CATEGORIES.filter((cat) =>
                            cat.label.toLowerCase().includes(filterMenuQuery.trim().toLowerCase()),
                          ).map((cat) => {
                            const active = selectedFilterCategory === cat.id;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => {
                                  setSelectedFilterCategory(cat.id);
                                  if (cat.id === "all" || cat.id === "popular" || cat.id === "total") {
                                    setActiveTab(cat.id);
                                  }
                                  setFilterMenuOpen(false);
                                }}
                                className={cn(
                                  "flex h-control w-full cursor-pointer items-center justify-between border-0 border-b border-border-list px-3 text-sm transition-colors last:border-b-0",
                                  active
                                    ? "bg-sidebar-row-active text-nav-mid"
                                    : "bg-white text-nav-mid hover:bg-champ-head",
                                )}
                              >
                                <span>{cat.label}</span>
                                <span className="tabular-nums">{cat.count}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </ToolbarDropdown>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : null}
        </div>
        <div className="flex items-stretch">
          {isDetail && effectivePrematch ? (
            <div
              ref={viewModeRef}
              className="relative flex items-center gap-2 border-r border-white/15 px-3"
            >
              <span className="hidden whitespace-nowrap text-md font-normal text-text-on-nav/80 sm:inline">
                {viewMode === "builder"
                  ? t(locale, "match.normal.betBuilder")
                  : viewMode === "players"
                    ? t(locale, "match.normal.bettingOnPlayers")
                    : t(locale, "match.normal.listOfMarkets")}
              </span>
              <button
                type="button"
                aria-expanded={viewModeOpen}
                aria-label={t(locale, "match.normal.listOfMarkets")}
                onClick={() => {
                  setPeriodOpen(false);
                  setFilterMenuOpen(false);
                  setSettingsOpen(false);
                  setNotificationOpen(false);
                  setViewModeOpen((prev) => !prev);
                }}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-md border-0 px-1.5 transition-colors",
                  viewModeOpen
                    ? "bg-champ-head text-nav-mid"
                    : "bg-transparent text-text-on-nav/80 hover:bg-champ-head hover:text-nav-mid",
                )}
              >
                {viewMode === "builder" ? (
                  <IconTool className="size-4" stroke={1.75} aria-hidden />
                ) : viewMode === "players" ? (
                  <IconUserCheck className="size-4" stroke={1.75} aria-hidden />
                ) : (
                  <IconLayoutGrid className="size-4" stroke={1.75} aria-hidden />
                )}
                {viewModeOpen ? (
                  <IconChevronUp className="size-3" stroke={2} aria-hidden />
                ) : (
                  <IconChevronDown className="size-3" stroke={2} aria-hidden />
                )}
              </button>
              <SbTooltip
                content={
                  viewMode === "builder"
                    ? t(locale, "match.normal.betBuilderInfo")
                    : viewMode === "players"
                      ? t(locale, "match.normal.bettingOnPlayersInfo")
                      : t(locale, "match.normal.generalBetsInfo")
                }
                side="top"
              >
                <span className="inline-flex cursor-default text-text-on-nav/80 hover:text-text-on-nav">
                  <IconInfoCircleFilled className="size-4" aria-hidden />
                </span>
              </SbTooltip>
              {viewModeOpen ? (
                <ToolbarDropdown
                  placement="below"
                  maxHeightRem={10}
                  align="center"
                  showArrow
                  dataUi="prematch-view-mode-dropdown"
                  className="w-48 overflow-hidden p-0"
                >
                  <div className="flex flex-col">
                    {(
                      [
                        {
                          id: "list" as const,
                          label: t(locale, "match.normal.listOfMarkets"),
                          Icon: IconLayoutGrid,
                        },
                        {
                          id: "builder" as const,
                          label: t(locale, "match.normal.betBuilder"),
                          Icon: IconTool,
                        },
                        {
                          id: "players" as const,
                          label: t(locale, "match.normal.bettingOnPlayers"),
                          Icon: IconUserCheck,
                        },
                      ] as const
                    ).map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setViewMode(id);
                          setViewModeOpen(false);
                        }}
                        className={cn(
                          "flex h-control w-full cursor-pointer items-center gap-2 border-0 border-b border-border-list px-3 text-left text-md transition-colors last:border-b-0",
                          viewMode === id
                            ? "bg-sidebar-row-active text-nav-mid"
                            : "bg-white text-nav-mid hover:bg-champ-head",
                        )}
                      >
                        <Icon className="size-4 shrink-0" stroke={1.75} aria-hidden />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </ToolbarDropdown>
              ) : null}
            </div>
          ) : null}
          <div className="flex items-center gap-2 px-2.5">
            {isDetail && selectedPeriod === "regular" ? (
              <div ref={notificationRef} className="relative">
                  <SbTooltip
                    content={t(locale, "match.normal.notificationSettings")}
                    side="top"
                    disableTooltip={notificationOpen}
                  >
                    <button
                      type="button"
                      aria-expanded={notificationOpen}
                      aria-label={t(locale, "match.normal.notificationSettings")}
                      onClick={() => {
                        setPeriodOpen(false);
                        setSettingsOpen(false);
                        setNotificationOpen((prev) => !prev);
                      }}
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-md border-0 px-1.5 transition-colors",
                        notificationOpen
                          ? "bg-champ-head text-nav-mid"
                          : "bg-transparent text-text-on-nav/80 hover:bg-champ-head hover:text-nav-mid",
                      )}
                    >
                      <IconBell className="size-4" stroke={1.75} aria-hidden />
                      {notificationOpen ? (
                        <IconChevronUp className="size-3" stroke={2} aria-hidden />
                      ) : (
                        <IconChevronDown className="size-3" stroke={2} aria-hidden />
                      )}
                    </button>
                  </SbTooltip>
                  {notificationOpen ? (
                    <ToolbarDropdown
                      placement="below"
                      maxHeightRem={20}
                      align="right"
                      showArrow
                      dataUi="notification-settings-dropdown"
                      className="w-64 p-3"
                    >
                      <div className="flex flex-col gap-3">
                        {effectivePrematch ? (
                          <>
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-sm font-normal uppercase text-nav-mid">
                                {t(locale, "match.normal.instantNotifications")}
                              </span>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={instantEnabled}
                                aria-label={t(locale, "match.normal.instantNotifications")}
                                onClick={() => setInstantEnabled((prev) => !prev)}
                                className={cn(
                                  "inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors",
                                  instantEnabled ? "bg-accent-cta" : "bg-sidebar-row-active",
                                )}
                              >
                                <span
                                  aria-hidden
                                  className={cn(
                                    "size-4 rounded-full transition-transform",
                                    instantEnabled
                                      ? "translate-x-4 bg-white"
                                      : "translate-x-0 bg-nav-mid/60",
                                  )}
                                />
                              </button>
                            </div>
                            <div className="flex flex-col gap-2 border-b border-border-list pb-3">
                              <SbCheckbox checked={instantScore} onChange={setInstantScore}>
                                {t(locale, "match.normal.score")}
                              </SbCheckbox>
                              <SbCheckbox checked={instantCorners} onChange={setInstantCorners}>
                                {t(locale, "match.normal.corners")}
                              </SbCheckbox>
                              <SbCheckbox
                                checked={instantYellowCards}
                                onChange={setInstantYellowCards}
                              >
                                {t(locale, "match.normal.yellowCards")}
                              </SbCheckbox>
                            </div>
                          </>
                        ) : null}
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-normal uppercase text-nav-mid">
                            {t(locale, "match.normal.matchDetails")}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={matchDetailsEnabled}
                            aria-label={t(locale, "match.normal.matchDetails")}
                            onClick={() => setMatchDetailsEnabled((prev) => !prev)}
                            className={cn(
                              "inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors",
                              matchDetailsEnabled ? "bg-accent-cta" : "bg-sidebar-row-active",
                            )}
                          >
                            <span
                              aria-hidden
                              className={cn(
                                "size-4 rounded-full transition-transform",
                                matchDetailsEnabled
                                  ? "translate-x-4 bg-white"
                                  : "translate-x-0 bg-nav-mid/60",
                              )}
                            />
                          </button>
                        </div>
                        <div className="flex flex-col gap-2">
                          <SbCheckbox
                            checked={scoreNotification}
                            onChange={setScoreNotification}
                          >
                            {t(locale, "match.normal.score")}
                          </SbCheckbox>
                          {effectivePrematch ? (
                            <>
                              <SbCheckbox checked={matchCorners} onChange={setMatchCorners}>
                                {t(locale, "match.normal.corners")}
                              </SbCheckbox>
                              <SbCheckbox
                                checked={matchYellowCards}
                                onChange={setMatchYellowCards}
                              >
                                {t(locale, "match.normal.yellowCards")}
                              </SbCheckbox>
                            </>
                          ) : null}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={
                              !instantEnabled &&
                              !instantScore &&
                              !instantCorners &&
                              !instantYellowCards &&
                              !matchDetailsEnabled &&
                              !scoreNotification &&
                              !matchCorners &&
                              !matchYellowCards
                            }
                            onClick={() => {
                              setNotificationOpen(false);
                              setAuthErrorOpen(true);
                            }}
                            className="h-control cursor-pointer rounded-md border-0 bg-accent-cta text-md font-medium uppercase text-text-on-nav transition-colors hover:bg-registration-submit-hover disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {t(locale, "common.normal.save")}
                          </button>
                          <button
                            type="button"
                            disabled={
                              !instantEnabled &&
                              !instantScore &&
                              !instantCorners &&
                              !instantYellowCards &&
                              !matchDetailsEnabled &&
                              !scoreNotification &&
                              !matchCorners &&
                              !matchYellowCards
                            }
                            onClick={() => {
                              setInstantEnabled(false);
                              setInstantScore(false);
                              setInstantCorners(false);
                              setInstantYellowCards(false);
                              setMatchDetailsEnabled(false);
                              setScoreNotification(false);
                              setMatchCorners(false);
                              setMatchYellowCards(false);
                            }}
                            className="h-control cursor-pointer rounded-md border-0 bg-sidebar-row-active text-md font-medium uppercase text-nav-mid transition-colors hover:bg-champ-head disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {t(locale, "common.normal.clear")}
                          </button>
                        </div>
                      </div>
                    </ToolbarDropdown>
                  ) : null}
                </div>
            ) : null}
            {isDetail && !(effectivePrematch && viewMode === "players") ? (
                <div ref={settingsRef} className="relative">
                  <SbTooltip
                    content={t(locale, "match.normal.marketSettings")}
                    side="top"
                    disableTooltip={settingsOpen}
                  >
                    <button
                      type="button"
                      aria-expanded={settingsOpen}
                      aria-label={t(locale, "match.normal.marketSettings")}
                      onClick={() => {
                        setPeriodOpen(false);
                        setNotificationOpen(false);
                        setDraftColumns(detailColumns);
                        setSettingsOpen((prev) => !prev);
                      }}
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-md border-0 px-1.5 transition-colors",
                        settingsOpen
                          ? "bg-champ-head text-nav-mid"
                          : "bg-transparent text-text-on-nav/80 hover:bg-champ-head hover:text-nav-mid",
                      )}
                    >
                      <IconSettings className="size-4" stroke={1.75} aria-hidden />
                      {settingsOpen ? (
                        <IconChevronUp className="size-3" stroke={2} aria-hidden />
                      ) : (
                        <IconChevronDown className="size-3" stroke={2} aria-hidden />
                      )}
                    </button>
                  </SbTooltip>
                  {settingsOpen ? (
                    <ToolbarDropdown
                      placement="below"
                      maxHeightRem={12}
                      align="right"
                      showArrow
                      dataUi="market-settings-dropdown"
                      className="p-2.5"
                    >
                      <div className="flex flex-col gap-2">
                        <span className="text-sm font-normal uppercase text-nav-mid">
                          {t(locale, "match.normal.numberOfColumns")}
                        </span>
                        <div className="grid grid-cols-2 overflow-hidden rounded-md border border-border-list">
                          {(
                            [
                              { value: 1 as const, label: t(locale, "match.normal.columnsOne") },
                              { value: 2 as const, label: t(locale, "match.normal.columnsTwo") },
                            ]
                          ).map((opt) => {
                            const active = draftColumns === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setDraftColumns(opt.value)}
                                className={cn(
                                  "h-control cursor-pointer border-0 text-md font-medium transition-colors",
                                  active
                                    ? "bg-nav-mid text-text-on-nav"
                                    : "bg-sidebar-row-active text-nav-mid hover:bg-champ-head",
                                )}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setDetailColumns(draftColumns);
                            setSettingsOpen(false);
                          }}
                          className="h-control w-full cursor-pointer rounded-md border-0 bg-accent-cta text-md font-medium uppercase text-text-on-nav transition-colors hover:bg-registration-submit-hover"
                        >
                          {t(locale, "common.normal.save")}
                        </button>
                      </div>
                    </ToolbarDropdown>
                  ) : null}
                </div>
            ) : null}
            <SbSearchInput
              collapsible
              open={searchOpen}
              onOpenChange={setSearchOpen}
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t(locale, "match.normal.searchMarketsPlaceholder")}
              ariaLabel={t(locale, "match.normal.searchMarketsPlaceholder")}
              inputClassName="w-40"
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

      <SbModal
        open={authErrorOpen}
        onClose={() => setAuthErrorOpen(false)}
        closeLabel={t(locale, "common.normal.cancel")}
        dataUi="notification-auth-error-dialog"
        ariaLabelledBy="notification-auth-error-title"
        widthClassName="w-80"
      >
        <span
          aria-hidden
          className="mb-3 flex size-16 items-center justify-center rounded-full bg-red-500 text-text-on-nav"
        >
          <IconX className="size-8" stroke={2.5} />
        </span>
        <h2
          id="notification-auth-error-title"
          className="m-0 text-center text-clear-modal-title font-semibold text-red-500"
        >
          {t(locale, "common.error.title")}
        </h2>
        <p className="mt-2 mb-5 text-center text-md leading-[1.35] text-modal-body">
          {t(locale, "common.error.loginRequired")}
        </p>
        <SbButton
          type="button"
          variant="subtle"
          className="w-full uppercase text-modal-cancel-text"
          onClick={() => setAuthErrorOpen(false)}
        >
          {t(locale, "common.normal.ok")}
        </SbButton>
      </SbModal>
    </div >
  );
}
