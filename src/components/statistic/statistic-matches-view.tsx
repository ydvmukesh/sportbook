"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconCaretDownFilled,
  IconCaretUpFilled,
  IconChevronLeft,
  IconChevronRight,
  IconInfoCircleFilled,
  IconMoodSad,
  IconSearch,
} from "@tabler/icons-react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  buildStatisticDatePath,
  buildStatisticGamePath,
  buildStatisticSportDatePath,
  buildStatisticTournamentPath,
  formatStatisticDateParam,
  parseStatisticDateParam,
} from "@/lib/statistic-route";
import { SbCalendar } from "@/components/ui/sb-calendar";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { StatisticBreadcrumbBar } from "@/components/statistic/statistic-breadcrumb-bar";
import { StatisticSectionHeader } from "@/components/statistic/statistic-section-header";
import type { Locale } from "@/types/sportbook";
import type {
  StatisticRouteState,
  StatisticTournamentGroup,
} from "@/types/statistic";

interface StatisticMatchesViewProps {
  locale: Locale;
  route: StatisticRouteState;
  activeDate: string;
  groups: StatisticTournamentGroup[];
}

const WEEKDAY_SHORT = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const GROUPS_PER_PAGE = 4;

function formatStepperDateLabel(dateStr: string): string {
  const parsed = parseStatisticDateParam(dateStr);
  if (!parsed) return dateStr;
  const dd = String(parsed.getDate()).padStart(2, "0");
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const yyyy = parsed.getFullYear();
  const wd = WEEKDAY_SHORT[parsed.getDay()] ?? "";
  return `${dd}.${mm}.${yyyy} ${wd}`;
}

