"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconChevronDown,
  IconChevronUp,
  IconListNumbers,
  IconSearch,
} from "@tabler/icons-react";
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
    <aside className="flex w-full shrink-0 flex-col gap-2 lg:w-sidebar">
      {/* TOP COMPETITIONS */}
      <section className="overflow-hidden rounded-sm border border-border-list bg-surface-main">
        <header className="bg-primary-hover px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-text-on-nav">
          {t(locale, "statistic.normal.topCompetitions")}
        </header>
        <ul className="m-0 list-none divide-y divide-border-list p-0">
          {topCompetitions.map((item) => {
            const active = activeTournamentId === item.id;
            return (
              <li key={item.id}>
                <Link
                  href={buildStatisticTournamentPath(
                    locale,
                    item.sportSlug,
                    item.id,
                  )}
                  className={cn(
                    "flex min-h-8 items-center gap-2 px-3 py-1.5 text-sm text-text-primary transition-colors hover:bg-sidebar-row-active",
                    active && "bg-sidebar-row-active font-semibold",
                  )}
                >
                  <SidebarSportIcon
                    token={item.flagToken}
                    className="h-4 w-4 shrink-0"
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* RANKINGS */}
      <section className="overflow-hidden rounded-sm border border-border-list bg-surface-main">
        <header className="bg-primary-hover px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-text-on-nav">
          {t(locale, "statistic.normal.rankings")}
        </header>
        <ul className="m-0 list-none divide-y divide-border-list p-0">
          {rankings.map((item) => {
            const active = activeRatingId === item.id;
            return (
              <li key={item.id}>
                <Link
                  href={buildStatisticRatingPath(
                    locale,
                    item.sportSlug,
                    item.id,
                  )}
                  className={cn(
                    "flex min-h-8 items-center gap-2 px-3 py-1.5 text-sm text-text-primary transition-colors hover:bg-sidebar-row-active",
                    active && "bg-sidebar-row-active font-semibold",
                  )}
                >
                  <IconListNumbers
                    size={16}
                    stroke={1.8}
                    className="shrink-0 text-text-primary"
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* CHOOSE TOURNAMENT */}
      <section className="overflow-hidden rounded-sm border border-border-list bg-surface-main">
        <header className="bg-primary-hover px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-text-on-nav">
          {t(locale, "statistic.normal.chooseTournament")}
        </header>
        <div className="border-b border-border-list p-2">
          <div className="relative flex items-center">
            <input
              type="search"
              value={countryQuery}
              onChange={(e) => setCountryQuery(e.target.value)}
              placeholder={t(locale, "statistic.normal.searchPlaceholder")}
              aria-label={t(locale, "statistic.normal.chooseTournament")}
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

        <ul className="m-0 list-none divide-y divide-border-list p-0">
          {filteredCountries.map((country) => {
            const isExpanded =
              Boolean(expandedCountries[country.id]) ||
              countryQuery.trim().length > 0;
            return (
              <li key={country.id}>
                <button
                  type="button"
                  onClick={() => toggleCountry(country.id)}
                  aria-expanded={isExpanded}
                  className="flex min-h-8 w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-text-primary transition-colors hover:bg-sidebar-row-active"
                >
                  <SidebarSportIcon
                    token={country.flagToken}
                    className="h-4 w-4 shrink-0"
                  />
                  <span className="min-w-0 flex-1 truncate">{country.name}</span>
                  <span className="text-sm tabular-nums text-text-muted">
                    {country.count}
                  </span>
                  {isExpanded ? (
                    <IconChevronUp
                      size={14}
                      stroke={2}
                      className="shrink-0 text-text-primary"
                      aria-hidden="true"
                    />
                  ) : (
                    <IconChevronDown
                      size={14}
                      stroke={2}
                      className="shrink-0 text-text-primary"
                      aria-hidden="true"
                    />
                  )}
                </button>

                {isExpanded && country.tournaments.length > 0 ? (
                  <ul className="m-0 list-none divide-y divide-border-list border-t border-border-list bg-sidebar-menu-section-band p-0">
                    {country.tournaments.map((trn) => {
                      const active = activeTournamentId === trn.id;
                      return (
                        <li key={trn.id}>
                          <Link
                            href={buildStatisticTournamentPath(
                              locale,
                              trn.sportSlug,
                              trn.id,
                            )}
                            className={cn(
                              "flex min-h-8 items-center py-1.5 pl-9 pr-3 text-sm text-text-primary transition-colors hover:bg-sidebar-row-active",
                              active && "bg-sidebar-row-active font-semibold",
                            )}
                          >
                            <span className="truncate">{trn.name}</span>
                          </Link>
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
    </aside>
  );
}
