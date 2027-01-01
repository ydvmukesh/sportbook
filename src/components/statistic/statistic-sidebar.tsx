"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronUp,
  IconPodium,
  IconSearch,
} from "@tabler/icons-react";
import { useStatisticMobile } from "@/components/statistic/statistic-mobile-frame";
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
import { StatisticSectionHeader } from "@/components/statistic/statistic-section-header";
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

export function StatisticSidebar({
  locale,
  topCompetitions,
  rankings,
  countries,
}: StatisticSidebarProps) {
  const pathname = usePathname() ?? "";
  const { mobileOpen, toggleMobile } = useStatisticMobile();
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
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex w-[14em] min-w-[14em] shrink-0 flex-col bg-statistic-page pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] transition-transform duration-300 ease-linear",
        mobileOpen
          ? "translate-x-0 shadow-[var(--shadow-statistic-drawer)]"
          : "-translate-x-full shadow-none",
        "lg:fixed lg:left-[var(--layout-page-gutter-desktop)] lg:top-[var(--sticky-sidebar-top)] lg:z-30 lg:max-h-[var(--sidebar-max-height)] lg:w-statistic-sidebar lg:min-w-0 lg:translate-x-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:transition-none",
      )}
    >
      <button
        type="button"
        onClick={toggleMobile}
        aria-expanded={mobileOpen}
        aria-label={t(locale, "statistic.normal.topCompetitions")}
        className={cn(
          "absolute top-1/2 left-full flex h-12.5 w-4.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-md border-0 text-text-on-nav transition-colors lg:hidden",
          mobileOpen
            ? "bg-statistic-header-bg shadow-[var(--shadow-statistic-drawer)]"
            : "bg-statistic-header-bg/80 shadow-[var(--shadow-statistic-handle-idle)]",
        )}
      >
        {mobileOpen ? (
          <IconChevronLeft className="size-5" stroke={2} aria-hidden />
        ) : (
          <IconChevronRight className="size-5" stroke={2} aria-hidden />
        )}
      </button>
      <SbScrollArea
        orientation="vertical"
        type="auto"
        className="min-h-0 flex-1 w-full lg:max-h-[var(--sidebar-max-height)]"
      >
        <div className="flex w-full min-w-0 flex-col gap-2">
          {/* TOP COMPETITIONS */}
          <section className="overflow-hidden bg-surface-main">
            <StatisticSectionHeader>
              {t(locale, "statistic.normal.topCompetitions")}
            </StatisticSectionHeader>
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
                          "flex min-h-7 items-center gap-1.5 px-2.5 py-1.25 text-sm font-medium leading-[0.875rem] transition-colors outline-none focus:outline-none",
                          active
                            ? "bg-statistic-item-active font-semibold text-text-on-nav hover:brightness-95"
                            : "text-text-primary focus-visible:bg-statistic-row-hover hover:bg-statistic-row-hover",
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
            <StatisticSectionHeader>
              {t(locale, "statistic.normal.rankings")}
            </StatisticSectionHeader>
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
                          "flex min-h-8 items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium leading-[0.875rem] transition-colors outline-none focus:outline-none",
                          active
                            ? "bg-statistic-item-active font-semibold text-text-on-nav hover:brightness-95"
                            : "text-text-primary focus-visible:bg-statistic-row-hover hover:bg-statistic-row-hover",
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
            <StatisticSectionHeader>
              {t(locale, "statistic.normal.chooseTournament")}
            </StatisticSectionHeader>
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
                                    "flex min-h-8 items-center gap-2 py-1.5 pl-5 pr-2.5 text-sm font-medium leading-[0.875rem] transition-colors outline-none focus:outline-none",
                                    active
                                      ? "bg-statistic-item-active font-semibold text-text-on-nav hover:brightness-95"
                                      : "text-text-primary focus-visible:bg-statistic-item-active focus-visible:text-text-on-nav hover:bg-statistic-item-active hover:text-text-on-nav",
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
