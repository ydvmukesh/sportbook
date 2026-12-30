"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  IconChevronDown,
  IconChevronUp,
  IconCircleXFilled,
  IconSearch,
  IconTrophyFilled,
} from "@tabler/icons-react";
import { LeftSidebarCollapsedRail } from "@/components/layout/shell/left-sidebar-collapsed-rail";
import { useLeftSidebar } from "@/components/layout/shell/left-sidebar-provider";
import { LeftSidebarShell } from "@/components/layout/shell/left-sidebar-shell";
import { useResultsState } from "@/components/results/results-provider";
import type { ResultSportGroupItem } from "@/types/results";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportsMenuFeed, SportsMenuLiveMeta } from "@/types/sportbook";

type ResultsSidebarProps = {
  locale: Locale;
  menu: SportsMenuFeed;
  liveMeta: SportsMenuLiveMeta;
  sports: ResultSportGroupItem[];
};

/** Dedicated left sidebar for `/[locale]/results` matching `w-sidebar` (254px) and `SportsSidebar` shell geometry. */
export function ResultsSidebar({
  locale,
  menu,
  liveMeta,
  sports,
}: ResultsSidebarProps) {
  const { collapsed } = useLeftSidebar();
  const {
    activeTab,
    selectedSportIds,
    toggleSportSelected,
    selectedChampIds,
    toggleChampSelected,
    sportSearchQuery,
    setSportSearchQuery,
  } = useResultsState();
  const [expandedSidebarSports, setExpandedSidebarSports] = useState<
    Record<string, boolean>
  >({});

  const visibleSports = useMemo(() => {
    const q = sportSearchQuery.trim().toLowerCase();
    if (!q) return sports;
    return sports.filter((s) => s.name.toLowerCase().includes(q));
  }, [sportSearchQuery, sports]);

  if (activeTab === "zone") {
    return null;
  }

  return (
    <LeftSidebarShell
      locale={locale}
      collapsed={collapsed}
      hideToolbar
      collapsedRail={
        <LeftSidebarCollapsedRail
          locale={locale}
          menu={menu}
          liveMeta={liveMeta}
        />
      }
    >
      <div
        data-ui="results-sidebar"
        className="flex flex-col overflow-hidden rounded-lg bg-surface-main shadow-[var(--shadow-deck-elevated)]"
      >
        <div className="bg-nav-mid px-3 pt-2 pb-1.5 text-md font-medium text-text-on-nav">
          {t(locale, "results.normal.title")}
        </div>

        <div className="bg-nav-mid px-2 pb-2">
          <label className="relative block w-full">
            <span className="sr-only">
              {t(locale, "results.normal.searchSportPlaceholder")}
            </span>
            <input
              type="text"
              value={sportSearchQuery}
              onChange={(e) => setSportSearchQuery(e.target.value)}
              placeholder={t(locale, "results.normal.searchSportPlaceholder")}
              className={cn(
                "h-control w-full rounded-md border border-border-list bg-surface-main pl-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none focus-visible:border-nav-mid",
                sportSearchQuery ? "pr-12" : "pr-8",
              )}
            />
            {sportSearchQuery ? (
              <button
                type="button"
                aria-label={t(locale, "common.normal.clear")}
                onClick={() => setSportSearchQuery("")}
                className="absolute top-1/2 right-7 inline-flex size-4 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-text-muted hover:text-text-primary"
              >
                <IconCircleXFilled className="size-3.5" aria-hidden />
              </button>
            ) : null}
            <IconSearch
              className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-nav-mid"
              stroke={2}
              aria-hidden
            />
          </label>
        </div>

        <ul className="m-0 list-none divide-y divide-border-list p-0">
          {visibleSports.map((sport) => {
            const isSelected = selectedSportIds.includes(sport.id);
            const isExpanded = Boolean(expandedSidebarSports[sport.id]);
            const hasChamps = sport.championships.length > 0;
            return (
              <li key={sport.id} className="flex flex-col">
                <div
                  className={cn(
                    "flex min-h-8 items-stretch",
                    isSelected
                      ? "bg-nav-mid text-text-on-nav"
                      : "bg-surface-main text-text-primary",
                  )}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      toggleSportSelected(
                        sport.id,
                        sport.championships.map((c) => c.id),
                      )
                    }
                    className={cn(
                      "flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent px-2.5 py-1.5 text-left text-md font-normal text-inherit transition-colors",
                      isSelected
                        ? "hover:bg-primary-emphasis"
                        : "hover:bg-sidebar-row-active",
                    )}
                  >
                    <SidebarSportIcon
                      token={sport.iconToken}
                      className={cn(
                        "size-4.5 shrink-0",
                        isSelected ? "text-text-on-nav" : "text-nav-mid",
                      )}
                    />
                    <span className="truncate">{sport.name}</span>
                  </button>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={sport.name}
                    onClick={() =>
                      setExpandedSidebarSports((prev) => ({
                        ...prev,
                        [sport.id]: !prev[sport.id],
                      }))
                    }
                    className={cn(
                      "flex w-8 shrink-0 cursor-pointer items-center justify-center border-0 border-l bg-transparent p-0 text-inherit transition-colors",
                      isSelected
                        ? "border-white/15 hover:bg-primary-emphasis"
                        : "border-border-list hover:bg-sidebar-row-active",
                    )}
                  >
                    {isExpanded ? (
                      <IconChevronUp className="size-4" stroke={2} aria-hidden />
                    ) : (
                      <IconChevronDown className="size-4" stroke={2} aria-hidden />
                    )}
                  </button>
                </div>

                {isExpanded && hasChamps ? (
                  <ul className="m-0 list-none divide-y divide-surface-main/80 bg-sidebar-row-active p-0">
                    {sport.championships.map((champ) => {
                      const isChampSelected = selectedChampIds.includes(champ.id);
                      return (
                        <li key={champ.id}>
                          <button
                            type="button"
                            aria-pressed={isChampSelected}
                            onClick={() => toggleChampSelected(champ.id, sport.id)}
                            className={cn(
                              "flex w-full cursor-pointer items-center gap-2 border-0 px-2.5 py-1.5 text-left text-md leading-snug transition-colors",
                              isChampSelected
                                ? "bg-primary/80 text-text-on-nav hover:bg-primary/90"
                                : "bg-transparent text-text-primary hover:bg-sidebar-subrow-hover",
                            )}
                          >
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
                            <span className="min-w-0 flex-1">
                              {champ.name} ({champ.count ?? champ.matches.length})
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </LeftSidebarShell>
  );
}
