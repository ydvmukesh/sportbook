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
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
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
  headerBadge?: string;
  streamAvailable?: boolean;
  isStreamActive?: boolean;
  onToggleStream?: () => void;
  showFavoriteStar?: boolean;
  isStarred?: boolean;
  onToggleStar?: () => void;
  home: CompactMatchCardTeam;
  away?: CompactMatchCardTeam;
  statusText?: string;
  statusPosition?: "belowHeader" | "bottom";
  statusClassName?: string;
  showWatermark?: boolean;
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
  headerBadge,
  streamAvailable = true,
  isStreamActive = false,
  onToggleStream,
  showFavoriteStar = true,
  isStarred = false,
  onToggleStar,
  home,
  away,
  statusText,
  statusPosition = "bottom",
  statusClassName,
  showWatermark = false,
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
        "relative flex flex-col justify-between overflow-hidden transition-colors",
        isActive ? "bg-deck-match-link-active" : "hover:bg-sidebar-row-hover",
        className,
      )}
      data-ui={dataUi}
      data-active={isActive ? "true" : undefined}
    >
      {showWatermark && sportToken ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 right-3 z-0 text-nav-mid opacity-[0.07]"
        >
          <SidebarSportIcon token={sportToken} className="size-24" />
        </span>
      ) : null}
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
          <div
            className={cn(
              "flex items-start gap-1.5",
              headerBadge && "mb-1",
            )}
            data-region="game-teams-details-header"
          >
            {sportToken ? (
              <SidebarSportIcon
                token={sportToken}
                className="size-4 shrink-0 text-nav-mid"
              />
            ) : (
              <IconCricket className="size-4 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
            )}
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <p className="m-0 block min-w-0 truncate text-sm text-nav-mid">
                {headerLabel}
              </p>
              {headerBadge ? (
                <span className="shrink-0 rounded-sm bg-accent-cta px-1 py-0.5 text-2xs font-bold leading-none text-white uppercase">
                  {headerBadge}
                </span>
              ) : null}
            </div>
            {streamAvailable ? (
              <SbTooltip content={t(locale, "match.normal.stream")} side="top" align="end">
                <button
                  type="button"
                  aria-pressed={isStreamActive}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onToggleStream?.();
                  }}
                  className="pointer-events-auto shrink-0 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
                  aria-label={t(locale, "match.normal.stream")}
                >
                  <IconBrandYoutube
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 transition-colors",
                      isStreamActive ? "text-accent-cta" : "text-nav-mid",
                    )}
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
            <p
              className={cn(
                "game__label m-0 line-clamp-2 text-xs leading-tooltip text-accent-cta",
                statusClassName,
              )}
            >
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
            <p
              className={cn(
                "game__label m-0 line-clamp-2 text-xs leading-tooltip text-accent-cta",
                statusClassName,
              )}
            >
              {statusText}
            </p>
          ) : null}
        </div>
      </div>
      {children}
    </article>
  );
}
