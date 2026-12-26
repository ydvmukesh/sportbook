"use client";

import { usePathname } from "next/navigation";
import { isLivePathname, parseLivePath } from "@/lib/sports-route";
import type {
  LiveMenuCoverage,
  SidebarSportsMenuMode,
} from "@/types/sportbook";
import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type DashboardTabId = "matches" | "recommended" | "upcoming" | "p1" | "p2";

type SportsNavContextValue = {
  pathname: string;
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

function SportsNavRouteSync({
  onPathname,
}: {
  onPathname: (pathname: string) => void;
}) {
  const currentPathname = usePathname();
  useEffect(() => {
    onPathname(currentPathname);
  }, [currentPathname, onPathname]);
  return null;
}

export function SportsNavProvider({
  children,
  initialSportId = "football",
  initialMenuMode = "live",
}: {
  children: ReactNode;
  initialSportId?: string;
  initialMenuMode?: SidebarSportsMenuMode;
}) {
  const [pathname, setPathname] = useState("");
  const [sportOverride, setSportOverride] = useState<{
    path: string;
    id: string;
  } | null>(null);
  const routeSportId = useMemo(() => {
    const parsed = parseLivePath(pathname);
    if (
      parsed.ok &&
      parsed.route.kind === "live-single" &&
      parsed.route.sportSlugSyntax
    ) {
      return parsed.route.segment;
    }
    if (
      parsed.ok &&
      (parsed.route.kind === "live-championship" ||
        parsed.route.kind === "live-event")
    ) {
      return parsed.route.sportSlug;
    }
    return initialSportId;
  }, [pathname, initialSportId]);
  const selectedSportId =
    sportOverride?.path === pathname ? sportOverride.id : routeSportId;
  const setSelectedSportId = useCallback(
    (id: string) => setSportOverride({ path: pathname, id }),
    [pathname],
  );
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

  const setMenuMode = useCallback(
    (mode: SidebarSportsMenuMode) => {
      setMenuModeState(mode);
      if (mode === "sports" && selectedSportId === "live") {
        setSelectedSportId("football");
      }
    },
    [selectedSportId, setSelectedSportId],
  );

  const hasAutoExpandedRoute =
    isLivePathname(pathname) && collapsedAllPath !== pathname;
  const hasExpandedRows = expandedIds.size > 0 || hasAutoExpandedRoute;

  const value = useMemo(
    () => ({
      pathname,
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
      pathname,
      selectedSportId,
      setSelectedSportId,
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
    <SportsNavContext.Provider value={value}>
      <Suspense fallback={null}>
        <SportsNavRouteSync onPathname={setPathname} />
      </Suspense>
      {children}
    </SportsNavContext.Provider>
  );
}

export function useSportsNav(): SportsNavContextValue {
  const ctx = useContext(SportsNavContext);
  if (!ctx) {
    throw new Error("useSportsNav must be used within SportsNavProvider");
  }
  return ctx;
}
