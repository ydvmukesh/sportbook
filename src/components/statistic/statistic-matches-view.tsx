"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconInfoCircle,
  IconSearch,
} from "@tabler/icons-react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  buildStatisticDatePath,
  buildStatisticSportDatePath,
  buildStatisticTournamentPath,
  formatStatisticDateParam,
  parseStatisticDateParam,
} from "@/lib/statistic-route";
import { SbCalendar } from "@/components/ui/sb-calendar";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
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
  const wd = WEEKDAY_SHORT[parsed.getDay()] ?? "";
  return `${dd}.${mm} ${wd}`;
}

export function StatisticMatchesView({
  locale,
  route,
  activeDate,
  groups,
}: StatisticMatchesViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const selectedDate = useMemo(
    () => parseStatisticDateParam(activeDate),
    [activeDate],
  );

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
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
  }, [groups, searchQuery]);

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
    <div className="rounded-b-sm border border-t-0 border-border-list bg-surface-main p-3">
      {/* Heading + Search */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-list pb-3">
        <h1 className="m-0 text-sm font-semibold uppercase tracking-wide text-nav-mid">
          {t(locale, "statistic.normal.topMatchesHeading")}
        </h1>
        <div className="relative flex w-full items-center sm:w-64">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={t(locale, "statistic.normal.searchPlaceholder")}
            aria-label={t(locale, "statistic.normal.searchPlaceholder")}
            className="h-8 w-full rounded-sm border border-border-list bg-surface-main pl-2.5 pr-8 text-sm text-text-primary placeholder:text-text-muted focus:border-nav-mid focus:outline-none"
          />
          <IconSearch
            size={15}
            stroke={1.8}
            className="pointer-events-none absolute right-2.5 text-nav-mid"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Date Stepper + Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
        <div className="relative flex items-center gap-1">
          <button
            type="button"
            onClick={() => shiftDate(-1)}
            aria-label={t(locale, "common.normal.previous")}
            className="flex h-8 w-8 items-center justify-center rounded-sm text-text-primary transition-colors hover:bg-sidebar-row-active"
          >
            <IconChevronLeft size={16} stroke={2} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setCalendarOpen((prev) => !prev)}
            aria-expanded={calendarOpen}
            className="flex h-8 items-center gap-2 rounded-sm border border-border-list bg-surface-main px-3 text-sm font-semibold text-text-primary transition-colors hover:bg-sidebar-menu-section-band"
          >
            <span>{formatStepperDateLabel(activeDate)}</span>
            <IconChevronDown size={14} stroke={2} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => shiftDate(1)}
            aria-label={t(locale, "common.normal.next")}
            className="flex h-8 w-8 items-center justify-center rounded-sm text-text-primary transition-colors hover:bg-sidebar-row-active"
          >
            <IconChevronRight size={16} stroke={2} aria-hidden="true" />
          </button>

          {calendarOpen ? (
            <div className="absolute left-0 top-10 z-30 rounded-md border border-border-list bg-surface-main p-2 shadow-lg">
              <SbCalendar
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
            className="flex h-7 w-7 items-center justify-center rounded-sm text-text-primary transition-colors hover:bg-sidebar-row-active disabled:opacity-40"
          >
            <IconChevronLeft size={14} stroke={2} aria-hidden="true" />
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
                  "flex h-7 min-w-7 items-center justify-center rounded-sm px-2 text-sm tabular-nums transition-colors",
                  active
                    ? "bg-nav-mid font-semibold text-text-on-nav"
                    : "text-text-primary hover:bg-sidebar-row-active",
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
            className="flex h-7 w-7 items-center justify-center rounded-sm text-text-primary transition-colors hover:bg-sidebar-row-active disabled:opacity-40"
          >
            <IconChevronRight size={14} stroke={2} aria-hidden="true" />
          </button>
        </nav>
      </div>

      {/* Tournament match tables */}
      <div className="flex flex-col gap-3">
        {pagedGroups.length === 0 ? (
          <div className="rounded-sm border border-border-list bg-sidebar-menu-section-band px-4 py-8 text-center text-sm text-text-muted">
            {t(locale, "common.normal.noResults")}
          </div>
        ) : (
          pagedGroups.map((group) => (
            <section
              key={group.id}
              className="overflow-hidden rounded-sm border border-border-list"
            >
              <header className="flex items-center gap-2 bg-primary-hover px-3 py-2 text-sm font-semibold text-text-on-nav">
                <SidebarSportIcon
                  token={group.sportIconToken}
                  className="h-4 w-4 shrink-0 text-text-on-nav"
                />
                <SidebarSportIcon
                  token={group.flagToken}
                  className="h-4 w-4 shrink-0"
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
              </header>

              <div className="divide-y divide-border-list">
                {group.matches.map((row, idx) => (
                  <div
                    key={row.id}
                    className={cn(
                      "flex flex-col gap-1 px-3 py-2 text-sm md:flex-row md:items-center md:gap-3",
                      idx % 2 === 0
                        ? "bg-surface-main"
                        : "bg-sidebar-menu-section-band",
                    )}
                  >
                    <div className="w-32 shrink-0 tabular-nums text-text-primary">
                      {row.dateTime}
                    </div>
                    <div className="min-w-0 flex-1 text-text-primary">
                      {row.status === "finished"
                        ? t(locale, "statistic.normal.matchFinished")
                        : t(locale, "statistic.normal.matchUpcoming")}
                    </div>
                    <div className="flex items-center gap-2 md:w-[28rem] md:shrink-0">
                      <span className="min-w-0 flex-1 truncate text-right text-text-primary">
                        {row.home}
                      </span>
                      <span className="relative flex h-7 w-28 shrink-0 items-center justify-center rounded-sm bg-nav-mid px-2 font-semibold tabular-nums text-text-on-nav">
                        <span>{row.score}</span>
                        {row.hasInfo ? (
                          <IconInfoCircle
                            size={14}
                            stroke={2}
                            className="absolute right-1.5 text-text-on-nav"
                            aria-hidden="true"
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-left text-text-primary">
                        {row.away}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
