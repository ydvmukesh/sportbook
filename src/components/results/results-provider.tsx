"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ResultsModeTab } from "@/components/results/results-toolbar";
import type { ResultSportGroupItem } from "@/components/results/results-sport-group";
import resultsData from "@/data/en/results.json";

export const ALL_RESULTS_SPORTS = resultsData.sports as ResultSportGroupItem[];

type ResultsContextValue = {
  selectedSportIds: string[];
  toggleSportSelected: (sportId: string) => void;
  selectedChampIds: string[];
  toggleChampSelected: (champId: string, sportId: string) => void;
  sportSearchQuery: string;
  setSportSearchQuery: (q: string) => void;
  activeTab: ResultsModeTab;
  setActiveTab: (tab: ResultsModeTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  showTeamLogos: boolean;
  toggleTeamLogos: () => void;
  detailedScore: boolean;
  toggleDetailedScore: () => void;
  showSportsOnly: boolean;
  toggleSportsOnly: () => void;
  onlyWithVideo: boolean;
  toggleOnlyWithVideo: () => void;
  showMarkedOnly: boolean;
  toggleShowMarkedOnly: () => void;
  collapsedSports: Record<string, boolean>;
  toggleSportCollapsed: (sportId: string) => void;
  setCollapsedSportsMap: (map: Record<string, boolean>) => void;
  expandedChamps: Record<string, boolean>;
  toggleChampExpanded: (champId: string) => void;
  setExpandedChampsMap: (map: Record<string, boolean>) => void;
  lastToggleAction: "expand" | "collapse" | null;
  markedChamps: Record<string, boolean>;
  toggleChampMarked: (champId: string) => void;
  refreshResults: () => void;
};

const ResultsContext = createContext<ResultsContextValue | null>(null);

/** Shared state provider synchronizing `ResultsSidebar` and `ResultsPageView` on `/[locale]/results`. */
export function ResultsProvider({ children }: { children: ReactNode }) {
  const [selectedSportIds, setSelectedSportIds] = useState<string[]>([
    "football",
    "ice-hockey",
    "basketball",
  ]);
  const [selectedChampIds, setSelectedChampIds] = useState<string[]>([]);
  const [sportSearchQuery, setSportSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<ResultsModeTab>("sports");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(resultsData.defaultDate);
  const [showTeamLogos, setShowTeamLogos] = useState(true);
  const [detailedScore, setDetailedScore] = useState(false);
  const [showSportsOnly, setShowSportsOnly] = useState(true);
  const [onlyWithVideo, setOnlyWithVideo] = useState(false);
  const [showMarkedOnly, setShowMarkedOnly] = useState(false);
  const [collapsedSports, setCollapsedSports] = useState<Record<string, boolean>>({});
  const [expandedChamps, setExpandedChamps] = useState<Record<string, boolean>>({});
  const [lastToggleAction, setLastToggleAction] = useState<
    "expand" | "collapse" | null
  >(null);
  const [markedChamps, setMarkedChamps] = useState<Record<string, boolean>>({});

  const value = useMemo<ResultsContextValue>(
    () => ({
      selectedSportIds,
      toggleSportSelected: (sportId) =>
        setSelectedSportIds((prev) => {
          const removing = prev.includes(sportId);
          if (removing) {
            const sport = ALL_RESULTS_SPORTS.find((s) => s.id === sportId);
            const sportChampIds = new Set(
              sport?.championships.map((c) => c.id) ?? [],
            );
            if (sportChampIds.size > 0) {
              setSelectedChampIds((cPrev) =>
                cPrev.filter((id) => !sportChampIds.has(id)),
              );
            }
          }
          return removing
            ? prev.filter((id) => id !== sportId)
            : [...prev, sportId];
        }),
      selectedChampIds,
      toggleChampSelected: (champId, sportId) => {
        setSelectedChampIds((prev) => {
          const exists = prev.includes(champId);
          if (!exists) {
            setSelectedSportIds((sPrev) =>
              sPrev.includes(sportId) ? sPrev : [...sPrev, sportId],
            );
            setCollapsedSports((cPrev) =>
              cPrev[sportId] ? { ...cPrev, [sportId]: false } : cPrev,
            );
            return [...prev, champId];
          }
          return prev.filter((id) => id !== champId);
        });
      },
      sportSearchQuery,
      setSportSearchQuery,
      activeTab,
      setActiveTab,
      searchQuery,
      setSearchQuery,
      selectedDate,
      setSelectedDate,
      showTeamLogos,
      toggleTeamLogos: () => setShowTeamLogos((v) => !v),
      detailedScore,
      toggleDetailedScore: () => setDetailedScore((v) => !v),
      showSportsOnly,
      toggleSportsOnly: () => {
        setShowSportsOnly((prev) => {
          const next = !prev;
          if (!next) {
            const expanded: Record<string, boolean> = {};
            for (const s of ALL_RESULTS_SPORTS) {
              for (const c of s.championships) {
                expanded[c.id] = true;
              }
            }
            setExpandedChamps(expanded);
          } else {
            setExpandedChamps({});
          }
          return next;
        });
      },
      onlyWithVideo,
      toggleOnlyWithVideo: () => setOnlyWithVideo((v) => !v),
      showMarkedOnly,
      toggleShowMarkedOnly: () => setShowMarkedOnly((v) => !v),
      collapsedSports,
      toggleSportCollapsed: (sportId) =>
        setCollapsedSports((prev) => {
          const nextCollapsed = !prev[sportId];
          setLastToggleAction(nextCollapsed ? "collapse" : "expand");
          return { ...prev, [sportId]: nextCollapsed };
        }),
      setCollapsedSportsMap: setCollapsedSports,
      expandedChamps,
      toggleChampExpanded: (champId) =>
        setExpandedChamps((prev) => {
          const nextExpanded = !prev[champId];
          setLastToggleAction(nextExpanded ? "expand" : "collapse");
          return { ...prev, [champId]: nextExpanded };
        }),
      setExpandedChampsMap: setExpandedChamps,
      lastToggleAction,
      markedChamps,
      toggleChampMarked: (champId) =>
        setMarkedChamps((prev) => ({ ...prev, [champId]: !prev[champId] })),
      refreshResults: () => {
        setSearchQuery("");
        setSportSearchQuery("");
        setOnlyWithVideo(false);
        setShowMarkedOnly(false);
      },
    }),
    [
      selectedSportIds,
      selectedChampIds,
      sportSearchQuery,
      activeTab,
      searchQuery,
      selectedDate,
      showTeamLogos,
      detailedScore,
      showSportsOnly,
      onlyWithVideo,
      showMarkedOnly,
      collapsedSports,
      expandedChamps,
      lastToggleAction,
      markedChamps,
    ],
  );

  return (
    <ResultsContext.Provider value={value}>{children}</ResultsContext.Provider>
  );
}

export function useResultsState() {
  const ctx = useContext(ResultsContext);
  if (!ctx) {
    throw new Error("useResultsState must be used inside ResultsProvider");
  }
  return ctx;
}
