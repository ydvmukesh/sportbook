"use client";

import type { ReactNode } from "react";
import {
  IconBrandYoutube,
  IconCricket,
  IconStar,
  IconStarFilled,
  IconWorld,
} from "@tabler/icons-react";
import Link from "next/link";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { TeamFlagIcon } from "@/components/dashboard/team-flag-icon";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

export type CompactMatchCardTeam = {
  name: string;
  flagSrc?: string;
  score?: string;
  isBatting?: boolean;
};

export type CompactMatchCardProps = {
  locale: Locale;
  href: string;
  sportToken?: string;
  headerLabel: string;
  streamAvailable?: boolean;
  showFavoriteStar?: boolean;
  isStarred?: boolean;
  onToggleStar?: () => void;
  home: CompactMatchCardTeam;
  away?: CompactMatchCardTeam;
  statusText?: string;
  statusPosition?: "belowHeader" | "bottom";
  isActive?: boolean;
  dataUi?: string;
  className?: string;
  children?: ReactNode;
};

function TeamLine({
  team,
  showBattingIcon,
}: {
  team: CompactMatchCardTeam;
  showBattingIcon: boolean;
}) {
  return (
    <li className="flex items-center gap-1.5 text-sm text-text-primary">
      {team.flagSrc ? (
        <TeamFlagIcon src={team.flagSrc} label={team.name} />
      ) : (
        <IconWorld
          className="size-3.5 shrink-0 text-nav-mid"
          stroke={1.75}
          aria-hidden
        />
      )}
      <span className="min-w-0 flex-1 truncate">{team.name}</span>
      {team.score ? (
        <span className="scores__num flex shrink-0 items-center gap-0.5 text-sm font-bold tabular-nums text-text-primary">
          {showBattingIcon ? (
            <IconCricket
              className="size-3.5 shrink-0 text-nav-mid"
              stroke={1.75}
              aria-hidden
            />
          ) : null}
          <span>{team.score}</span>
        </span>
      ) : null}
    </li>
  );
}

/**
 * Reusable compact live-match card shared across the left sidebar deck
 * and toolbar championship hover flyouts.
 */
export function CompactMatchCard({
  locale,
  href,
  sportToken,
  headerLabel,
  streamAvailable = true,
  showFavoriteStar = true,
  isStarred = false,
  onToggleStar,
  home,
  away,
  statusText,
  statusPosition = "bottom",
  isActive = false,
  dataUi = "compact-match-card",
  className,
  children,
}: CompactMatchCardProps) {
  const eventLabel = away?.name
    ? `${home.name} ${t(locale, "match.normal.vs")} ${away.name}`
    : home.name;

  return (
    <article
      className={cn(
        "relative flex flex-col overflow-hidden transition-colors",
        isActive ? "bg-deck-match-link-active" : "hover:bg-sidebar-row-hover",
        className,
      )}
      data-ui={dataUi}
      data-active={isActive ? "true" : undefined}
    >
      <div className="relative">
        <Link
          href={href}
          className="absolute inset-0 z-0 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-[-0.125rem] focus-visible:outline-nav-mid"
          aria-current={isActive ? "page" : undefined}
          aria-label={eventLabel}
        />
        <div
          className={cn(
            "pointer-events-none relative z-10 flex flex-col gap-1 p-2",
            children ? "pb-0" : "pb-2",
          )}
        >
          <div className="flex items-start gap-1.5" data-region="game-teams-details-header">
            {sportToken ? (
              <SidebarSportIcon
                token={sportToken}
                className="size-4 shrink-0 text-nav-mid"
              />
            ) : (
              <IconCricket className="size-4 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
            )}
            <p className="m-0 block min-w-0 flex-1 truncate text-sm text-nav-mid">
              {headerLabel}
            </p>
            {streamAvailable ? (
              <SbTooltip content={t(locale, "match.normal.stream")} side="top" align="end">
                <button
                  type="button"
                  className="pointer-events-auto shrink-0 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
                  aria-label={t(locale, "match.normal.stream")}
                >
                  <IconBrandYoutube
                    className="h-3.5 w-3.5 shrink-0 text-nav-mid"
                    stroke={1.75}
                    aria-hidden
                  />
                </button>
              </SbTooltip>
            ) : null}
            {showFavoriteStar ? (
              <SbTooltip content={t(locale, "sidebar.normal.addToFavorites")} side="top" align="end">
                <button
                  type="button"
                  onClick={onToggleStar}
                  className="pointer-events-auto shrink-0 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
                  aria-label={t(locale, "sidebar.normal.addToFavorites")}
                >
                  {isStarred ? (
                    <IconStarFilled
                      className="h-3.5 w-3.5 shrink-0 text-accent-cta"
                      aria-hidden
                    />
                  ) : (
                    <IconStar
                      className="h-3.5 w-3.5 shrink-0 text-accent-cta"
                      stroke={1.75}
                      aria-hidden
                    />
                  )}
                </button>
              </SbTooltip>
            ) : null}
          </div>

          {statusText && statusPosition === "belowHeader" ? (
            <p className="game__label m-0 line-clamp-2 text-xs leading-tooltip text-accent-cta">
              {statusText}
            </p>
          ) : null}

          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            <TeamLine team={home} showBattingIcon={Boolean(home.isBatting)} />
            {away?.name ? (
              <TeamLine team={away} showBattingIcon={Boolean(away.isBatting)} />
            ) : null}
          </ul>

          {statusText && statusPosition === "bottom" ? (
            <p className="game__label m-0 line-clamp-2 text-xs leading-tooltip text-accent-cta">
              {statusText}
            </p>
          ) : null}
        </div>
      </div>
      {children}
    </article>
  );
}
