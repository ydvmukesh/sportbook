"use client";

import { useState } from "react";
import {
  IconBrandYoutube,
  IconCheck,
  IconChevronDown,
  IconChevronsUp,
  IconChevronUp,
  IconShield,
  IconTrophyFilled,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useRightRail } from "@/components/layout/right-rail-provider";
import type { ResultsModeTab } from "@/components/results/results-toolbar";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

export type ResultMatchStatItem = {
  label: string;
  value: string;
  detail?: string;
};

export type ResultZoneEventItem = {
  num: number;
  time: string;
  team: 1 | 2;
  event: string;
};

export type ResultZoneHalfGroup = {
  halfLabel: string;
  events: ResultZoneEventItem[];
};

export type ResultMatchItem = {
  id: string;
  date?: string;
  time: string;
  home: string;
  away: string;
  homeLogoSrc?: string;
  awayLogoSrc?: string;
  winner?: "home" | "away";
  score: string;
  detailedScore?: string;
  note?: string;
  hasVideo?: boolean;
  stats?: ResultMatchStatItem[];
  zoneEvents?: ResultZoneHalfGroup[];
};

function resolveWinner(match: ResultMatchItem): "home" | "away" | null {
  if (match.winner) return match.winner;
  const parts = match.score.split(":").map((p) => Number(p.trim()));
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return null;
  }
  if (parts[0] > parts[1]) return "home";
  if (parts[1] > parts[0]) return "away";
  return null;
}

export type ResultChampionshipItem = {
  id: string;
  name: string;
  mode: "sports" | "live" | "zone";
  logoSrc?: string;
  count?: number;
  matches: ResultMatchItem[];
};

export type ResultSportGroupItem = {
  id: string;
  name: string;
  iconToken: string;
  championships: ResultChampionshipItem[];
};

type ResultsSportGroupProps = {
  locale: Locale;
  activeTab?: ResultsModeTab;
  sport: ResultSportGroupItem;
  sportCollapsed: boolean;
  onToggleSport: () => void;
  expandedChamps: Record<string, boolean>;
  onToggleChamp: (champId: string) => void;
  markedChamps: Record<string, boolean>;
  onToggleMarkChamp: (champId: string) => void;
  showTeamLogos: boolean;
  detailedScore: boolean;
};

