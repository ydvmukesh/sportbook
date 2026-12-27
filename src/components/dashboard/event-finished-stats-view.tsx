"use client";

import { useEffect, useState } from "react";
import {
  IconBuildingStadium,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react";
import { EventFinishedLineupCard } from "@/components/dashboard/event-finished-lineup-card";
import { EventFinishedScorecardCard } from "@/components/dashboard/event-finished-scorecard-card";
import { useEventFinishedStatsData } from "@/components/dashboard/event-markets-data-provider";
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type EventFinishedStatsViewProps = {
  locale: Locale;
  champTitle: string;
  homeName: string;
  awayName?: string;
  homeFlagSrc?: string;
  awayFlagSrc?: string;
  homeScore: string;
  awayScore: string;
  initialCollecting?: boolean;
  onBack: () => void;
};

export function EventFinishedStatsView({
  locale,
  champTitle,
  homeName,
  awayName,
  homeFlagSrc,
  awayFlagSrc,
  homeScore,
  awayScore,
  initialCollecting = true,
  onBack,
}: EventFinishedStatsViewProps) {
  const {
    homeStartingLineup,
    awayStartingLineup,
    homeSubstitutes,
    awaySubstitutes,
    scorecardByTeam,
  } = useEventFinishedStatsData();
  const [collecting, setCollecting] = useState(initialCollecting);
  const [progress, setProgress] = useState(12);
  const [heroTab, setHeroTab] = useState<"stats" | "h2h" | "archive">("stats");

  useEffect(() => {
    if (!collecting) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          setCollecting(false);
          return 100;
        }
        return Math.min(100, prev + 4);
      });
    }, 55);
    return () => window.clearInterval(interval);
  }, [collecting]);

  if (collecting) {
    return (
      <div
        data-ui="event-finished-collecting"
        className="flex min-h-[26rem] flex-col items-center justify-center rounded-b-lg bg-white px-6 py-12 text-center"
      >
        <h2 className="m-0 text-lg font-semibold text-text-primary">
          {t(locale, "match.normal.eventFinished")}
        </h2>
        <p className="mt-2 mb-0 max-w-md text-md leading-snug text-nav-mid">
          {t(locale, "match.normal.eventFinishedCollecting")}
        </p>
        <div className="mt-6 h-1 w-64 overflow-hidden rounded-full bg-sidebar-row-active">
          <div
            className="h-full rounded-full bg-modal-question transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex h-control cursor-pointer items-center justify-center rounded-md border-0 bg-sidebar-row-active px-4 text-sm font-medium uppercase text-nav-mid transition-colors hover:bg-champ-head"
        >
          {t(locale, "match.normal.otherEvents")}
        </button>
      </div>
    );
  }

  const awayDisplay = awayName || "Sri Lanka";

  return (
    <div data-ui="event-finished-stats-view" className="flex flex-col">
      {/* Event finished banner */}
      <div
        className="relative flex flex-col items-center justify-center overflow-hidden px-4 py-6 text-center text-text-on-nav"
        style={{ background: "var(--gradient-scoreboard-backdrop)" }}
      >
        <span className="relative z-[2] text-2xl font-bold uppercase tracking-wide">
          {t(locale, "match.normal.eventFinished")}
        </span>
        <span className="relative z-[2] mt-1 text-md text-text-on-nav/90">
          {t(locale, "match.normal.eventFinishedSub")}
        </span>
      </div>

      {/* Back / Next bar */}
      <div className="flex items-center justify-between bg-nav-deep px-3 py-2 text-sm text-text-on-nav/90">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-sm text-text-on-nav/90 transition-colors hover:text-text-on-nav"
        >
          <IconChevronLeft className="size-3.5" stroke={2} aria-hidden />
          <span>Back</span>
        </button>
        <span className="inline-flex items-center gap-1 text-text-on-nav/60">
          <span>{t(locale, "common.normal.next")}</span>
          <IconChevronRight className="size-3.5" stroke={2} aria-hidden />
        </span>
      </div>

      {/* Stats hero */}
      <div className="bg-stream-outer px-3 pt-2.5 text-text-on-nav">
        <div className="text-2xs uppercase tracking-wide text-text-on-nav/75">
          <span className="underline">{champTitle}</span>
          <span className="mx-1.5">/</span>
          <span>
            {homeName} - {awayDisplay} - {t(locale, "match.normal.statisticsTab")}
          </span>
        </div>

        <div className="mt-2 flex flex-col items-center py-4">
          <div className="flex w-full items-center gap-1.5 text-sm text-text-on-nav/80">
            <IconBuildingStadium className="size-4 shrink-0" stroke={1.75} aria-hidden />
            <span>Maharashtra Cricket Association (Pune)</span>
          </div>
          <span className="mt-2 rounded bg-accent-cta px-3 py-0.5 text-xs font-semibold uppercase text-text-on-nav">
            {t(locale, "betSlip.normal.liveBadge")}
          </span>
          <div className="mt-3 flex flex-col gap-1.5 text-base font-medium">
            <div className="flex items-center justify-between gap-8">
              <span className="inline-flex items-center gap-2">
                {homeFlagSrc ? (
                  <TeamFlagIcon src={homeFlagSrc} label={homeName} />
                ) : null}
                <span>{homeName}:</span>
              </span>
              <span className="tabular-nums">{homeScore}</span>
            </div>
            <div className="flex items-center justify-between gap-8">
              <span className="inline-flex items-center gap-2">
                {awayFlagSrc ? (
                  <TeamFlagIcon src={awayFlagSrc} label={awayDisplay} />
                ) : null}
                <span>{awayDisplay}:</span>
              </span>
              <span className="tabular-nums">{awayScore}</span>
            </div>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-center gap-6">
          {(
            [
              { id: "stats" as const, label: t(locale, "match.normal.statisticsTab") },
              { id: "h2h" as const, label: t(locale, "match.normal.h2hTab") },
              { id: "archive" as const, label: t(locale, "match.normal.archiveTab") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setHeroTab(tab.id)}
              className={cn(
                "cursor-pointer border-0 border-b-2 bg-transparent py-2 text-sm font-medium uppercase transition-colors",
                heroTab === tab.id
                  ? "border-accent-cta text-accent-cta"
                  : "border-transparent text-text-on-nav/80 hover:text-text-on-nav",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lineup & Scorecard */}
      <div className="flex flex-col gap-2 bg-border-list p-2">
        {heroTab !== "stats" ? (
          <div className="rounded-md bg-white p-4 text-center text-sm text-nav-mid">
            {heroTab === "h2h"
              ? `${homeName} vs ${awayDisplay} — 18 matches (${homeName} 12, ${awayDisplay} 6)`
              : `${champTitle} — Recent completed fixtures archive`}
          </div>
        ) : (
          <>
            <EventFinishedLineupCard
              locale={locale}
              homeName={homeName}
              awayDisplay={awayDisplay}
              homeFlagSrc={homeFlagSrc}
              awayFlagSrc={awayFlagSrc}
              homeStartingLineup={homeStartingLineup}
              awayStartingLineup={awayStartingLineup}
              homeSubstitutes={homeSubstitutes}
              awaySubstitutes={awaySubstitutes}
            />
            <EventFinishedScorecardCard
              locale={locale}
              homeName={homeName}
              awayDisplay={awayDisplay}
              scorecardByTeam={scorecardByTeam}
            />
          </>
        )}
      </div>
    </div>
  );
}
