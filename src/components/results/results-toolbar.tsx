"use client";

import { useEffect, useRef, useState } from "react";
import {
  IconCalendar,
  IconCheck,
  IconChevronsDown,
  IconChevronsUp,
  IconRefresh,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { SbCalendar } from "@/components/ui/sb-calendar";
import { SbSearchInput } from "@/components/ui/sb-search-input";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

export type ResultsModeTab = "sports" | "live" | "zone";

type ResultsToolbarProps = {
  locale: Locale;
  activeTab: ResultsModeTab;
  onTabChange: (tab: ResultsModeTab) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedDate: string;
  onDateChange: (value: string) => void;
  showTeamLogos: boolean;
  onToggleTeamLogos: () => void;
  detailedScore: boolean;
  onToggleDetailedScore: () => void;
  showSportsOnly: boolean;
  onToggleSportsOnly: () => void;
  onlyWithVideo: boolean;
  onToggleOnlyWithVideo: () => void;
  showMarkedOnly: boolean;
  onToggleShowMarkedOnly: () => void;
  allCollapsed: boolean;
  onToggleAll: () => void;
  onRefresh: () => void;
};

type FilterCheckboxProps = {
  label: string;
  checked: boolean;
  onChange: () => void;
};

function FilterCheckbox({ label, checked, onChange }: FilterCheckboxProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-1.5 select-none text-md text-text-on-nav">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={onChange}
        className={cn(
          "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-surface-main bg-surface-main transition-colors",
          checked ? "text-nav-mid" : "text-transparent",
        )}
      >
        <IconCheck className="size-3" stroke={3} aria-hidden />
      </button>
      <span>{label}</span>
    </label>
  );
}

/** Top mode tabs, tournament search, date selector, and filter checkboxes for `/en/results`. */
export function ResultsToolbar({
  locale,
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  selectedDate,
  onDateChange,
  showTeamLogos,
  onToggleTeamLogos,
  detailedScore,
  onToggleDetailedScore,
  showSportsOnly,
  onToggleSportsOnly,
  onlyWithVideo,
  onToggleOnlyWithVideo,
  showMarkedOnly,
  onToggleShowMarkedOnly,
  allCollapsed,
  onToggleAll,
  onRefresh,
}: ResultsToolbarProps) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!calendarOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setCalendarOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCalendarOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [calendarOpen]);

  const parsedDate = (() => {
    const [y, m, d] = selectedDate.split("-").map(Number);
    if (!y || !m || !d) return new Date(2026, 11, 30);
    return new Date(y, m - 1, d);
  })();

  const formattedDate = `${String(parsedDate.getDate()).padStart(2, "0")}/${String(parsedDate.getMonth() + 1).padStart(2, "0")}/${parsedDate.getFullYear()}`;

  const toIsoDate = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const tabs: { id: ResultsModeTab; label: string }[] = [
    { id: "sports", label: t(locale, "results.normal.tabSports") },
    { id: "live", label: t(locale, "results.normal.tabLive") },
    { id: "zone", label: t(locale, "results.normal.tabZone") },
  ];

  return (
    <div className="rounded-t-lg bg-nav-mid text-text-on-nav">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-lg border-b border-black/25 px-3">
        <div className="flex items-center gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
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
        <div className="py-1.5">
          <SbSearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder={t(locale, "results.normal.searchTournamentPlaceholder")}
            ariaLabel={t(locale, "results.normal.searchTournamentPlaceholder")}
            inputClassName="w-56 sm:w-64"
          />
        </div>
      </div>

      <div className="flex min-h-10 flex-wrap items-stretch justify-between gap-2 bg-primary-hover pl-3 pr-0">
        <div className="flex flex-wrap items-stretch gap-3">
          {activeTab !== "live" ? (
            <div
              ref={calendarRef}
              className="relative flex items-center border-r border-black/25 py-1.5 pr-3"
            >
              <button
                type="button"
                aria-expanded={calendarOpen}
                aria-label="Results date"
                onClick={() => setCalendarOpen((prev) => !prev)}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-2 rounded-md border bg-surface-main px-2.5 text-sm tabular-nums text-nav-mid transition-colors",
                  calendarOpen ? "border-score-live" : "border-transparent",
                )}
              >
                <span>{formattedDate}</span>
                <IconCalendar className="size-4 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
              </button>
              {calendarOpen ? (
                <div className="absolute top-full left-0 z-50 mt-1 w-[15.5rem] rounded-lg border border-dropdown-row-border bg-surface-main shadow-lg">
                  <SbCalendar
                    selected={parsedDate}
                    minDate={new Date(2020, 0, 1)}
                    disableFuture
                    todayLabel={t(locale, "sidebar.normal.sportsTimeToday")}
                    onSelect={(date) => {
                      if (date) {
                        onDateChange(toIsoDate(date));
                      }
                      setCalendarOpen(false);
                    }}
                    className="border-0 shadow-none"
                  />
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 py-1.5">
            {activeTab !== "zone" ? (
              <FilterCheckbox
                label={t(locale, "results.normal.showTeamLogos")}
                checked={showTeamLogos}
                onChange={onToggleTeamLogos}
              />
            ) : null}
            {activeTab === "sports" ? (
              <FilterCheckbox
                label={t(locale, "results.normal.detailedScore")}
                checked={detailedScore}
                onChange={onToggleDetailedScore}
              />
            ) : null}
            {activeTab !== "zone" ? (
              <FilterCheckbox
                label={t(locale, "results.normal.showSportsOnly")}
                checked={showSportsOnly}
                onChange={onToggleSportsOnly}
              />
            ) : null}
            {activeTab === "sports" ? (
              <FilterCheckbox
                label={t(locale, "results.normal.onlyWithVideo")}
                checked={onlyWithVideo}
                onChange={onToggleOnlyWithVideo}
              />
            ) : null}
            <FilterCheckbox
              label={t(locale, "results.normal.showMarkedOnly")}
              checked={showMarkedOnly}
              onChange={onToggleShowMarkedOnly}
            />
          </div>
        </div>

        <div className="flex items-stretch">
          <SbTooltip content={t(locale, "results.normal.refresh")}>
            <button
              type="button"
              aria-label={t(locale, "results.normal.refresh")}
              onClick={onRefresh}
              className="mr-2 inline-flex size-7 cursor-pointer items-center justify-center self-center rounded-md border-0 bg-nav-mid text-text-on-nav transition-colors hover:bg-primary-emphasis"
            >
              <IconRefresh className="size-4" stroke={1.75} aria-hidden />
            </button>
          </SbTooltip>
          <SbTooltip
            content={
              allCollapsed
                ? t(locale, "results.normal.expandAll")
                : t(locale, "results.normal.collapseAll")
            }
          >
            <button
              type="button"
              aria-label={
                allCollapsed
                  ? t(locale, "results.normal.expandAll")
                  : t(locale, "results.normal.collapseAll")
              }
              onClick={onToggleAll}
              className="inline-flex w-10 cursor-pointer items-center justify-center border-0 border-l border-black/25 bg-transparent text-text-on-nav transition-colors hover:bg-button-primary-hover"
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
    </div>
  );
}
