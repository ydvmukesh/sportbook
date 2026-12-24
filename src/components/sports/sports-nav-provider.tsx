"use client";

import { usePathname } from "next/navigation";
import { isLivePathname } from "@/lib/sports-route";
import type {
  LiveMenuCoverage,
  SidebarSportsMenuMode,
} from "@/types/sportbook";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type DashboardTabId = "matches" | "recommended" | "upcoming" | "p1" | "p2";

type SportsNavContextValue = {
  selectedSportId: string;
  setSelectedSportId: (id: string) => void;
  menuMode: SidebarSportsMenuMode;
  setMenuMode: (mode: SidebarSportsMenuMode) => void;
  liveCoverage: LiveMenuCoverage;
  setLiveCoverage: (coverage: LiveMenuCoverage) => void;
  dashboardTab: DashboardTabId;
  setDashboardTab: (tab: DashboardTabId) => void;
  expandedIds: Set<string>;
  collapsedActiveIds: Set<string>;
  collapsedAllPath: string | null;
  hasExpandedRows: boolean;
  toggleExpandedId: (id: string, currentlyExpanded: boolean) => void;
  triggerCollapseAll: () => void;
};

const SportsNavContext = createContext<SportsNavContextValue | null>(null);

export function SportsNavProvider({
  children,
  initialSportId = "football",
  initialMenuMode = "live",
}: {
  children: ReactNode;
  initialSportId?: string;
  initialMenuMode?: SidebarSportsMenuMode;
}) {
  const pathname = usePathname();
  const [selectedSportId, setSelectedSportId] = useState(initialSportId);
  const [menuMode, setMenuModeState] = useState<SidebarSportsMenuMode>(
    initialMenuMode,
  );
  const [liveCoverage, setLiveCoverage] = useState<LiveMenuCoverage>("all");
  const [dashboardTab, setDashboardTab] = useState<DashboardTabId>("matches");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [collapsedActiveIds, setCollapsedActiveIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [collapsedAllPath, setCollapsedAllPath] = useState<string | null>(null);

  const toggleExpandedId = useCallback(
    (id: string, currentlyExpanded: boolean) => {
      if (currentlyExpanded) {
        setExpandedIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        setCollapsedActiveIds((prev) => {
          const next = new Set(prev);
          next.add(id);
          return next;
        });
      } else {
        setExpandedIds((prev) => {
          const next = new Set(prev);
          next.add(id);
          return next;
        });
        setCollapsedActiveIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    },
    [],
  );

  const triggerCollapseAll = useCallback(() => {
    setExpandedIds(new Set());
    setCollapsedAllPath(pathname);
  }, [pathname]);

  const setMenuMode = useCallback((mode: SidebarSportsMenuMode) => {
    setMenuModeState(mode);
    setSelectedSportId((current) => {
      if (mode === "sports" && current === "live") return "football";
      return current;
    });
  }, []);

  const hasAutoExpandedRoute =
    isLivePathname(pathname) && collapsedAllPath !== pathname;
  const hasExpandedRows = expandedIds.size > 0 || hasAutoExpandedRoute;

  const value = useMemo(
    () => ({
      selectedSportId,
      setSelectedSportId,
      menuMode,
      setMenuMode,
      liveCoverage,
      setLiveCoverage,
      dashboardTab,
      setDashboardTab,
      expandedIds,
      collapsedActiveIds,
      collapsedAllPath,
      hasExpandedRows,
      toggleExpandedId,
      triggerCollapseAll,
    }),
    [
      selectedSportId,
      menuMode,
      setMenuMode,
      liveCoverage,
      dashboardTab,
      expandedIds,
      collapsedActiveIds,
      collapsedAllPath,
      hasExpandedRows,
      toggleExpandedId,
      triggerCollapseAll,
    ],
  );
  return (
    <SportsNavContext.Provider value={value}>{children}</SportsNavContext.Provider>
  );
}

export function useSportsNav(): SportsNavContextValue {
  const ctx = useContext(SportsNavContext);
  if (!ctx) {
    throw new Error("useSportsNav must be used within SportsNavProvider");
  }
  return ctx;
}