export function StatisticMatchesView({
  locale,
  route,
  activeDate,
  groups,
}: StatisticMatchesViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!searchOpen && !calendarOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        searchOpen &&
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
      if (
        calendarOpen &&
        calendarRef.current &&
        !calendarRef.current.contains(e.target as Node)
      ) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [searchOpen, calendarOpen]);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set<string>();
    const items: {
      key: string;
      category: "TOURNAMENT" | "TEAM";
      label: string;
      sportIconToken: string;
      href?: string;
    }[] = [];

    for (const group of groups) {
      if (group.name.toLowerCase().includes(q)) {
        const key = `t:${group.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          items.push({
            key,
            category: "TOURNAMENT",
            label: group.name,
            sportIconToken: group.sportIconToken,
            href: buildStatisticTournamentPath(locale, group.sportSlug, group.id),
          });
        }
      }
      for (const m of group.matches) {
        for (const team of [m.home, m.away]) {
          if (team.toLowerCase().includes(q)) {
            const key = `team:${team.toLowerCase()}`;
            if (!seen.has(key)) {
              seen.add(key);
              items.push({
                key,
                category: "TEAM",
                label: team,
                sportIconToken: group.sportIconToken,
              });
            }
          }
        }
      }
    }
    return items.slice(0, 20);
  }, [groups, locale, searchQuery]);

  const selectedDate = useMemo(
    () => parseStatisticDateParam(activeDate),
    [activeDate],
  );

  const filteredGroups = useMemo(() => {
    const q = appliedSearch.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => {
        const groupMatch = g.name.toLowerCase().includes(q);
        const matchingRows = groupMatch
          ? g.matches
          : g.matches.filter(
            (m) =>
              m.home.toLowerCase().includes(q) ||
              m.away.toLowerCase().includes(q),
          );
        if (matchingRows.length === 0) return null;
        return { ...g, matches: matchingRows };
      })
      .filter((g): g is StatisticTournamentGroup => g !== null);
  }, [groups, appliedSearch]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredGroups.length / GROUPS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const pagedGroups = useMemo(() => {
    const start = (safePage - 1) * GROUPS_PER_PAGE;
    return filteredGroups.slice(start, start + GROUPS_PER_PAGE);
  }, [filteredGroups, safePage]);

  const navigateToDate = (date: Date) => {
    const formatted = formatStatisticDateParam(date);
    if (route.mode === "sport-date") {
      router.push(buildStatisticSportDatePath(locale, route.sportSlug, formatted));
    } else {
      router.push(buildStatisticDatePath(locale, formatted));
    }
  };

  const shiftDate = (deltaDays: number) => {
    const base = selectedDate ?? new Date(2026, 11, 30);
    const next = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + deltaDays,
    );
    navigateToDate(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <StatisticBreadcrumbBar
          ariaLabel={t(locale, "statistic.normal.breadcrumbStatistics")}
          items={[{ label: t(locale, "statistic.normal.topMatchesHeading") }]}
          rightSlot={
            <div ref={searchBoxRef} className="relative w-full sm:w-72">
              <div className="flex h-[1.875rem] w-full items-stretch border border-border-list bg-surface-main">
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSearchQuery(next);
                    if (!next.trim()) {
                      setAppliedSearch("");
                    }
                    setSearchOpen(true);
                    setCurrentPage(1);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setSearchOpen(false);
                    } else if (e.key === "Enter") {
                      setAppliedSearch(searchQuery);
                      setSearchOpen(false);
                      setCurrentPage(1);
                    }
                  }}
                  placeholder={t(locale, "statistic.normal.searchPlaceholder")}
                  aria-label={t(locale, "statistic.normal.searchPlaceholder")}
                  className="min-w-0 flex-1 border-0 bg-transparent px-2.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:bg-statistic-input-focus-bg focus:outline-none"
                />
                <span className="flex w-8 shrink-0 items-center justify-center bg-surface-main text-statistic-header-bg">
                  <IconSearch className="size-4" stroke={1.8} aria-hidden="true" />
                </span>
              </div>

              {searchOpen && searchQuery.trim().length > 0 ? (
                <div className="absolute left-0 right-0 top-full z-30 border border-t-0 border-border-list bg-surface-main shadow-md">
                  {searchSuggestions.length > 0 ? (
                    <SbScrollArea orientation="vertical" type="auto" className="max-h-56">
                      <ul className="m-0 list-none divide-y divide-border-list p-0">
                        {searchSuggestions.map((item) => (
                          <li key={item.key}>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                if (item.href) {
                                  router.push(item.href);
                                } else {
                                  setSearchQuery(item.label);
                                  setAppliedSearch(item.label);
                                  setCurrentPage(1);
                                }
                              }}
                              className="flex w-full cursor-pointer flex-col gap-0.5 px-2.5 py-1.5 text-left transition-colors outline-none hover:bg-statistic-row-hover focus-visible:bg-statistic-row-hover"
                            >
                              <span className="text-2xs font-bold uppercase leading-tight text-text-primary">
                                {item.category}
                              </span>
                              <span className="flex items-center gap-1.5 text-sm leading-tight text-nav-mid">
                                <SidebarSportIcon
                                  token={item.sportIconToken}
                                  className="h-3.5 w-3.5 shrink-0 text-text-primary"
                                />
                                <span className="truncate">{item.label}</span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </SbScrollArea>
                  ) : (
                    <div className="px-3 py-2.5 text-center text-sm uppercase text-nav-mid">
                      {t(locale, "statistic.normal.nothingFound")}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          }
        />

        {/* Date Stepper + Pagination */}
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 bg-surface-main px-2.5 sm:px-4 lg:h-10">
          <div ref={calendarRef} className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              aria-label={t(locale, "common.normal.previous")}
              className="flex h-7 w-5 cursor-pointer items-center justify-center rounded-none text-statistic-header-bg transition-colors outline-none focus:outline-none hover:bg-statistic-row-hover"
            >
              <IconChevronLeft className="size-5" stroke={2.2} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setCalendarOpen((prev) => !prev)}
              aria-expanded={calendarOpen}
              className="flex h-7 cursor-pointer items-center gap-2 rounded-none border border-border-list bg-surface-main px-3 text-md font-semibold text-text-primary transition-colors outline-none focus:outline-none hover:bg-statistic-row-hover"
            >
              <span>{formatStepperDateLabel(activeDate)}</span>
              {calendarOpen ? (
                <IconCaretUpFilled className="size-3" aria-hidden="true" />
              ) : (
                <IconCaretDownFilled className="size-3" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => shiftDate(1)}
              aria-label={t(locale, "common.normal.next")}
              className="flex h-7 w-5 cursor-pointer items-center justify-center rounded-none text-statistic-header-bg transition-colors outline-none focus:outline-none hover:bg-statistic-row-hover"
            >
              <IconChevronRight className="size-5" stroke={2.2} aria-hidden="true" />
            </button>

            {calendarOpen ? (
              <div className="absolute left-0 top-full z-30 mt-1">
                <SbCalendar
                  variant="flat"
                  selected={selectedDate}
                  disablePast={false}
                  onSelect={(date) => {
                    setCalendarOpen(false);
                    if (date) {
                      navigateToDate(date);
                    }
                  }}
                />
              </div>
            ) : null}
          </div>

          {/* Pagination */}
          <nav aria-label="Pagination" className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label={t(locale, "common.normal.previous")}
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-none text-nav-mid transition-colors outline-none focus:outline-none hover:bg-statistic-row-hover disabled:cursor-not-allowed disabled:opacity-35"
            >
              <IconChevronLeft className="size-3.5" stroke={2} aria-hidden="true" />
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              const active = pageNum === safePage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={cn(
                    "flex h-5 min-w-5 cursor-pointer items-center justify-center rounded-none px-1 text-sm tabular-nums transition-colors outline-none focus:outline-none",
                    active
                      ? "bg-nav-mid font-semibold text-text-on-nav"
                      : "text-nav-mid hover:bg-statistic-row-hover",
                  )}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label={t(locale, "common.normal.next")}
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-none text-nav-mid transition-colors outline-none focus:outline-none hover:bg-statistic-row-hover disabled:cursor-not-allowed disabled:opacity-35"
            >
              <IconChevronRight className="size-3.5" stroke={2} aria-hidden="true" />
            </button>
          </nav>
        </div>

      {/* Tournament match tables */}
      {pagedGroups.length === 0 ? (
        <div className="flex min-h-[16rem] flex-1 flex-col items-center justify-center gap-3 rounded-none bg-surface-main px-4 py-12 text-center">
          <IconMoodSad
            className="size-20 text-statistic-header-bg"
            stroke={1.75}
            aria-hidden="true"
          />
          <p className="text-base font-normal text-statistic-header-bg">
            {t(locale, "statistic.normal.noStats")}
          </p>
        </div>
      ) : (
        <SbScrollArea
          orientation="vertical"
          type="auto"
          className="min-h-0 flex-1"
        >
          <div className="flex flex-col gap-3">
            {pagedGroups.map((group) => (
              <section
                key={group.id}
                className="rounded-none border border-border-list"
              >
                <StatisticSectionHeader className="font-normal normal-case tracking-normal">
                  <SidebarSportIcon
                    token={group.sportIconToken}
                    className="size-5.5 shrink-0 text-text-on-nav"
                  />
                  <SidebarSportIcon
                    token={group.flagToken}
                    className="size-5.5 shrink-0"
                  />
                  <Link
                    href={buildStatisticTournamentPath(
                      locale,
                      group.sportSlug,
                      group.id,
                    )}
                    className="truncate hover:underline"
                  >
                    {group.name}
                  </Link>
                </StatisticSectionHeader>

                <div className="overflow-x-auto overflow-y-hidden md:overflow-visible">
                  <table className="w-full border-collapse">
                    <tbody className="divide-y divide-border-list">
                      {group.matches.map((row) => {
                        const periodScores =
                          row.periodScores && row.periodScores.length > 0
                            ? row.periodScores
                            : ["0 : 0", "0 : 0"];
                        const targetHref = buildStatisticGamePath(
                          locale,
                          group.sportSlug,
                          row.id,
                        );
                        return (
                          <tr
                            key={row.id}
                            tabIndex={0}
                            role="link"
                            onClick={() => router.push(targetHref)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                router.push(targetHref);
                              }
                            }}
                            className="cursor-pointer bg-surface-main text-sm font-normal text-text-primary transition-colors outline-none focus-visible:bg-statistic-item-active focus-visible:text-text-on-nav hover:bg-statistic-item-active hover:text-text-on-nav"
                          >
                            <td className="w-[15%] min-w-[7.125rem] whitespace-nowrap px-3 py-0 tabular-nums">
                              {row.dateTime}
                            </td>
                            <td className="w-[15%] min-w-[5rem] whitespace-nowrap px-3 py-0">
                              {row.status === "finished"
                                ? t(locale, "statistic.normal.matchFinished")
                                : t(locale, "statistic.normal.matchUpcoming")}
                            </td>
                            <td className="w-[32%] min-w-[14.0625rem] whitespace-nowrap px-3 py-0 text-right">
                              {row.home}
                            </td>
                            <td className="h-[1.625rem] w-[6%] min-w-[7.5rem] p-0">
                              <div className="relative flex h-[1.625rem] w-full items-center justify-center bg-statistic-score-bg px-2 font-normal tabular-nums text-text-on-nav">
                                <span>{row.score}</span>
                                {row.hasInfo ? (
                                  <>
                                    <button
                                      type="button"
                                      aria-label={row.score}
                                      onClick={(e) => e.stopPropagation()}
                                      className="peer/info absolute right-1.5 flex cursor-pointer items-center justify-center text-text-on-nav outline-none focus:outline-none"
                                    >
                                      <IconInfoCircleFilled
                                        className="size-4"
                                        aria-hidden="true"
                                      />
                                    </button>
                                    <div
                                      role="tooltip"
                                      className="pointer-events-none invisible absolute left-1/2 top-full z-40 w-[4.5rem] -translate-x-1/2 divide-y divide-white/20 border border-white/25 bg-statistic-header-bg text-center text-sm font-medium tabular-nums text-text-on-nav shadow-md peer-hover/info:visible peer-focus-visible/info:visible"
                                    >
                                      {periodScores.map((period, pIdx) => (
                                        <div key={pIdx} className="py-1">
                                          {period}
                                        </div>
                                      ))}
                                    </div>
                                  </>
                                ) : null}
                              </div>
                            </td>
                            <td className="w-[32%] min-w-[14.0625rem] whitespace-nowrap px-3 py-0 text-left">
                              {row.away}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        </SbScrollArea>
      )}
    </div>
  );
}
