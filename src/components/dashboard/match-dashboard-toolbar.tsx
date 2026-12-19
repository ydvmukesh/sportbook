"use client";

import {
  IconBallFootball,
  IconChevronDown,
  IconChevronRight,
  IconDeviceGamepad2,
  IconHome,
  IconList,
  IconSearch,
  IconTrophy,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

const TAB_KEYS = [
  { id: "matches", key: "matchDashboard.normal.tabMatches", tooltipKey: "matchDashboard.normal.tabMatchesTooltip", href: "/" },
  { id: "recommended", key: "matchDashboard.normal.tabRecommended", tooltipKey: "matchDashboard.normal.tabRecommendedTooltip", href: "/en/recommended" },
  { id: "upcoming", key: "matchDashboard.normal.tabUpcoming", tooltipKey: "matchDashboard.normal.tabUpcomingTooltip", href: "/en/upcoming" },
  { id: "p1", key: "matchDashboard.normal.tabPeriod1", tooltipKey: "matchDashboard.normal.tabPeriod1Tooltip", href: "/en/period-1" },
  { id: "p2", key: "matchDashboard.normal.tabPeriod2", tooltipKey: "matchDashboard.normal.tabPeriod2Tooltip", href: "/en/period-2" },
] as const;

const SPORT_CHIPS = [
  { key: "sports.normal.cricket", token: "sports:66", href: "/en/live/cricket" },
  { key: "sports.normal.football", token: "sports:1", href: "/en/live/football" },
  { key: "sports.normal.tennis", token: "sports:4", href: "/en/live/tennis" },
  { key: "sports.normal.basketball", token: "sports:3", href: "/en/live/basketball" },
  { key: "sports.normal.volleyball", token: "sports:6", href: "/en/live/volleyball" },
  { key: "sports.normal.tableTennis", token: "sports:10", href: "/en/live/table-tennis" },
  { key: "sports.normal.iceHockey", token: "sports:2", href: "/en/live/ice-hockey" },
] as const;

/** P5.7 / P8 — reference dashboard filter bars above match listing (mock chrome). */
export function MatchDashboardToolbar({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const { liveCoverage, setLiveCoverage } = useSportsNav();
  const streamOnly = liveCoverage === "stream";

  return (
    <div data-ui="match-dashboard-toolbar">
      <div className="flex min-h-10 items-center gap-3 bg-primary px-3 text-text-on-nav">
        <nav
          className="flex shrink-0 items-center gap-1.5 border-r border-white/15 pr-3"
          aria-label={t(locale, "matchDashboard.normal.breadcrumbs")}
        >
          <IconHome className="size-4 text-text-on-nav" stroke={1.75} aria-hidden />
          <IconChevronRight className="size-3.5 text-nav-toggle-text" stroke={2} aria-hidden />
          <IconBallFootball className="size-4 text-nav-toggle-text" stroke={1.75} aria-hidden />
          <IconChevronRight className="size-3.5 text-nav-toggle-text" stroke={2} aria-hidden />
          <IconTrophy className="size-4 text-nav-toggle-text" stroke={1.75} aria-hidden />
        </nav>
        <div
          className="hidden min-w-0 flex-1 flex-wrap items-center gap-4 lg:flex"
          role="tablist"
          aria-label={t(locale, "matchDashboard.normal.tabsLabel")}
        >
          {TAB_KEYS.map((tab) => {
            const isActive =
              tab.href === "/"
                ? pathname === "/" || pathname === "/en"
                : pathname.startsWith(tab.href);
            return (
              <SbTooltip key={tab.id} content={t(locale, tab.tooltipKey)} side="top">
                <Link
                  href={tab.href}
                  role="tab"
                  aria-selected={isActive}
                  className={cn(
                    "flex h-10 items-center border-0 border-b-[0.1875rem] border-transparent bg-transparent px-0 text-md no-underline font-medium ",
                    isActive
                      ? "border-b-registration-submit-hover text-text-on-nav"
                      : "text-nav-toggle-text hover:text-text-on-nav",
                  )}
                >
                  {t(locale, tab.key)}
                </Link>
              </SbTooltip>
            );
          })}
        </div>
        <label className="relative hidden min-w-0 shrink-0 lg:block">
          <span className="sr-only">{t(locale, "matchDashboard.normal.search")}</span>
          <input
            type="search"
            readOnly
            placeholder={t(locale, "matchDashboard.normal.searchPlaceholder")}
            className="h-[1.75rem] w-[11.875rem] max-w-full rounded-md border border-white/15 bg-primary-hover pr-8 pl-2.5 text-sm text-text-on-nav placeholder:text-nav-toggle-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta"
          />
          <IconSearch
            className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-text-on-nav"
            stroke={2}
            aria-hidden
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3 bg-primary-hover px-3 py-1.5 text-text-on-nav">
        <label className="flex shrink-0 cursor-pointer items-center gap-2 border-r border-white/15 pr-3 text-sm whitespace-nowrap">
          <input
            type="checkbox"
            checked={streamOnly}
            onChange={(e) => setLiveCoverage(e.target.checked ? "stream" : "all")}
            className="sr-only"
          />
          <span
            className={cn(
              "inline-flex h-4 w-8 items-center rounded-full p-0.5 transition-colors",
              streamOnly ? "bg-accent-cta" : "bg-white/30",
            )}
            aria-hidden
          >
            <span
              className={cn(
                "size-3 rounded-full bg-surface-main transition-transform",
                streamOnly && "translate-x-4",
              )}
            />
          </span>
          <span>{t(locale, "matchDashboard.normal.liveStreams")}</span>
        </label>
        <ul className="m-0 flex flex-1 list-none flex-wrap items-center gap-3.5 p-0">
          {SPORT_CHIPS.map(({ key, token, href }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={key}>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 border-b-[0.1875rem] border-transparent px-0.5 py-0.5 text-md font-semibold no-underline transition-colors",
                    isActive
                      ? "border-b-registration-submit-hover text-text-on-nav"
                      : "text-nav-toggle-text hover:text-text-on-nav",
                  )}
                >
                  <SidebarSportIcon
                    token={token}
                    className="size-4 shrink-0 text-current"
                  />
                  <span>{t(locale, key)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="hidden shrink-0 items-center gap-2 text-nav-toggle-text lg:flex" aria-hidden>
          <span className="inline-flex items-center gap-0.5 border-r border-white/15 pr-2">
            <IconList className="size-4" stroke={1.75} />
            <IconChevronDown className="size-3" stroke={2} />
          </span>
          <span className="inline-flex items-center gap-0.5">
            <IconDeviceGamepad2 className="size-4" stroke={1.75} />
            <IconChevronDown className="size-3" stroke={2} />
          </span>
        </div>
      </div>
    </div>
  );
}