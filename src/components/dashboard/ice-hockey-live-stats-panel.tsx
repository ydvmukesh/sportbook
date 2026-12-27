"use client";

import { useState } from "react";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";
import { cn } from "@/lib/cn";

type IceHockeyStatRow = {
  label: string;
  home: number;
  away: number;
};

const ICE_HOCKEY_STATS: IceHockeyStatRow[] = [
  { label: "Attacks", home: 55, away: 81 },
  { label: "Penalties", home: 1, away: 1 },
  { label: "Goals during powerplay", home: 1, away: 0 },
  { label: "Possession %", home: 48, away: 52 },
  { label: "2-min. penalties", home: 1, away: 1 },
];

type IceHockeyLiveStatsPanelProps = {
  homeName: string;
  awayName: string;
  homeFlagSrc?: string;
  awayFlagSrc?: string;
  homeToken?: string;
  awayToken?: string;
};

export function IceHockeyLiveStatsPanel({
  homeName,
  awayName,
  homeFlagSrc,
  awayFlagSrc,
  homeToken = "sports:2",
  awayToken = "sports:2",
}: IceHockeyLiveStatsPanelProps) {
  const [activeTab, setActiveTab] = useState<"standings" | "visual">("standings");

  return (
    <div
      data-region="ice-hockey-stats-panel"
      className="relative z-[2] flex h-full min-h-0 flex-col justify-between gap-1.5 border-r border-white/10 px-3 py-2 text-text-on-nav"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="shrink-0">
          {homeFlagSrc ? (
            <TeamFlagIcon src={homeFlagSrc} label={homeName} />
          ) : (
            <SidebarSportIcon token={homeToken} className="size-5 text-text-on-nav" />
          )}
        </div>
        <div className="flex items-center gap-4" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "standings"}
            onClick={() => setActiveTab("standings")}
            className={cn(
              "cursor-pointer border-0 border-b-2 bg-transparent pb-1 text-md font-medium transition-colors",
              activeTab === "standings"
                ? "border-accent-cta text-text-on-nav"
                : "border-transparent text-text-on-nav/80 hover:text-text-on-nav",
            )}
          >
            Standings
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "visual"}
            onClick={() => setActiveTab("visual")}
            className={cn(
              "cursor-pointer border-0 border-b-2 bg-transparent pb-1 text-md font-medium transition-colors",
              activeTab === "visual"
                ? "border-accent-cta text-text-on-nav"
                : "border-transparent text-text-on-nav/80 hover:text-text-on-nav",
            )}
          >
            Visual stats
          </button>
        </div>
        <div className="shrink-0">
          {awayFlagSrc ? (
            <TeamFlagIcon src={awayFlagSrc} label={awayName} />
          ) : (
            <SidebarSportIcon token={awayToken} className="size-5 text-text-on-nav" />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-1.5">
        {ICE_HOCKEY_STATS.map((row) => {
          const total = row.home + row.away;
          const homePct = total > 0 ? Math.round((row.home / total) * 100) : 50;
          const awayPct = 100 - homePct;

          if (activeTab === "visual") {
            return (
              <div
                key={row.label}
                className="grid grid-cols-[1.5rem_1fr_1.5rem] items-center gap-2 px-1"
              >
                <span className="text-sm font-medium text-registration-legal-link tabular-nums">
                  {row.home}
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="truncate text-center text-sm leading-none text-text-on-nav">
                    {row.label}
                  </span>
                  <div className="flex h-1.5 w-full items-stretch overflow-hidden rounded-full bg-black/25">
                    {homePct > 0 ? (
                      <span
                        className="h-full bg-registration-legal-link transition-[width]"
                        style={{ width: `${homePct}%` }}
                      />
                    ) : null}
                    {homePct > 0 && awayPct > 0 ? (
                      <span aria-hidden className="w-0.5 shrink-0 bg-surface-main" />
                    ) : null}
                    {awayPct > 0 ? (
                      <span
                        className="h-full bg-accent-cta transition-[width]"
                        style={{ width: `${awayPct}%` }}
                      />
                    ) : null}
                  </div>
                </div>
                <span className="text-right text-sm font-medium text-accent-cta tabular-nums">
                  {row.away}
                </span>
              </div>
            );
          }

          return (
            <div
              key={row.label}
              className="flex items-center justify-between gap-2 rounded-sm bg-white/10 px-2.5 py-1 text-sm leading-tight"
            >
              <span className="min-w-6 font-medium text-registration-legal-link tabular-nums">
                {row.home}
              </span>
              <span className="truncate text-center text-text-on-nav">
                {row.label}
              </span>
              <span className="min-w-6 text-right font-medium text-accent-cta tabular-nums">
                {row.away}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
