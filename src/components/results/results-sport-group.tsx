"use client";

import { useState } from "react";
import {
  IconCheck,
  IconChevronDown,
  IconChevronsUp,
  IconChevronUp,
  IconTrophyFilled,
} from "@tabler/icons-react";
import Image from "next/image";
import {
  ResultsMatchRow,
  type ResultMatchItem,
} from "@/components/results/results-match-row";
import type { ResultMatchStatItem } from "@/components/results/results-match-stats-table";
import type { ResultsModeTab } from "@/components/results/results-toolbar";
import type {
  ResultZoneEventItem,
  ResultZoneHalfGroup,
} from "@/components/results/results-zone-events-table";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { cn } from "@/lib/cn";
import type { Locale } from "@/types/sportbook";

export type {
  ResultMatchItem,
  ResultMatchStatItem,
  ResultZoneEventItem,
  ResultZoneHalfGroup,
};

export type ResultChampionshipItem = {
  id: string;
  name: string;
  mode: "sports" | "live" | "zone";
  logoSrc?: string;
  count?: number;
  matches: ResultMatchItem[];
};

export type ResultSportGroupItem = {
  id: string;
  name: string;
  iconToken: string;
  championships: ResultChampionshipItem[];
};

type ResultsSportGroupProps = {
  locale: Locale;
  activeTab?: ResultsModeTab;
  sport: ResultSportGroupItem;
  sportCollapsed: boolean;
  onToggleSport: () => void;
  expandedChamps: Record<string, boolean>;
  onToggleChamp: (champId: string) => void;
  markedChamps: Record<string, boolean>;
  onToggleMarkChamp: (champId: string) => void;
  showTeamLogos: boolean;
  detailedScore: boolean;
};

/** Collapsible sport section containing championship accordion rows and match results. */
export function ResultsSportGroup({
  locale,
  activeTab = "sports",
  sport,
  sportCollapsed,
  onToggleSport,
  expandedChamps,
  onToggleChamp,
  markedChamps,
  onToggleMarkChamp,
  showTeamLogos,
  detailedScore,
}: ResultsSportGroupProps) {
  const [expandedMatches, setExpandedMatches] = useState<
    Record<string, boolean>
  >({});

  const toggleMatchExpanded = (matchId: string) => {
    setExpandedMatches((prev) => ({ ...prev, [matchId]: !prev[matchId] }));
  };

  return (
    <section className="overflow-clip rounded-md border border-bet-slip-divider bg-surface-main shadow-xs">
      <button
        type="button"
        aria-expanded={!sportCollapsed}
        onClick={onToggleSport}
        className="flex h-9 w-full cursor-pointer items-center justify-between border-0 border-b border-border-list bg-surface-panel px-3 text-left text-md font-medium text-sidebar-menu-section-label transition-colors hover:bg-champ-head lg:sticky lg:top-[var(--sticky-sidebar-top)] lg:z-10 lg:will-change-transform"
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <SidebarSportIcon
            token={sport.iconToken}
            className="size-5 shrink-0 text-sidebar-menu-section-label"
          />
          <span className="truncate">{sport.name}</span>
        </span>
        <IconChevronsUp
          className={cn(
            "size-4.5 shrink-0 text-sidebar-menu-section-label transition-transform",
            sportCollapsed && "rotate-180",
          )}
          stroke={2.5}
          aria-hidden
        />
      </button>

      {!sportCollapsed ? (
        <ul className="m-0 flex list-none flex-col gap-1 bg-surface-main p-1">
          {sport.championships.map((champ) => {
            const hasMatches = champ.matches.length > 0;
            const isExpanded = hasMatches && Boolean(expandedChamps[champ.id]);
            const isMarked = Boolean(markedChamps[champ.id]);
            return (
              <li
                key={champ.id}
                className="flex flex-col overflow-hidden rounded-md border border-border-list bg-express-surface"
              >
                <div className="flex min-h-8 items-center justify-between gap-2 px-2.5 py-1 transition-colors hover:bg-sidebar-menu-section-band">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isMarked}
                      aria-label={champ.name}
                      onClick={() => onToggleMarkChamp(champ.id)}
                      className={cn(
                        "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors",
                        isMarked
                          ? "border-nav-mid bg-nav-mid text-text-on-nav"
                          : "border-bet-slip-divider bg-surface-main text-transparent hover:border-nav-mid",
                      )}
                    >
                      <IconCheck className="size-3" stroke={3} aria-hidden />
                    </button>
                    <span
                      aria-hidden="true"
                      className="h-4 w-px shrink-0 bg-bet-slip-divider"
                    />
                    {champ.logoSrc ? (
                      <Image
                        src={champ.logoSrc}
                        alt=""
                        width={16}
                        height={16}
                        className="size-4 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <IconTrophyFilled
                        className="size-4 shrink-0 text-trophy-gold"
                        aria-hidden
                      />
                    )}
                    {hasMatches ? (
                      <button
                        type="button"
                        onClick={() => onToggleChamp(champ.id)}
                        className="min-w-0 flex-1 cursor-pointer truncate border-0 bg-transparent p-0 text-left text-md font-normal text-text-primary"
                      >
                        {champ.name}
                      </button>
                    ) : (
                      <span className="min-w-0 flex-1 truncate text-md font-normal text-text-primary">
                        {champ.name}
                      </span>
                    )}
                  </div>
                  {hasMatches ? (
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-label={champ.name}
                      onClick={() => onToggleChamp(champ.id)}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-text-primary"
                    >
                      {isExpanded ? (
                        <IconChevronUp
                          className="size-4"
                          stroke={2.5}
                          aria-hidden
                        />
                      ) : (
                        <IconChevronDown
                          className="size-4"
                          stroke={2.5}
                          aria-hidden
                        />
                      )}
                    </button>
                  ) : null}
                </div>

                {isExpanded && hasMatches ? (
                  <div className="flex flex-col gap-0.5 p-1 pt-0">
                    {champ.matches.map((match) => (
                      <ResultsMatchRow
                        key={match.id}
                        locale={locale}
                        activeTab={activeTab}
                        match={match}
                        showTeamLogos={showTeamLogos}
                        detailedScore={detailedScore}
                        isExpanded={Boolean(expandedMatches[match.id])}
                        onToggleExpand={() => toggleMatchExpanded(match.id)}
                      />
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
