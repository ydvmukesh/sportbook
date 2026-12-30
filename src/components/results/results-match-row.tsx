"use client";

import {
  IconBrandYoutube,
  IconChevronDown,
  IconChevronUp,
  IconShield,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { useBettingPanel } from "@/components/layout/shell/betting-panel-provider";
import {
  ResultsMatchStatsTable,
  type ResultMatchStatItem,
} from "@/components/results/results-match-stats-table";
import type { ResultsModeTab } from "@/components/results/results-toolbar";
import {
  ResultsZoneEventsTable,
  type ResultZoneHalfGroup,
} from "@/components/results/results-zone-events-table";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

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

type TeamLineProps = {
  name: string;
  logoSrc?: string;
  showLogo: boolean;
  isWinner: boolean;
  winLabel: string;
};

function TeamLine({
  name,
  logoSrc,
  showLogo,
  isWinner,
  winLabel,
}: TeamLineProps) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 leading-4">
      {showLogo ? (
        logoSrc ? (
          <Image
            src={logoSrc}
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
      <span className="truncate text-md text-text-primary">{name}</span>
      {isWinner ? (
        <span className="shrink-0 text-2xs font-bold text-accent-cta uppercase">
          {winLabel}
        </span>
      ) : null}
    </div>
  );
}

type ResultsMatchRowProps = {
  locale: Locale;
  activeTab: ResultsModeTab;
  match: ResultMatchItem;
  showTeamLogos: boolean;
  detailedScore: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
};

/** 4-column result row supporting `Sports` stats, `LIVE` match links, and `1xZone` timelines. */
export function ResultsMatchRow({
  locale,
  activeTab,
  match,
  showTeamLogos,
  detailedScore,
  isExpanded,
  onToggleExpand,
}: ResultsMatchRowProps) {
  const { activeStreams, openStream, closeStream } = useBettingPanel();
  const winner = resolveWinner(match);
  const hasDetails =
    activeTab === "zone"
      ? Boolean(match.zoneEvents?.length)
      : Boolean(match.stats?.length);
  const isStreamActive = activeStreams.some((s) => s.id === match.id);
  const winLabel = t(locale, "results.normal.win");

  return (
    <div className="overflow-hidden rounded-md bg-surface-main">
      <div className="flex min-h-11 items-stretch px-2.5 py-1 text-sm">
        <div className="flex w-14 shrink-0 flex-col items-center justify-center gap-0.5 border-r border-border-list pr-2.5 leading-4 text-text-primary tabular-nums">
          {activeTab === "live" ? (
            <>
              <span>{t(locale, "results.normal.passed")}</span>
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
                  className="size-4"
                  stroke={1.75}
                  aria-hidden
                />
              </button>
            </SbTooltip>
          ) : null}
        </div>

        <div className="flex w-56 min-w-0 shrink-0 flex-col justify-center gap-0.5 border-r border-border-list px-2.5 sm:w-64">
          <TeamLine
            name={match.home}
            logoSrc={match.homeLogoSrc}
            showLogo={showTeamLogos}
            isWinner={activeTab !== "live" && winner === "home"}
            winLabel={winLabel}
          />
          <TeamLine
            name={match.away}
            logoSrc={match.awayLogoSrc}
            showLogo={showTeamLogos}
            isWinner={activeTab !== "live" && winner === "away"}
            winLabel={winLabel}
          />
        </div>

        <div className="flex w-28 shrink-0 items-center gap-1.5 border-r border-border-list px-2.5 text-text-primary tabular-nums">
          <span className="text-md font-bold">{match.score}</span>
          {(activeTab === "live" || activeTab === "zone" || detailedScore) &&
            match.detailedScore ? (
            <span className="text-sm font-normal">{match.detailedScore}</span>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pl-2.5 text-sm text-text-primary">
          <span className="truncate">{match.note ?? ""}</span>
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
                aria-expanded={isExpanded}
                aria-label={`${match.home} ${t(locale, "match.normal.vs")} ${match.away} ${t(locale, "results.normal.matchDetails")}`}
                onClick={onToggleExpand}
                className="inline-flex cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-text-primary"
              >
                {isExpanded ? (
                  <IconChevronUp className="size-4" stroke={2.5} aria-hidden />
                ) : (
                  <IconChevronDown className="size-4" stroke={2.5} aria-hidden />
                )}
              </button>
            ) : null}
          </span>
        </div>
      </div>

      {isExpanded && activeTab === "zone" && match.zoneEvents?.length ? (
        <ResultsZoneEventsTable locale={locale} zoneEvents={match.zoneEvents} />
      ) : isExpanded && match.stats?.length ? (
        <ResultsMatchStatsTable stats={match.stats} />
      ) : null}
    </div>
  );
}
