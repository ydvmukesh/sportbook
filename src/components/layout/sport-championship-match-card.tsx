"use client";

import {
  IconBrandYoutube,
  IconChevronDown,
  IconCricket,
  IconStar,
  IconStarFilled,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { buildLocalePath } from "@/lib/locale";
import {
  buildLegacyLiveMatchPath,
  parseLegacyLiveMatchPath,
} from "@/lib/sports-route";
import type {
  Locale,
  SportMenuMatchNode,
  SportMenuNode,
} from "@/types/sportbook";

/** Returns true when a menu node or any nested child contains the active `/{locale}/live/[id]` match. */
export function nodeHasActiveMatch(
  node: SportMenuNode,
  pathname: string,
): boolean {
  const parsed = parseLegacyLiveMatchPath(pathname);
  const activeMatchId =
    parsed.ok && parsed.route.kind === "legacy-live-match"
      ? parsed.route.matchId
      : null;
  if (activeMatchId && node.matches?.some((m) => m.id === activeMatchId)) {
    return true;
  }
  return node.children?.some((c) => nodeHasActiveMatch(c, pathname)) ?? false;
}

type SportChampionshipMatchCardProps = {
  locale: Locale;
  match: SportMenuMatchNode;
};

/** Reusable sidebar match card rendered inside expanded `SportMenuNode` children. */
export function SportChampionshipMatchCard({
  locale,
  match,
}: SportChampionshipMatchCardProps) {
  const pathname = usePathname();
  const [starred, setStarred] = useState(false);
  const [subGamesOpen, setSubGamesOpen] = useState(false);
  const subGamesLabel = t(locale, "sidebar.normal.showSubGames");
  const matchTitle = match.awayNameKey
    ? `${t(locale, match.titleKey)}. ${t(locale, match.homeNameKey)} — ${t(locale, match.awayNameKey)}`
    : `${t(locale, match.titleKey)}. ${t(locale, match.homeNameKey)}`;
  const matchHref = buildLegacyLiveMatchPath(match.id, locale) ?? buildLocalePath(locale, "live", match.id);
  const isActive = pathname === matchHref;

  return (
    <div className="flex flex-col">
      <div
        data-ui="sidebar-champ-match-card"
        className={cn(
          "relative flex cursor-pointer flex-col gap-1 border-b border-border-list p-2 transition-colors",
          isActive
            ? "bg-deck-match-link-active"
            : "bg-sidebar-surface hover:bg-sidebar-row-hover",
        )}
      >
        <Link
          href={matchHref}
          title={matchTitle}
          aria-label={matchTitle}
          aria-current={isActive ? "page" : undefined}
          className="absolute inset-0 z-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid"
        />
        <div className="pointer-events-none relative z-10 flex items-center gap-1.5">
          <SidebarSportIcon
            token={match.sportIconToken}
            className="size-4 shrink-0 text-nav-mid"
          />
          {match.isTop ? (
            <span className="shrink-0 rounded-sm bg-accent-cta px-1 py-0.5 text-[0.5625rem] font-bold uppercase leading-none text-text-on-nav">
              TOP
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate text-sm text-nav-mid">
            {t(locale, match.titleKey)}
          </span>
          {match.hasStream ? (
            <SbTooltip
              content={t(locale, "dashboard.normal.stream")}
              side="top"
              align="end"
            >
              <button
                type="button"
                aria-label={t(locale, "dashboard.normal.stream")}
                className="pointer-events-auto cursor-pointer border-0 bg-transparent p-0 text-nav-mid hover:opacity-80"
              >
                <IconBrandYoutube
                  className="size-3.5 shrink-0"
                  stroke={1.75}
                  aria-hidden
                />
              </button>
            </SbTooltip>
          ) : null}
          <SbTooltip
            content={t(locale, "sidebar.normal.addToFavorites")}
            side="top"
            align="end"
          >
            <button
              type="button"
              aria-label={t(locale, "sidebar.normal.addToFavorites")}
              aria-pressed={starred}
              className="pointer-events-auto cursor-pointer border-0 bg-transparent p-0 text-accent-cta hover:opacity-80"
              onClick={() => setStarred((s) => !s)}
            >
              {starred ? (
                <IconStarFilled className="size-3.5 shrink-0" aria-hidden />
              ) : (
                <IconStar className="size-3.5 shrink-0" stroke={1.75} aria-hidden />
              )}
            </button>
          </SbTooltip>
        </div>
        <div className="pointer-events-none relative z-10 flex items-center gap-1.5 text-sm leading-snug text-text-primary">
          <SidebarSportIcon token={match.homeFlagToken} className="size-4 shrink-0" />
          {match.homeExtraCount ? (
            <span className="shrink-0 rounded-full bg-border-list px-1 text-2xs font-semibold text-text-primary">
              {match.homeExtraCount}
            </span>
          ) : null}
          <span
            className={cn(
              "min-w-0 flex-1",
              match.awayNameKey ? "truncate" : "leading-snug",
            )}
          >
            {t(locale, match.homeNameKey)}
          </span>
          {match.battingSide === "home" ? (
            <IconCricket
              className="size-3.5 shrink-0 text-text-primary"
              stroke={1.75}
              aria-hidden
            />
          ) : null}
          {match.homeScore ? (
            <span className="font-semibold tabular-nums">{match.homeScore}</span>
          ) : null}
          {match.homePeriodScores?.map((s, idx) => (
            <span key={idx} className="font-normal tabular-nums text-text-primary">
              {s}
            </span>
          ))}
        </div>
        {match.awayNameKey ? (
          <div className="pointer-events-none relative z-10 flex items-center gap-1.5 text-sm text-text-primary">
            {match.awayFlagToken ? (
              <SidebarSportIcon token={match.awayFlagToken} className="size-4 shrink-0" />
            ) : null}
            <span className="min-w-0 flex-1 truncate">
              {t(locale, match.awayNameKey)}
            </span>
            {match.battingSide === "away" ? (
              <IconCricket
                className="size-3.5 shrink-0 text-text-primary"
                stroke={1.75}
                aria-hidden
              />
            ) : null}
            {match.awayScore ? (
              <span className="font-semibold tabular-nums">{match.awayScore}</span>
            ) : null}
            {match.awayPeriodScores?.map((s, idx) => (
              <span key={idx} className="font-normal tabular-nums text-text-primary">
                {s}
              </span>
            ))}
          </div>
        ) : null}
        <div className="pointer-events-none relative z-10 flex items-end justify-between gap-1 text-sm leading-snug text-accent-cta">
          <SbTooltip
            content={t(locale, match.statusKey)}
            side="top"
            align="center"
          >
            <span className="pointer-events-auto min-w-0">
              {t(locale, match.statusKey)}
            </span>
          </SbTooltip>
          {!match.hideSubGames ? (
            <SbTooltip content={subGamesLabel} side="top" align="end">
              <button
                type="button"
                aria-expanded={subGamesOpen}
                aria-label={subGamesLabel}
                className="pointer-events-auto cursor-pointer border-0 bg-transparent p-0 text-nav-mid hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
                onClick={() => setSubGamesOpen((o) => !o)}
              >
                <IconChevronDown
                  className={cn(
                    "size-3.5 shrink-0 transition-transform",
                    subGamesOpen && "rotate-180",
                  )}
                  stroke={2}
                  aria-hidden
                />
              </button>
            </SbTooltip>
          ) : null}
        </div>
      </div>
      {subGamesOpen ? (
        <ul
          data-ui="sidebar-match-subgames"
          className="m-0 list-none bg-sidebar-surface p-0"
        >
          {[
            { key: "sidebar.normal.quickEvents", href: `${matchHref}?view=quick` },
            { key: "sidebar.normal.stats", href: buildLocalePath(locale, "statistic", match.id) },
          ].map((sub) => (
            <li
              key={sub.key}
              className="border-b border-border-list border-l-2 border-l-accent-cta"
            >
              <Link
                href={sub.href}
                className="block w-full py-1.5 px-2.5 text-left text-sm text-text-primary no-underline transition-colors hover:bg-sidebar-menu-section-band hover:text-nav-mid hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid"
              >
                {t(locale, sub.key)}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
