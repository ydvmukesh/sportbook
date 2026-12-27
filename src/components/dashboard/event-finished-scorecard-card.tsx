"use client";

import { useState } from "react";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, ScorecardRow } from "@/types/sportbook";

type EventFinishedScorecardCardProps = {
  locale: Locale;
  homeName: string;
  awayDisplay: string;
  scorecardByTeam: {
    home: ScorecardRow[];
    away: ScorecardRow[];
  };
};

export function EventFinishedScorecardCard({
  locale,
  homeName,
  awayDisplay,
  scorecardByTeam,
}: EventFinishedScorecardCardProps) {
  const [scorecardOpen, setScorecardOpen] = useState(true);
  const [scorecardTeam, setScorecardTeam] = useState<"home" | "away">("home");

  return (
    <div className="overflow-hidden rounded-md border border-border-list bg-white">
      <button
        type="button"
        aria-expanded={scorecardOpen}
        onClick={() => setScorecardOpen((prev) => !prev)}
        className="flex h-8 w-full cursor-pointer items-center justify-between border-0 bg-nav-mid px-3 text-sm font-semibold uppercase text-text-on-nav"
      >
        <span>{t(locale, "match.normal.scorecardTitle")}</span>
        {scorecardOpen ? (
          <IconChevronUp className="size-4" stroke={2} aria-hidden />
        ) : (
          <IconChevronDown className="size-4" stroke={2} aria-hidden />
        )}
      </button>
      {scorecardOpen ? (
        <div className="flex flex-col">
          <div className="flex items-center gap-4 border-b border-border-list px-3">
            {(
              [
                { id: "home" as const, label: homeName },
                { id: "away" as const, label: awayDisplay },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScorecardTeam(tab.id)}
                className={cn(
                  "cursor-pointer border-0 border-b-2 bg-transparent py-2 text-2xs font-semibold uppercase transition-colors",
                  scorecardTeam === tab.id
                    ? "border-accent-cta text-accent-cta"
                    : "border-transparent text-text-primary hover:text-nav-mid",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b border-border-list text-nav-mid">
                <th className="px-3 py-2 text-left font-medium">Batsman</th>
                <th className="w-12 px-2 py-2 text-center font-medium">R</th>
                <th className="w-12 px-2 py-2 text-center font-medium">B</th>
                <th className="w-12 px-2 py-2 text-center font-medium">4s</th>
                <th className="w-12 px-2 py-2 text-center font-medium">6s</th>
                <th className="w-16 px-3 py-2 text-right font-medium">S/R</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-list">
              {scorecardByTeam[scorecardTeam].map((row) => (
                <tr key={row.name} className="hover:bg-sidebar-menu-section-band">
                  <td className="px-3 py-2 text-left text-nav-mid">{row.name}</td>
                  <td className="px-2 py-2 text-center text-text-primary">{row.r}</td>
                  <td className="px-2 py-2 text-center text-text-primary">{row.b}</td>
                  <td className="px-2 py-2 text-center text-text-primary">{row.fours}</td>
                  <td className="px-2 py-2 text-center text-text-primary">{row.sixes}</td>
                  <td className="px-3 py-2 text-right text-text-primary">{row.sr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
