"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconChevronDown,
  IconChevronUp,
  IconPodium,
  IconSearch,
} from "@tabler/icons-react";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  buildStatisticRatingPath,
  buildStatisticTournamentPath,
  parseStatisticRoute,
} from "@/lib/statistic-route";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import type { Locale } from "@/types/sportbook";
import type {
  StatisticCompetitionLink,
  StatisticCountryNode,
  StatisticRankingLink,
} from "@/types/statistic";

interface StatisticSidebarProps {
  locale: Locale;
  topCompetitions: StatisticCompetitionLink[];
  rankings: StatisticRankingLink[];
  countries: StatisticCountryNode[];
}

const sectionHeaderClass =
  "bg-statistic-header-bg bg-[linear-gradient(to_right,var(--color-statistic-header-accent)_3px,var(--color-statistic-header-bg)_3px)] bg-origin-padding px-4 py-2 min-h-9 text-sm font-bold uppercase tracking-wide text-text-on-nav flex items-center";

export function StatisticSidebar({
  locale,
  topCompetitions,
  rankings,
  countries,
}: StatisticSidebarProps) {
  const pathname = usePathname() ?? "";
  const [countryQuery, setCountryQuery] = useState("");
  const [expandedCountries, setExpandedCountries] = useState<
    Record<string, boolean>
  >({});

  const route = useMemo(() => {
    const idx = pathname.indexOf("/statistic");
    if (idx === -1) return null;
    const rest = pathname
      .slice(idx + "/statistic".length)
      .split("/")
      .filter(Boolean);
    return parseStatisticRoute(rest);
  }, [pathname]);

  const activeTournamentId =
    route?.mode === "tournament" ? route.tournamentId : null;
  const activeRatingId = route?.mode === "rating" ? route.ratingId : null;

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.tournaments.some((trn) => trn.name.toLowerCase().includes(q)),
    );
  }, [countries, countryQuery]);

  const toggleCountry = (id: string) => {
    setExpandedCountries((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="flex w-full shrink-0 flex-col lg:fixed lg:left-[var(--layout-page-gutter-desktop)] lg:top-[var(--sticky-sidebar-top)] lg:z-30 lg:max-h-[var(--sidebar-max-height)] lg:w-statistic-sidebar">
      <SbScrollArea
        orientation="vertical"
        type="auto"
        className="min-h-0 w-full lg:max-h-[var(--sidebar-max-height)]"
      >
        <div className="flex w-full min-w-0 flex-col gap-2">
          {/* TOP COMPETITIONS */}
          <section className="overflow-hidden bg-surface-main">
            <header className={sectionHeaderClass}>
              {t(locale, "statistic.normal.topCompetitions")}
            </header>
            <ul className="m-0 list-none divide-y divide-border-list p-0">
              {topCompetitions.map((item) => {
                const active = activeTournamentId === item.id;
                return (
                  <li key={item.id}>
                    <SbTooltip content={item.name} side="top" variant="statistic">
                      <Link
                        href={buildStatisticTournamentPath(
                          locale,
                          item.sportSlug,
                          item.id,
                        )}
                        className={cn(
                          "flex min-h-7 items-center gap-1.5 px-2.5 py-1.25 text-sm font-medium leading-[0.875rem] text-text-primary transition-colors outline-none focus:outline-none focus-visible:bg-statistic-row-hover hover:bg-statistic-row-hover",
                          active && "bg-statistic-item-active text-text-on-nav font-semibold",
                        )}
                      >
                        <SidebarSportIcon
                          token={item.flagToken}
                          className="h-5 w-5 shrink-0"
                        />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    </SbTooltip>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* RANKINGS */}
          <section className="overflow-hidden bg-surface-main">
            <header className={sectionHeaderClass}>
              {t(locale, "statistic.normal.rankings")}
            </header>
            <ul className="m-0 list-none divide-y divide-border-list p-0">
              {rankings.map((item) => {
                const active = activeRatingId === item.id;
                return (
                  <li key={item.id}>
                    <SbTooltip content={item.name} side="top" variant="statistic">
                      <Link
                        href={buildStatisticRatingPath(
                          locale,
                          item.sportSlug,
                          item.id,
                        )}
                        className={cn(
                          "flex min-h-8 items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium leading-[0.875rem] text-text-primary transition-colors outline-none focus:outline-none focus-visible:bg-statistic-row-hover hover:bg-statistic-row-hover",
                          active && "bg-statistic-item-active text-text-on-nav font-semibold",
                        )}
                      >
                        <IconPodium
                          stroke={1.75}
                          className="size-5 shrink-0 text-current"
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    </SbTooltip>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* CHOOSE TOURNAMENT */}
          <section className="overflow-hidden bg-surface-main">
            <header className={sectionHeaderClass}>
              {t(locale, "statistic.normal.chooseTournament")}
            </header>
            <div className="relative flex items-center border-b border-border-list bg-surface-main">
              <input
                type="search"
                value={countryQuery}
                onChange={(e) => setCountryQuery(e.target.value)}
                placeholder={t(locale, "statistic.normal.searchPlaceholder")}
                aria-label={t(locale, "statistic.normal.chooseTournament")}
                className="h-[1.875rem] w-full border-0 bg-transparent pl-2.5 pr-8 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:bg-statistic-input-focus-bg focus:outline-none"
              />
              <IconSearch
                stroke={1.75}
                className="pointer-events-none absolute right-3 size-4 text-nav-mid"
                aria-hidden="true"
              />
            </div>

            <ul className="m-0 list-none divide-y divide-border-list p-0">
              {filteredCountries.map((country) => {
                const isExpanded =
                  Boolean(expandedCountries[country.id]) ||
                  countryQuery.trim().length > 0;
                return (
                  <li key={country.id}>
                    <SbTooltip content={country.name} side="top" variant="statistic">
                      <button
                        type="button"
                        onClick={() => toggleCountry(country.id)}
                        aria-expanded={isExpanded}
                        className={cn(
                          "flex min-h-8 w-full items-center gap-2 px-2.5 py-1.5 text-left text-sm font-medium cursor-pointer leading-[0.875rem] text-text-primary transition-colors outline-none focus:outline-none focus-visible:bg-statistic-row-hover hover:bg-statistic-row-hover",
                          isExpanded && "bg-statistic-row-hover",
                        )}
                      >
                        <SidebarSportIcon
                          token={country.flagToken}
                          className="h-5 w-5 shrink-0"
                        />
                        <span className="min-w-0 flex-1 truncate">
                          {country.name}
                        </span>
                        <span
                          className={cn(
                            "inline-flex h-[1.375rem] min-w-[2.75rem] shrink-0 items-center justify-between gap-1.5 rounded-sm p-[0.3125rem] text-sm font-medium tabular-nums text-text-primary",
                            isExpanded
                              ? "bg-surface-main"
                              : "bg-statistic-counter-bg",
                          )}
                        >
                          <span>{country.count}</span>
                          {isExpanded ? (
                            <IconChevronUp className="size-3.5 shrink-0" stroke={2} aria-hidden="true" />
                          ) : (
                            <IconChevronDown className="size-3.5 shrink-0" stroke={2} aria-hidden="true" />
                          )}
                        </span>
                      </button>
                    </SbTooltip>

                    {isExpanded && country.tournaments.length > 0 ? (
                      <ul className="m-0 list-none divide-y divide-border-list border-t border-border-list bg-surface-main p-0">
                        {country.tournaments.map((trn) => {
                          const active = activeTournamentId === trn.id;
                          return (
                            <li key={trn.id}>
                              <SbTooltip content={trn.name} side="top" variant="statistic">
                                <Link
                                  href={buildStatisticTournamentPath(
                                    locale,
                                    trn.sportSlug,
                                    trn.id,
                                  )}
                                  className={cn(
                                    "flex min-h-8 items-center gap-2 py-1.5 pl-5 pr-2.5 text-sm font-medium leading-[0.875rem] text-text-primary transition-colors outline-none focus:outline-none focus-visible:bg-statistic-item-active focus-visible:text-text-on-nav hover:bg-statistic-item-active hover:text-text-on-nav",
                                    active && "bg-statistic-item-active text-text-on-nav font-semibold",
                                  )}
                                >
                                  <SidebarSportIcon
                                    token={country.flagToken}
                                    className="h-5 w-5 shrink-0"
                                  />
                                  <span className="truncate">{trn.name}</span>
                                </Link>
                              </SbTooltip>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </SbScrollArea>
    </aside>
  );
}
