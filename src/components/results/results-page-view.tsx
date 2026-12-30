"use client";

import { useMemo, useTransition } from "react";
import { NoBetsState } from "@/components/dashboard/no-bets-state";
import { useResultsState } from "@/components/results/results-provider";
import { ResultsFeedSkeleton } from "@/components/results/results-skeleton";
import {
  ResultsSportGroup,
} from "@/components/results/results-sport-group";
import type { ResultSportGroupItem } from "@/types/results";
import { ResultsToolbar } from "@/components/results/results-toolbar";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type ResultsPageViewProps = {
  locale: Locale;
  sports: ResultSportGroupItem[];
};

/** Main `/en/results` view synced with `ResultsSidebar` via `ResultsProvider`. */
export function ResultsPageView({ locale, sports }: ResultsPageViewProps) {
  const [isPending, startTransition] = useTransition();
  const {
    selectedSportIds,
    selectedChampIds,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedDate,
    setSelectedDate,
    showTeamLogos,
    toggleTeamLogos,
    detailedScore,
    toggleDetailedScore,
    showSportsOnly,
    toggleSportsOnly,
    onlyWithVideo,
    toggleOnlyWithVideo,
    showMarkedOnly,
    toggleShowMarkedOnly,
    collapsedSports,
    toggleSportCollapsed,
    setCollapsedSportsMap,
    expandedChamps,
    toggleChampExpanded,
    setExpandedChampsMap,
    lastToggleAction,
    markedChamps,
    toggleChampMarked,
    refreshResults,
  } = useResultsState();

  const allChampIds = useMemo(
    () => sports.flatMap((s) => s.championships.map((c) => c.id)),
    [sports],
  );

  const filteredSports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sports.filter(
      (sport) =>
        selectedSportIds.length === 0 || selectedSportIds.includes(sport.id),
    )
      .map((sport) => {
        const sportHasSelectedChamps = sport.championships.some((c) =>
          selectedChampIds.includes(c.id),
        );
        const championships = sport.championships
          .filter((champ) => {
            if (sportHasSelectedChamps && !selectedChampIds.includes(champ.id)) {
              return false;
            }
            if (activeTab === "live" && champ.mode !== "live") {
              return false;
            }
            if (
              activeTab === "zone" &&
              champ.mode !== "zone" &&
              !champ.matches.some((m) => Boolean(m.zoneEvents?.length))
            ) {
              return false;
            }
            if (showMarkedOnly && !markedChamps[champ.id]) {
              return false;
            }
            if (onlyWithVideo && !champ.matches.some((m) => m.hasVideo)) {
              return false;
            }
            if (!q) return true;
            return (
              champ.name.toLowerCase().includes(q) ||
              sport.name.toLowerCase().includes(q) ||
              champ.matches.some(
                (m) =>
                  m.home.toLowerCase().includes(q) ||
                  m.away.toLowerCase().includes(q),
              )
            );
          })
          .map((champ) => ({
            ...champ,
            matches: onlyWithVideo
              ? champ.matches.filter((m) => m.hasVideo)
              : champ.matches,
          }));

        return { ...sport, championships };
      })
      .filter((sport) => sport.championships.length > 0);
  }, [
    sports,
    selectedSportIds,
    selectedChampIds,
    activeTab,
    searchQuery,
    showMarkedOnly,
    markedChamps,
    onlyWithVideo,
  ]);

  const allCollapsed =
    filteredSports.length > 0 &&
    filteredSports.every((s) => Boolean(collapsedSports[s.id]));
  const allExpanded =
    filteredSports.length > 0 &&
    filteredSports.every((s) => !collapsedSports[s.id]);

  const shouldExpandOnToggleAll = allCollapsed
    ? true
    : allExpanded
      ? false
      : lastToggleAction === "expand";

  const handleToggleAll = () => {
    const expandAll = shouldExpandOnToggleAll;
    const map: Record<string, boolean> = {};
    for (const s of filteredSports) {
      map[s.id] = !expandAll;
    }
    setCollapsedSportsMap(map);
    if (!expandAll) {
      setExpandedChampsMap({});
    } else if (!showSportsOnly) {
      const champMap: Record<string, boolean> = {};
      for (const s of filteredSports) {
        for (const c of s.championships) {
          champMap[c.id] = true;
        }
      }
      setExpandedChampsMap(champMap);
    }
  };

  return (
    <div data-ui="results-page" className="flex flex-col">
      <ResultsToolbar
        locale={locale}
        activeTab={activeTab}
        onTabChange={(tab) => startTransition(() => setActiveTab(tab))}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedDate={selectedDate}
        onDateChange={(date) => startTransition(() => setSelectedDate(date))}
        showTeamLogos={showTeamLogos}
        onToggleTeamLogos={toggleTeamLogos}
        detailedScore={detailedScore}
        onToggleDetailedScore={toggleDetailedScore}
        showSportsOnly={showSportsOnly}
        onToggleSportsOnly={() => toggleSportsOnly(allChampIds)}
        onlyWithVideo={onlyWithVideo}
        onToggleOnlyWithVideo={toggleOnlyWithVideo}
        showMarkedOnly={showMarkedOnly}
        onToggleShowMarkedOnly={toggleShowMarkedOnly}
        allCollapsed={shouldExpandOnToggleAll}
        onToggleAll={handleToggleAll}
        onRefresh={() => startTransition(() => refreshResults())}
      />

      {isPending ? (
        <ResultsFeedSkeleton locale={locale} />
      ) : filteredSports.length === 0 ? (
        <NoBetsState
          locale={locale}
          roundedBottom
          title={t(locale, "match.normal.nothingFound")}
          subtitle={t(locale, "match.normal.tryAdjustingFilter")}
        />
      ) : (
        <div className="flex flex-col gap-1.5 rounded-b-lg bg-surface-main p-1">
          {filteredSports.map((sport) => (
            <ResultsSportGroup
              key={sport.id}
              locale={locale}
              activeTab={activeTab}
              sport={sport}
              sportCollapsed={Boolean(collapsedSports[sport.id])}
              onToggleSport={() => toggleSportCollapsed(sport.id)}
              expandedChamps={expandedChamps}
              onToggleChamp={toggleChampExpanded}
              markedChamps={markedChamps}
              onToggleMarkChamp={toggleChampMarked}
              showTeamLogos={showTeamLogos}
              detailedScore={detailedScore}
            />
          ))}
        </div>
      )}
    </div>
  );
}
