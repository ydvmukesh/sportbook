"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type SidebarSportsMenuMode = "live" | "sports";

export type LiveMenuCoverage = "all" | "stream";

type SportsNavContextValue = {
  selectedSportId: string;
  setSelectedSportId: (id: string) => void;
  menuMode: SidebarSportsMenuMode;
  setMenuMode: (mode: SidebarSportsMenuMode) => void;
  liveCoverage: LiveMenuCoverage;
  setLiveCoverage: (coverage: LiveMenuCoverage) => void;
  collapseAllCount: number;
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
  const [selectedSportId, setSelectedSportId] = useState(initialSportId);
  const [menuMode, setMenuModeState] = useState<SidebarSportsMenuMode>(
    initialMenuMode,
  );
  const [liveCoverage, setLiveCoverage] = useState<LiveMenuCoverage>("all");
  const [collapseAllCount, setCollapseAllCount] = useState(0);

  const triggerCollapseAll = useCallback(() => {
    setCollapseAllCount((c) => c + 1);
  }, []);

  const setMenuMode = (mode: SidebarSportsMenuMode) => {
    setMenuModeState(mode);
    setSelectedSportId((current) => {
      if (mode === "sports" && current === "live") return "football";
      return current;
    });
  };

  const value = useMemo(
    () => ({
      selectedSportId,
      setSelectedSportId,
      menuMode,
      setMenuMode,
      liveCoverage,
      setLiveCoverage,
      collapseAllCount,
      triggerCollapseAll,
    }),
    [selectedSportId, menuMode, liveCoverage, collapseAllCount, triggerCollapseAll],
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