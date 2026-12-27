"use client";

import { IconClock } from "@tabler/icons-react";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";

type IceHockeyScoreboardBodyProps = {
  homeName: string;
  awayName: string;
  homeScore: string;
  awayScore: string;
  homeFlagSrc?: string;
  awayFlagSrc?: string;
  homeToken?: string;
  awayToken?: string;
  homePeriods?: string[];
  awayPeriods?: string[];
  periodLabel?: string;
  clockText?: string;
};

export function IceHockeyScoreboardBody({
  homeName,
  awayName,
  homeScore,
  awayScore,
  homeFlagSrc,
  awayFlagSrc,
  homeToken = "sports:2",
  awayToken = "sports:2",
  homePeriods = ["1", "0", "1"],
  awayPeriods = ["4", "2", "0"],
  periodLabel = "3rd period",
  clockText = "47:35",
}: IceHockeyScoreboardBodyProps) {
  return (
    <div
      data-region="ice-hockey-scoreboard-body"
      className="relative z-[2] my-auto flex flex-col items-center gap-2 py-1 text-text-on-nav"
    >
      <div className="flex items-center gap-1.5 text-sm text-text-on-nav/90">
        <span>{periodLabel}</span>
        <IconClock className="size-3.5 shrink-0" stroke={1.75} aria-hidden />
        <span className="tabular-nums">{clockText}</span>
      </div>

      <div className="flex w-full items-center justify-center gap-3 px-2">
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <span className="truncate text-right text-md font-medium text-text-on-nav">
            {homeName}
          </span>
          {homeFlagSrc ? (
            <TeamFlagIcon src={homeFlagSrc} label={homeName} />
          ) : (
            <SidebarSportIcon token={homeToken} className="size-6 shrink-0 text-text-on-nav" />
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 text-2xl leading-none font-bold tabular-nums">
          <span className="text-registration-legal-link">{homeScore}</span>
          <span className="text-text-on-nav">:</span>
          <span className="text-accent-cta">{awayScore}</span>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-start gap-2">
          {awayFlagSrc ? (
            <TeamFlagIcon src={awayFlagSrc} label={awayName} />
          ) : (
            <SidebarSportIcon token={awayToken} className="size-6 shrink-0 text-text-on-nav" />
          )}
          <span className="truncate text-left text-md font-medium text-text-on-nav">
            {awayName}
          </span>
        </div>
      </div>

      <div className="w-full max-w-[20rem] overflow-hidden rounded-md bg-black/30 px-3 py-1.5 text-2xs tabular-nums">
        <div className="grid grid-cols-[1.5rem_repeat(3,minmax(0,1fr))] items-center gap-2 pb-1 text-center text-text-on-nav/80 uppercase">
          <span />
          <span>1st period</span>
          <span>2nd period</span>
          <span>3rd period</span>
        </div>
        <div className="grid grid-cols-[1.5rem_repeat(3,minmax(0,1fr))] items-center gap-2 border-t border-white/10 py-1 text-center font-medium text-registration-legal-link">
          <span className="flex justify-center">
            {homeFlagSrc ? (
              <TeamFlagIcon src={homeFlagSrc} label={homeName} />
            ) : (
              <SidebarSportIcon token={homeToken} className="size-4 text-text-on-nav" />
            )}
          </span>
          <span>{homePeriods[0] ?? "0"}</span>
          <span>{homePeriods[1] ?? "0"}</span>
          <span>{homePeriods[2] ?? "0"}</span>
        </div>
        <div className="grid grid-cols-[1.5rem_repeat(3,minmax(0,1fr))] items-center gap-2 border-t border-white/10 pt-1 text-center font-medium text-accent-cta">
          <span className="flex justify-center">
            {awayFlagSrc ? (
              <TeamFlagIcon src={awayFlagSrc} label={awayName} />
            ) : (
              <SidebarSportIcon token={awayToken} className="size-4 text-text-on-nav" />
            )}
          </span>
          <span>{awayPeriods[0] ?? "0"}</span>
          <span>{awayPeriods[1] ?? "0"}</span>
          <span>{awayPeriods[2] ?? "0"}</span>
        </div>
      </div>
    </div>
  );
}
