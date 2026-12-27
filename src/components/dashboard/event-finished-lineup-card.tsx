"use client";

import { useState } from "react";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type EventFinishedLineupCardProps = {
  locale: Locale;
  homeName: string;
  awayDisplay: string;
  homeFlagSrc?: string;
  awayFlagSrc?: string;
  homeStartingLineup: string[];
  awayStartingLineup: string[];
  homeSubstitutes: string[];
  awaySubstitutes: string[];
};

export function EventFinishedLineupCard({
  locale,
  homeName,
  awayDisplay,
  homeFlagSrc,
  awayFlagSrc,
  homeStartingLineup,
  awayStartingLineup,
  homeSubstitutes,
  awaySubstitutes,
}: EventFinishedLineupCardProps) {
  const [lineupOpen, setLineupOpen] = useState(true);
  const [lineupTeamTab, setLineupTeamTab] = useState<"both" | "home" | "away">("both");

  const showHomeCol = lineupTeamTab === "both" || lineupTeamTab === "home";
  const showAwayCol = lineupTeamTab === "both" || lineupTeamTab === "away";

  return (
    <div className="overflow-hidden rounded-md border border-border-list bg-white">
      <button
        type="button"
        aria-expanded={lineupOpen}
        onClick={() => setLineupOpen((prev) => !prev)}
        className="flex h-8 w-full cursor-pointer items-center justify-between border-0 bg-nav-mid px-3 text-sm font-semibold uppercase text-text-on-nav"
      >
        <span>{t(locale, "match.normal.lineupTitle")}</span>
        {lineupOpen ? (
          <IconChevronUp className="size-4" stroke={2} aria-hidden />
        ) : (
          <IconChevronDown className="size-4" stroke={2} aria-hidden />
        )}
      </button>
      {lineupOpen ? (
        <div className="flex flex-col">
          <div className="flex items-center gap-4 border-b border-border-list px-3">
            {(
              [
                { id: "both" as const, label: t(locale, "match.normal.bothTeams") },
                { id: "home" as const, label: homeName },
                { id: "away" as const, label: awayDisplay },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLineupTeamTab(tab.id)}
                className={cn(
                  "cursor-pointer border-0 border-b-2 bg-transparent py-2 text-2xs font-semibold uppercase transition-colors",
                  lineupTeamTab === tab.id
                    ? "border-accent-cta text-accent-cta"
                    : "border-transparent text-text-primary hover:text-nav-mid",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <SbScrollArea
            type="auto"
            className="max-h-72"
            scrollbarClassName="bg-champ-head"
            thumbClassName="bg-scrollbar-thumb-hover hover:bg-nav-mid"
          >
            <div
              className={cn(
                "grid gap-3 p-2.5",
                lineupTeamTab === "both" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1",
              )}
            >
              {showHomeCol ? (
                <div className="divide-y divide-border-list rounded border border-border-list">
                  <div className="flex items-center gap-2 bg-sidebar-menu-section-band px-3 py-1.5 text-sm font-medium text-text-primary">
                    {homeFlagSrc ? (
                      <TeamFlagIcon src={homeFlagSrc} label={homeName} />
                    ) : null}
                    <span>{homeName}</span>
                  </div>
                  <div className="px-3 py-1.5 text-sm font-medium text-text-primary">
                    {t(locale, "match.normal.startingLineup")}
                  </div>
                  {homeStartingLineup.map((player) => (
                    <div key={player} className="px-3 py-1.5 text-sm text-nav-mid">
                      {player}
                    </div>
                  ))}
                  <div className="px-3 py-1.5 text-sm font-medium text-text-primary">
                    {t(locale, "match.normal.substitutes")}
                  </div>
                  {homeSubstitutes.map((player) => (
                    <div key={player} className="px-3 py-1.5 text-sm text-nav-mid">
                      {player}
                    </div>
                  ))}
                </div>
              ) : null}
              {showAwayCol ? (
                <div className="divide-y divide-border-list rounded border border-border-list">
                  <div className="flex items-center gap-2 bg-sidebar-menu-section-band px-3 py-1.5 text-sm font-medium text-text-primary">
                    {awayFlagSrc ? (
                      <TeamFlagIcon src={awayFlagSrc} label={awayDisplay} />
                    ) : null}
                    <span>{awayDisplay}</span>
                  </div>
                  <div className="px-3 py-1.5 text-sm font-medium text-text-primary">
                    {t(locale, "match.normal.startingLineup")}
                  </div>
                  {awayStartingLineup.map((player) => (
                    <div key={player} className="px-3 py-1.5 text-sm text-nav-mid">
                      {player}
                    </div>
                  ))}
                  <div className="px-3 py-1.5 text-sm font-medium text-text-primary">
                    {t(locale, "match.normal.substitutes")}
                  </div>
                  {awaySubstitutes.map((player) => (
                    <div key={player} className="px-3 py-1.5 text-sm text-nav-mid">
                      {player}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </SbScrollArea>
        </div>
      ) : null}
    </div>
  );
}
