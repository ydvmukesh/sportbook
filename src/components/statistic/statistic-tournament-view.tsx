"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconCaretDownFilled,
  IconCaretUpFilled,
  IconChartBar,
  IconSearch,
  IconUsers,
} from "@tabler/icons-react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  buildStatisticGamePath,
  buildStatisticPath,
  buildStatisticSportDatePath,
  buildStatisticTeamPath,
  DEFAULT_STATISTIC_DATE,
} from "@/lib/statistic-route";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { StatisticBreadcrumbBar } from "@/components/statistic/statistic-breadcrumb-bar";
import { StatisticSectionHeader } from "@/components/statistic/statistic-section-header";
import type { Locale } from "@/types/sportbook";
import type {
  StatisticMatchRow,
  StatisticTournamentDetail,
} from "@/types/statistic";

function TournamentMatchesCard({
  title,
  matches,
  open,
  onToggle,
  locale,
  sportSlug,
}: {
  title: string;
  matches: StatisticMatchRow[];
  open: boolean;
  onToggle: () => void;
  locale: Locale;
  sportSlug: string;
}) {
  return (
    <section className="rounded-none border border-border-list bg-surface-main">
      <StatisticSectionHeader open={open} onToggle={onToggle}>
        {title}
      </StatisticSectionHeader>

      {open ? (
        <div className="divide-y divide-border-list">
          {matches.map((match) => (
            <div
              key={match.id}
              className="grid grid-cols-[5.25rem_minmax(0,1fr)_5.5rem_auto] items-center gap-x-2 bg-surface-main px-2.5 py-1 text-sm text-text-primary md:h-[1.625rem] md:grid-cols-[5.5rem_calc(50%-9.25rem)_7.5rem_calc(50%-5.75rem)_2rem] md:gap-x-0 md:px-0 md:py-0"
            >
              <span className="whitespace-nowrap tabular-nums md:pl-2.5">
                {match.dateTime}
              </span>

              <div className="flex min-w-0 flex-col leading-tight md:contents">

                <Link
                  href={buildStatisticTeamPath(
                    locale,
                    sportSlug,
                    match.home.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                  )}
                  className="truncate text-nav-mid hover:underline"
                > <div className="flex min-w-0 items-center gap-1.5 md:justify-end md:pr-2">

                    {match.home}

                    <span className="hidden size-5.5 shrink-0 items-center justify-center rounded-full bg-sidebar-row-active text-statistic-avatar-icon md:inline-flex">
                      <IconUsers className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>

                <div className="flex min-w-0 items-center gap-1.5 md:col-start-4 md:justify-start md:pl-2">
                  <span className="hidden size-5.5 shrink-0 items-center justify-center rounded-full bg-sidebar-row-active text-statistic-avatar-icon md:inline-flex">
                    <IconUsers className="size-4" aria-hidden="true" />
                  </span>
                  <Link
                    href={buildStatisticTeamPath(
                      locale,
                      sportSlug,
                      match.away.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                    )}
                    className="truncate text-nav-mid hover:underline"
                  >
                    {match.away}
                  </Link>
                </div>
              </div>

              <div className="flex h-6.5 w-22 items-center justify-center bg-statistic-score-bg px-2 font-normal tabular-nums text-text-on-nav sm:h-7 md:col-start-3 md:row-start-1 md:h-full md:w-full">
                {match.score}
              </div>

              <Link
                href={buildStatisticGamePath(locale, sportSlug, match.id)}
                aria-label={`${match.home} - ${match.away}`}
                className="inline-flex items-center justify-center text-nav-mid hover:text-text-primary md:col-start-5 md:row-start-1 md:pr-2.5"
              >
                <IconChartBar className="size-4" stroke={2} aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

interface StatisticTournamentViewProps {
  locale: Locale;
  tournament: StatisticTournamentDetail | null;
}

const FORM_BADGE_CLASS: Record<"W" | "D" | "L", string> = {
  W: "bg-statistic-item-active text-text-on-nav",
  D: "bg-statistic-form-neutral text-text-on-nav",
  L: "bg-statistic-form-loss text-text-on-nav hover:bg-statistic-form-loss-hover",
};

export function StatisticTournamentView({
  locale,
  tournament,
}: StatisticTournamentViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSeason, setSelectedSeason] = useState(
    tournament?.season ?? "2026/2027",
  );
  const [seasonOpen, setSeasonOpen] = useState(false);
  const [standingsOpen, setStandingsOpen] = useState(true);
  const [finishedOpen, setFinishedOpen] = useState(true);
  const [upcomingOpen, setUpcomingOpen] = useState(true);
  const [activeFormBadgeKey, setActiveFormBadgeKey] = useState<string | null>(
    null,
  );
  const seasonBoxRef = useRef<HTMLDivElement>(null);
  const standingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        seasonBoxRef.current &&
        !seasonBoxRef.current.contains(e.target as Node)
      ) {
        setSeasonOpen(false);
      }
      if (
        standingsRef.current &&
        !standingsRef.current.contains(e.target as Node)
      ) {
        setActiveFormBadgeKey(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSeasonOpen(false);
        setActiveFormBadgeKey(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const filteredStandings = useMemo(() => {
    if (!tournament) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tournament.standings;
    return tournament.standings.filter((row) =>
      row.team.toLowerCase().includes(q),
    );
  }, [tournament, searchQuery]);

  if (!tournament) {
    return (
      <div className="border border-border-list bg-surface-main p-6 text-center">
        <p className="mb-3 text-sm text-text-muted">
          {t(locale, "common.normal.noResults")}
        </p>
        <Link
          href={buildStatisticPath(locale)}
          className="inline-flex h-8 items-center gap-1.5 bg-nav-mid px-3 text-sm font-medium text-text-on-nav hover:bg-primary-emphasis"
        >
          <IconArrowLeft className="size-4" stroke={2} aria-hidden="true" />
          <span>{t(locale, "statistic.normal.backToOverview")}</span>
        </Link>
      </div>
    );
  }

  const seasons = tournament.seasons ?? [tournament.season];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <StatisticBreadcrumbBar
        ariaLabel={t(locale, "statistic.normal.breadcrumbStatistics")}
        items={[
          {
            label: t(locale, "statistic.normal.breadcrumbStatistics"),
            href: buildStatisticPath(locale),
          },
          {
            label: tournament.sportSlug,
            href: buildStatisticSportDatePath(
              locale,
              tournament.sportSlug,
              DEFAULT_STATISTIC_DATE,
            ),
          },
          { label: tournament.name },
        ]}
        rightSlot={
          <div className="flex h-[1.875rem] w-full items-stretch border border-border-list bg-surface-main sm:w-72">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(locale, "statistic.normal.searchPlaceholder")}
              aria-label={t(locale, "statistic.normal.searchPlaceholder")}
              className="min-w-0 flex-1 bg-transparent px-2.5 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:bg-statistic-input-focus-bg"
            />
            <span className="flex w-8 shrink-0 items-center justify-center text-statistic-header-bg">
              <IconSearch className="size-4" stroke={2} aria-hidden="true" />
            </span>
          </div>
        }
      />

      <SbScrollArea
        orientation="vertical"
        type="auto"
        className="min-h-0 flex-1"
      >
        <div className="flex flex-col gap-2">
          {/* Hero Banner (80px) */}
          <div className="relative flex h-20 items-center justify-center overflow-hidden bg-statistic-header-bg p-2.5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black/55"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black bg-[length:auto_100%] bg-center bg-no-repeat opacity-30"
              style={{
                backgroundImage:
                  'url("https://eventsstat.com/en/node-static/img/bg/default-big.jpg")',
              }}
            />
            <div className="relative z-10 flex items-center justify-center gap-2.5">
              <SidebarSportIcon
                token={tournament.flagToken ?? "flag:en"}
                className="size-5 shrink-0"
              />
              <h1 className="m-0 text-base font-medium uppercase tracking-wide text-text-on-nav">
                {tournament.name}
              </h1>
            </div>
          </div>

          {/* Season Selector */}
          <div className="sticky top-0 z-30 flex items-center border-b border-border-list bg-surface-main px-2.5 py-1.5">
            <div ref={seasonBoxRef} className="relative">
              <button
                type="button"
                onClick={() => setSeasonOpen((prev) => !prev)}
                aria-expanded={seasonOpen}
                aria-haspopup="listbox"
                className="flex h-6 w-40 cursor-pointer items-center justify-between border border-border-list bg-surface-main px-3 text-sm font-normal text-text-primary outline-none transition-colors focus:bg-statistic-input-focus-bg"
              >
                <span>{selectedSeason}</span>
                {seasonOpen ? (
                  <IconCaretUpFilled
                    className="size-3 text-statistic-header-bg"
                    aria-hidden="true"
                  />
                ) : (
                  <IconCaretDownFilled
                    className="size-3 text-statistic-header-bg"
                    aria-hidden="true"
                  />
                )}
              </button>

              {seasonOpen ? (
                <div
                  role="listbox"
                  aria-label={tournament.season}
                  className="absolute left-0 top-full z-40 w-full border border-t-0 border-border-list bg-surface-main shadow-md"
                >
                  <SbScrollArea
                    orientation="vertical"
                    type="auto"
                    className="max-h-72"
                  >
                    <div className="flex flex-col">
                      {seasons.map((season) => {
                        const isActive = season === selectedSeason;
                        return (
                          <button
                            key={season}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onClick={() => {
                              setSelectedSeason(season);
                              setSeasonOpen(false);
                            }}
                            className={cn(
                              "flex w-full cursor-pointer items-center px-3 py-1 text-left text-sm font-normal text-text-primary transition-colors outline-none hover:bg-statistic-row-hover hover:text-nav-mid",
                              isActive &&
                              "border-l-[3px] border-l-statistic-item-active pl-[calc(0.75rem-3px)]",
                            )}
                          >
                            {season}
                          </button>
                        );
                      })}
                    </div>
                  </SbScrollArea>
                </div>
              ) : null}
            </div>
          </div>

          {/* Standings Table */}
          <section className="rounded-none border border-border-list bg-surface-main">
            <StatisticSectionHeader
              open={standingsOpen}
              onToggle={() => setStandingsOpen((prev) => !prev)}
            >
              {tournament.name}
            </StatisticSectionHeader>

            {standingsOpen ? (
              <>
                <div ref={standingsRef} className="overflow-x-auto overflow-y-hidden md:overflow-visible">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="h-[1.625rem] divide-x divide-border-list/60 border-b border-border-list bg-surface-main text-nav-mid">
                        <th className="w-[3%] min-w-10 px-2 py-0 text-center font-normal">
                          {t(locale, "statistic.normal.colPos")}
                        </th>
                        <th className="w-[27%] min-w-[12rem] px-3 py-0 text-left font-normal">
                          {t(locale, "statistic.normal.colTeam")}
                        </th>
                        <th className="w-[6%] min-w-[3.25rem] px-2 py-0 text-center font-normal">
                          <SbTooltip variant="pill" side="top" content={t(locale, "statistic.normal.colMPTooltip")}>
                            <span tabIndex={0} className="inline-block cursor-default">
                              {t(locale, "statistic.normal.colMP")}
                            </span>
                          </SbTooltip>
                        </th>
                        <th className="w-[6%] min-w-[3.25rem] px-2 py-0 text-center font-normal">
                          {t(locale, "statistic.normal.colWon")}
                          <SbTooltip variant="pill" side="top" content={t(locale, "statistic.normal.colWonTooltip")}>
                            <span tabIndex={0} className="inline-block cursor-default">
                              {t(locale, "statistic.normal.colWon")}
                            </span>
                          </SbTooltip>
                        </th>
                        <th className="w-[6%] min-w-[3.25rem] px-2 py-0 text-center font-normal">
                          {t(locale, "statistic.normal.colDrawn")}
                          <SbTooltip variant="pill" side="top" content={t(locale, "statistic.normal.colDrawnTooltip")}>
                            <span tabIndex={0} className="inline-block cursor-default">
                              {t(locale, "statistic.normal.colDrawn")}
                            </span>
                          </SbTooltip>
                        </th>
                        <th className="w-[6%] min-w-[3.25rem] px-2 py-0 text-center font-normal">
                          {t(locale, "statistic.normal.colLost")}
                          <SbTooltip variant="pill" side="top" content={t(locale, "statistic.normal.colLostTooltip")}>
                            <span tabIndex={0} className="inline-block cursor-default">
                              {t(locale, "statistic.normal.colLost")}
                            </span>
                          </SbTooltip>
                        </th>
                        <th className="w-[6%] min-w-[3.25rem] px-2 py-0 text-center font-normal">
                          {t(locale, "statistic.normal.colGS")}
                          <SbTooltip variant="pill" side="top" content={t(locale, "statistic.normal.colGSTooltip")}>
                            <span tabIndex={0} className="inline-block cursor-default">
                              {t(locale, "statistic.normal.colGS")}
                            </span>
                          </SbTooltip>
                        </th>
                        <th className="w-[6%] min-w-[3.25rem] px-2 py-0 text-center font-normal">
                          {t(locale, "statistic.normal.colGC")}
                          <SbTooltip variant="pill" side="top" content={t(locale, "statistic.normal.colGCTooltip")}>
                            <span tabIndex={0} className="inline-block cursor-default">
                              {t(locale, "statistic.normal.colGC")}
                            </span>
                          </SbTooltip>
                        </th>
                        <th className="w-[12%] min-w-[6.5rem] px-2 py-0 text-center font-normal">
                          {t(locale, "statistic.normal.colGD")}
                          <SbTooltip variant="pill" side="top" content={t(locale, "statistic.normal.colGDTooltip")}>
                            <span tabIndex={0} className="inline-block cursor-default">
                              {t(locale, "statistic.normal.colGD")}
                            </span>
                          </SbTooltip>
                        </th>
                        <th className="w-[6%] min-w-[3.25rem] px-2 py-0 text-center font-normal">
                          {t(locale, "statistic.normal.colPoints")}
                        </th>
                        <th className="w-[16%] min-w-[9.5rem] px-3 py-0 text-center font-normal">
                          {t(locale, "statistic.normal.colForm")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-list">
                      {filteredStandings.map((row) => {
                        const [gfFallback, gaFallback] = row.goals.split(":");
                        const gf = row.goalsFor ?? Number(gfFallback ?? 0);
                        const ga = row.goalsAgainst ?? Number(gaFallback ?? 0);
                        const diff = gf - ga;
                        const gdText =
                          row.goalDiff ??
                          `${gf} - ${ga} | ${diff >= 0 ? `+${diff}` : diff}`;

                        return (
                          <tr
                            key={row.pos}
                            className={cn(
                              "h-[1.625rem] divide-x divide-border-list/60 text-text-primary",
                              row.zone === "cl"
                                ? "bg-statistic-zone-cl"
                                : row.zone === "el"
                                  ? "bg-statistic-zone-el"
                                  : row.zone === "rel"
                                    ? "bg-statistic-zone-rel"
                                    : "bg-surface-main",
                            )}
                          >
                            <td className="px-2 py-0 text-center tabular-nums">
                              {row.pos}
                            </td>
                            <td className="px-3 py-0 font-normal">
                              <Link
                                href={buildStatisticTeamPath(
                                  locale,
                                  tournament.sportSlug,
                                  row.team.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                                )}
                                className="inline-flex items-center gap-2 text-text-primary hover:underline"
                              >
                                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-sidebar-row-active text-statistic-avatar-icon">
                                  <IconUsers className="size-3" aria-hidden="true" />
                                </span>
                                <span>{row.team}</span>
                              </Link>
                            </td>
                            <td className="px-2 py-0 text-center tabular-nums">
                              {row.played}
                            </td>
                            <td className="px-2 py-0 text-center tabular-nums">
                              {row.won}
                            </td>
                            <td className="px-2 py-0 text-center tabular-nums">
                              {row.drawn}
                            </td>
                            <td className="px-2 py-0 text-center tabular-nums">
                              {row.lost}
                            </td>
                            <td className="px-2 py-0 text-center tabular-nums">
                              {gf}
                            </td>
                            <td className="px-2 py-0 text-center tabular-nums">
                              {ga}
                            </td>
                            <td className="whitespace-nowrap px-2 py-0 text-center tabular-nums">
                              {gdText}
                            </td>
                            <td className="px-2 py-0 text-center tabular-nums">
                              {row.points}
                            </td>
                            <td className="px-3 py-0">
                              {(() => {
                                const formList = row.form ?? [];
                                const totalBadges = 1 + formList.length;
                                const awaitingKey = `${row.pos}-awaiting`;
                                const isAwaitingOpen =
                                  activeFormBadgeKey === awaitingKey;
                                const awaitingMatch = row.upcomingMatch ?? {
                                  gameId: "sm-0101-1",
                                  date: "02/01/2027",
                                  home: row.team,
                                  away: "Opponent",
                                  score: "--:--",
                                };

                                let activeMatch: {
                                  match: typeof awaitingMatch;
                                  label: string;
                                  badgeIndex: number;
                                } | null = isAwaitingOpen
                                    ? {
                                      match: awaitingMatch,
                                      label: t(locale, "statistic.normal.awaitingResult"),
                                      badgeIndex: 0,
                                    }
                                    : null;

                                if (!activeMatch) {
                                  formList.forEach((item, fIdx) => {
                                    const badgeKey = `${row.pos}-${fIdx}`;
                                    if (activeFormBadgeKey === badgeKey) {
                                      const fallbackLabel =
                                        item === "W"
                                          ? t(locale, "statistic.normal.formWin")
                                          : item === "D"
                                            ? t(locale, "statistic.normal.formDraw")
                                            : t(locale, "statistic.normal.formLoss");
                                      activeMatch = {
                                        match: row.formMatches?.[fIdx] ?? {
                                          gameId: "sm-0101-1",
                                          date: "26/12/2026",
                                          home: row.team,
                                          away: "Opponent",
                                          score:
                                            item === "W"
                                              ? "2:0"
                                              : item === "D"
                                                ? "1:1"
                                                : "0:1",
                                        },
                                        label:
                                          row.formTooltips?.[fIdx] ??
                                          `${fallbackLabel}: ${row.team}`,
                                        badgeIndex: 1 + fIdx,
                                      };
                                    }
                                  });
                                }

                                return (
                                  <div className="relative mx-auto flex w-fit items-center justify-center gap-1">
                                    <SbTooltip
                                      variant="pill"
                                      side="top"
                                      content={t(
                                        locale,
                                        "statistic.normal.awaitingResult",
                                      )}
                                      disableTooltip={isAwaitingOpen}
                                    >
                                      <button
                                        type="button"
                                        aria-expanded={isAwaitingOpen}
                                        onClick={() =>
                                          setActiveFormBadgeKey((prev) =>
                                            prev === awaitingKey ? null : awaitingKey,
                                          )
                                        }
                                        className="inline-flex size-5 cursor-pointer items-center justify-center bg-statistic-score-bg text-xs font-semibold text-text-on-nav outline-none"
                                      >
                                        ?
                                      </button>
                                    </SbTooltip>

                                    {formList.map((item, fIdx) => {
                                      const badgeKey = `${row.pos}-${fIdx}`;
                                      const isPopoverOpen =
                                        activeFormBadgeKey === badgeKey;
                                      const fallbackLabel =
                                        item === "W"
                                          ? t(locale, "statistic.normal.formWin")
                                          : item === "D"
                                            ? t(locale, "statistic.normal.formDraw")
                                            : t(locale, "statistic.normal.formLoss");
                                      const tooltipText =
                                        row.formTooltips?.[fIdx] ??
                                        `${fallbackLabel}: ${row.team}`;

                                      return (
                                        <SbTooltip
                                          key={fIdx}
                                          variant="pill"
                                          side="top"
                                          content={tooltipText}
                                          disableTooltip={isPopoverOpen}
                                        >
                                          <button
                                            type="button"
                                            aria-expanded={isPopoverOpen}
                                            onClick={() =>
                                              setActiveFormBadgeKey((prev) =>
                                                prev === badgeKey ? null : badgeKey,
                                              )
                                            }
                                            className={cn(
                                              "inline-flex size-5 cursor-pointer items-center justify-center text-xs font-semibold outline-none",
                                              FORM_BADGE_CLASS[item],
                                            )}
                                          >
                                            {item}
                                          </button>
                                        </SbTooltip>
                                      );
                                    })}

                                    {activeMatch ? (
                                      <div
                                        role="dialog"
                                        aria-label={activeMatch.label}
                                        className="absolute right-0 top-full z-50 mt-2 flex h-8 items-center gap-2.5 whitespace-nowrap rounded-sm border border-border-list bg-surface-main px-2.5 py-0 text-sm shadow-md"
                                      >
                                        <span
                                          aria-hidden="true"
                                          style={{
                                            right: `${(totalBadges - 1 - activeMatch.badgeIndex) * 1.375 + 0.25}rem`,
                                          }}
                                          className="absolute -top-1.5 size-2.5 rotate-45 border-l border-t border-border-list bg-surface-main"
                                        />
                                        <span className="text-text-muted tabular-nums text-2xs">
                                          {activeMatch.match.date}
                                        </span>
                                        <Link
                                          href={buildStatisticTeamPath(
                                            locale,
                                            tournament.sportSlug,
                                            activeMatch.match.home
                                              .toLowerCase()
                                              .replace(/[^a-z0-9]+/g, "-"),
                                          )}
                                          className="font-normal text-nav-mid hover:underline"
                                        >
                                          {activeMatch.match.home}
                                        </Link>
                                        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-sidebar-row-active text-statistic-avatar-icon">
                                          <IconUsers
                                            className="size-3"
                                            aria-hidden="true"
                                          />
                                        </span>
                                        <span className="font-semibold tabular-nums text-nav-mid">
                                          {activeMatch.match.score}
                                        </span>
                                        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-sidebar-row-active text-statistic-avatar-icon">
                                          <IconUsers
                                            className="size-3"
                                            aria-hidden="true"
                                          />
                                        </span>
                                        <Link
                                          href={buildStatisticTeamPath(
                                            locale,
                                            tournament.sportSlug,
                                            activeMatch.match.away
                                              .toLowerCase()
                                              .replace(/[^a-z0-9]+/g, "-"),
                                          )}
                                          className="font-normal text-nav-mid hover:underline"
                                        >
                                          {activeMatch.match.away}
                                        </Link>
                                        <Link
                                          href={buildStatisticGamePath(
                                            locale,
                                            tournament.sportSlug,
                                            activeMatch.match.gameId,
                                          )}
                                          aria-label={activeMatch.label}
                                          className="inline-flex items-center justify-center text-nav-mid hover:text-text-primary"
                                        >
                                          <IconChartBar
                                            className="size-4"
                                            stroke={2}
                                            aria-hidden="true"
                                          />
                                        </Link>
                                      </div>
                                    ) : null}
                                  </div>
                                );
                              })()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border-list bg-surface-main px-3 py-1.5 text-sm text-text-primary">
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block size-3 shrink-0 bg-statistic-zone-cl" aria-hidden="true" />
                    <span>{t(locale, "statistic.normal.legendCl")}</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block size-3 shrink-0 bg-statistic-zone-el" aria-hidden="true" />
                    <span>{t(locale, "statistic.normal.legendEl")}</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block size-3 shrink-0 bg-statistic-zone-rel" aria-hidden="true" />
                    <span>{t(locale, "statistic.normal.legendRel")}</span>
                  </span>
                </div>
              </>
            ) : null}
          </section>

          {/* Matches Finished & Upcoming Matches */}
          <div className="grid grid-cols-1 gap-2 lg:grid-cols-2 items-start">
            <TournamentMatchesCard
              title={t(locale, "statistic.normal.matchesFinishedTitle")}
              matches={
                tournament.finishedMatches ??
                tournament.matches.filter((m) => m.status === "finished")
              }
              open={finishedOpen}
              onToggle={() => setFinishedOpen((prev) => !prev)}
              locale={locale}
              sportSlug={tournament.sportSlug}
            />
            <TournamentMatchesCard
              title={t(locale, "statistic.normal.upcomingMatchesTitle")}
              matches={
                tournament.upcomingMatches ??
                tournament.matches.filter((m) => m.status === "upcoming")
              }
              open={upcomingOpen}
              onToggle={() => setUpcomingOpen((prev) => !prev)}
              locale={locale}
              sportSlug={tournament.sportSlug}
            />
          </div>
        </div>
      </SbScrollArea>
    </div>
  );
}