/** Collapsible sport section containing championship accordion rows and match results. */
export function ResultsSportGroup({
  locale,
  activeTab = "sports",
  sport,
  sportCollapsed,
  onToggleSport,
  expandedChamps,
  onToggleChamp,
  markedChamps,
  onToggleMarkChamp,
  showTeamLogos,
  detailedScore,
}: ResultsSportGroupProps) {
  const [expandedMatches, setExpandedMatches] = useState<
    Record<string, boolean>
  >({});
  const { activeStreams, openStream, closeStream } = useRightRail();

  const toggleMatchExpanded = (matchId: string) => {
    setExpandedMatches((prev) => ({ ...prev, [matchId]: !prev[matchId] }));
  };

  return (
    <section className="overflow-clip rounded-md border border-bet-slip-divider bg-surface-main shadow-xs">
      <button
        type="button"
        aria-expanded={!sportCollapsed}
        onClick={onToggleSport}
        className="flex h-9 w-full cursor-pointer items-center justify-between border-0 border-b border-border-list bg-surface-panel px-3 text-left text-md font-medium text-sidebar-menu-section-label transition-colors hover:bg-champ-head lg:sticky lg:top-[var(--sticky-sidebar-top)] lg:z-10 lg:will-change-transform"
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <SidebarSportIcon
            token={sport.iconToken}
            className="size-5 shrink-0 text-sidebar-menu-section-label"
          />
          <span className="truncate">{sport.name}</span>
        </span>
        <IconChevronsUp
          className={cn(
            "size-4.5 shrink-0 text-sidebar-menu-section-label transition-transform",
            sportCollapsed && "rotate-180",
          )}
          stroke={2.5}
          aria-hidden
        />
      </button>

      {!sportCollapsed ? (
        <ul className="m-0 flex list-none flex-col gap-1 bg-surface-main p-1">
          {sport.championships.map((champ) => {
            const hasMatches = champ.matches.length > 0;
            const isExpanded = hasMatches && Boolean(expandedChamps[champ.id]);
            const isMarked = Boolean(markedChamps[champ.id]);
            return (
              <li
                key={champ.id}
                className="flex flex-col overflow-hidden rounded-md border border-border-list bg-express-surface"
              >
                <div className="flex min-h-8 items-center justify-between gap-2 px-2.5 py-1 transition-colors hover:bg-sidebar-menu-section-band">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isMarked}
                      aria-label={`Mark ${champ.name}`}
                      onClick={() => onToggleMarkChamp(champ.id)}
                      className={cn(
                        "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors",
                        isMarked
                          ? "border-nav-mid bg-nav-mid text-text-on-nav"
                          : "border-bet-slip-divider bg-surface-main text-transparent hover:border-nav-mid",
                      )}
                    >
                      <IconCheck className="size-3" stroke={3} aria-hidden />
                    </button>
                    <span aria-hidden="true" className="h-4 w-px shrink-0 bg-bet-slip-divider" />
                    {champ.logoSrc ? (
                      <Image
                        src={champ.logoSrc}
                        alt=""
                        width={16}
                        height={16}
                        className="size-4 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <IconTrophyFilled className="size-4 shrink-0 text-trophy-gold" aria-hidden />
                    )}
                    {hasMatches ? (
                      <button
                        type="button"
                        onClick={() => onToggleChamp(champ.id)}
                        className="min-w-0 flex-1 cursor-pointer truncate border-0 bg-transparent p-0 text-left text-md font-normal text-text-primary"
                      >
                        {champ.name}
                      </button>
                    ) : (
                      <span className="min-w-0 flex-1 truncate text-md font-normal text-text-primary">
                        {champ.name}
                      </span>
                    )}
                  </div>
                  {hasMatches ? (
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-label={champ.name}
                      onClick={() => onToggleChamp(champ.id)}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-text-primary"
                    >
                      {isExpanded ? (
                        <IconChevronUp className="size-4" stroke={2.5} aria-hidden />
                      ) : (
                        <IconChevronDown className="size-4" stroke={2.5} aria-hidden />
                      )}
                    </button>
                  ) : null}
                </div>

                {isExpanded && hasMatches ? (
                  <div className="flex flex-col gap-0.5 p-1 pt-0">
                    {champ.matches.map((match) => {
                      const winner = resolveWinner(match);
                      const hasDetails =
                        activeTab === "zone"
                          ? Boolean(match.zoneEvents?.length)
                          : Boolean(match.stats?.length);
                      const isMatchExpanded = Boolean(expandedMatches[match.id]);
                      const isStreamActive = activeStreams.some(
                        (s) => s.id === match.id,
                      );
                      return (
                        <div
                          key={match.id}
                          className="overflow-hidden rounded-md bg-surface-main"
                        >
                          <div className="flex min-h-11 items-stretch px-2.5 py-1 text-sm">
                            <div className="flex w-14 shrink-0 flex-col items-center justify-center gap-0.5 border-r border-border-list pr-2.5 leading-4 text-text-primary tabular-nums">
                              {activeTab === "live" ? (
                                <>
                                  <span>passed</span>
                                  <span>{match.time}</span>
                                </>
                              ) : (
                                <>
                                  <span>{match.date ?? "30/12"}</span>
                                  <span>{match.time}</span>
                                </>
                              )}
                              {activeTab === "sports" && match.hasVideo ? (
                                <SbTooltip
                                  content={t(locale, "match.normal.stream")}
                                  side="top"
                                  align="start"
                                  alignOffset={8}
                                >
                                  <button
                                    type="button"
                                    aria-pressed={isStreamActive}
                                    aria-label={t(locale, "match.normal.stream")}
                                    onClick={() => {
                                      if (isStreamActive) {
                                        closeStream(match.id);
                                      } else {
                                        openStream({
                                          id: match.id,
                                          href: `/${locale}/live/${match.id}`,
                                        });
                                      }
                                    }}
                                    className={cn(
                                      "mt-0.5 inline-flex h-6 w-9 cursor-pointer items-center justify-center rounded-md border-0 p-0 transition-colors",
                                      isStreamActive
                                        ? "bg-nav-mid text-text-on-nav"
                                        : "bg-champ-head text-sidebar-menu-section-label hover:bg-bet-slip-divider",
                                    )}
                                  >
                                    <IconBrandYoutube
                                      className="size-3.5"
                                      stroke={1.75}
                                      aria-hidden
                                    />
                                  </button>
                                </SbTooltip>
                              ) : null}
                            </div>

                            <div className="flex w-56 min-w-0 shrink-0 flex-col justify-center gap-0.5 border-r border-border-list px-2.5 sm:w-64">
                              <div className="flex min-w-0 items-center gap-1.5 leading-4">
                                {showTeamLogos ? (
                                  match.homeLogoSrc ? (
                                    <Image
                                      src={match.homeLogoSrc}
                                      alt=""
                                      width={14}
                                      height={14}
                                      className="size-3.5 shrink-0 rounded-full object-contain"
                                    />
                                  ) : (
                                    <IconShield
                                      className="size-3.5 shrink-0 text-nav-mid"
                                      stroke={1.75}
                                      aria-hidden
                                    />
                                  )
                                ) : null}
                                <span className="truncate text-md text-text-primary">
                                  {match.home}
                                </span>
                                {activeTab !== "live" && winner === "home" ? (
                                  <span className="shrink-0 text-2xs font-bold text-accent-cta uppercase">
                                    WIN
                                  </span>
                                ) : null}
                              </div>

                              <div className="flex min-w-0 items-center gap-1.5 leading-4">
                                {showTeamLogos ? (
                                  match.awayLogoSrc ? (
                                    <Image
                                      src={match.awayLogoSrc}
                                      alt=""
                                      width={14}
                                      height={14}
                                      className="size-3.5 shrink-0 rounded-full object-contain"
                                    />
                                  ) : (
                                    <IconShield
                                      className="size-3.5 shrink-0 text-nav-mid"
                                      stroke={1.75}
                                      aria-hidden
                                    />
                                  )
                                ) : null}
                                <span className="truncate text-md text-text-primary">
                                  {match.away}
                                </span>
                                {activeTab !== "live" && winner === "away" ? (
                                  <span className="shrink-0 text-2xs font-bold text-accent-cta uppercase">
                                    WIN
                                  </span>
                                ) : null}
                              </div>
                            </div>

                            <div className="flex w-28 shrink-0 items-center gap-1.5 border-r border-border-list px-2.5 text-text-primary tabular-nums">
                              <span className="text-md font-bold">
                                {match.score}
                              </span>
                              {(activeTab === "live" ||
                                activeTab === "zone" ||
                                detailedScore) &&
                                match.detailedScore ? (
                                <span className="text-sm font-normal">
                                  {match.detailedScore}
                                </span>
                              ) : null}
                            </div>

                            <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pl-2.5 text-sm text-text-primary">
                              <span className="truncate">
                                {match.note ?? ""}
                              </span>
                              <span className="flex shrink-0 items-center gap-1.5">
                                {activeTab === "live" ? (
                                  <Link
                                    href={`/${locale}/live/${match.id}`}
                                    className="text-sm text-link-bright underline hover:no-underline"
                                  >
                                    {t(locale, "match.normal.streamGoToMatch")}
                                  </Link>
                                ) : hasDetails ? (
                                  <button
                                    type="button"
                                    aria-expanded={isMatchExpanded}
                                    aria-label={`${match.home} vs ${match.away} details`}
                                    onClick={() => toggleMatchExpanded(match.id)}
                                    className="inline-flex cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-text-primary"
                                  >
                                    {isMatchExpanded ? (
                                      <IconChevronUp
                                        className="size-4"
                                        stroke={2.5}
                                        aria-hidden
                                      />
                                    ) : (
                                      <IconChevronDown
                                        className="size-4"
                                        stroke={2.5}
                                        aria-hidden
                                      />
                                    )}
                                  </button>
                                ) : null}
                              </span>
                            </div>
                          </div>

                          {isMatchExpanded &&
                          activeTab === "zone" &&
                          match.zoneEvents?.length ? (
                            <div className="border-t border-l-2 border-border-list border-l-accent-cta text-sm text-text-primary">
                              <div className="flex items-stretch border-b border-border-list bg-surface-main px-2.5 py-1.5 font-normal text-text-primary">
                                <span className="w-10 shrink-0 border-r border-border-list pr-2 text-center">
                                  №
                                </span>
                                <span className="w-28 shrink-0 border-r border-border-list px-2 text-center">
                                  Time of match
                                </span>
                                <span className="w-16 shrink-0 border-r border-border-list px-2 text-center">
                                  Team
                                </span>
                                <span className="min-w-0 flex-1 pl-2.5">
                                  Event
                                </span>
                              </div>
                              {match.zoneEvents.map((half) => (
                                <div key={half.halfLabel}>
                                  <div className="border-b border-border-list bg-sidebar-menu-section-band px-3 py-1.5 text-md text-text-primary">
                                    {half.halfLabel}
                                  </div>
                                  {half.events.map((ev) => (
                                    <div
                                      key={ev.num}
                                      className="flex items-stretch border-b border-border-list bg-surface-main px-2.5 py-1.5 text-md text-text-primary last:border-b-0 tabular-nums"
                                    >
                                      <span className="w-10 shrink-0 border-r border-border-list pr-2 text-center">
                                        {ev.num}
                                      </span>
                                      <span className="w-28 shrink-0 border-r border-border-list px-2 text-center">
                                        {ev.time}
                                      </span>
                                      <span className="w-16 shrink-0 border-r border-border-list px-2 text-center">
                                        {ev.team}
                                      </span>
                                      <span className="min-w-0 flex-1 pl-2.5">
                                        {ev.event}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              ))}
                            </div>
                          ) : isMatchExpanded && match.stats?.length ? (
                            <div className="border-t border-l-3 border-border-list border-l-accent-cta">
                              {match.stats.map((stat, idx) => (
                                <div
                                  key={stat.label}
                                  className={cn(
                                    "flex items-start border-b border-border-list px-2.5 py-2 text-md text-text-primary last:border-b-0",
                                    idx % 2 === 0
                                      ? "bg-sidebar-menu-section-band"
                                      : "bg-surface-main",
                                  )}
                                >
                                  <div className="w-[19.375rem] shrink-0 pr-2.5 sm:w-[21.375rem]">
                                    {stat.label}
                                  </div>
                                  <div className="min-w-0 flex-1 pl-2.5 tabular-nums">
                                    {stat.detail ? (
                                      <>
                                        <span className="font-bold">
                                          {stat.value}
                                        </span>{" "}
                                        <span>{stat.detail}</span>
                                      </>
                                    ) : (
                                      <span>{stat.value}</span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
