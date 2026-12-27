"use client";

import type { RefObject } from "react";
import { IconChevronDown, IconChevronUp, IconTrophy } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

const STANDINGS_ROWS = [
  { rank: 1, team: "Adelaide Strikers", mp: 3, w: 2, d: 0, l: 1, gs: 0, gc: 0, gd: "0 - 0 | 0", pts: 4, highlight: "none" as const },
  { rank: 2, team: "Melbourne Renegades", mp: 3, w: 2, d: 0, l: 1, gs: 0, gc: 0, gd: "0 - 0 | 0", pts: 4, highlight: "none" as const },
  { rank: 3, team: "Perth Scorchers", mp: 2, w: 2, d: 0, l: 0, gs: 0, gc: 0, gd: "0 - 0 | 0", pts: 4, highlight: "blue" as const },
  { rank: 4, team: "Brisbane Heat", mp: 3, w: 2, d: 0, l: 1, gs: 0, gc: 0, gd: "0 - 0 | 0", pts: 4, highlight: "none" as const },
  { rank: 5, team: "Sydney Sixers", mp: 3, w: 1, d: 0, l: 2, gs: 0, gc: 0, gd: "0 - 0 | 0", pts: 2, highlight: "none" as const },
  { rank: 6, team: "Melbourne Stars", mp: 2, w: 1, d: 0, l: 1, gs: 0, gc: 0, gd: "0 - 0 | 0", pts: 2, highlight: "green" as const },
  { rank: 7, team: "Sydney Thunder", mp: 3, w: 1, d: 0, l: 2, gs: 0, gc: 0, gd: "0 - 0 | 0", pts: 2, highlight: "none" as const },
  { rank: 8, team: "Hobart Hurricanes", mp: 3, w: 0, d: 0, l: 3, gs: 0, gc: 0, gd: "0 - 0 | 0", pts: 0, highlight: "none" as const },
] as const;

type MatchStandingsDropdownProps = {
  locale: Locale;
  open: boolean;
  onToggle: () => void;
  dropdownRef: RefObject<HTMLDivElement | null>;
};

export function MatchStandingsDropdown({
  locale,
  open,
  onToggle,
  dropdownRef,
}: MatchStandingsDropdownProps) {
  return (
    <div ref={dropdownRef} className="relative">
      <SbTooltip
        content={t(locale, "match.normal.standings")}
        side="top"
        disableTooltip={open}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={t(locale, "match.normal.standings")}
          onClick={onToggle}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 transition-colors",
            open
              ? "text-text-on-nav"
              : "text-text-on-nav/80 hover:text-text-on-nav",
          )}
        >
          <IconTrophy className="size-4.5" stroke={1.75} aria-hidden />
          {open ? (
            <IconChevronUp className="size-4" stroke={2} aria-hidden />
          ) : (
            <IconChevronDown className="size-4" stroke={2} aria-hidden />
          )}
        </button>
      </SbTooltip>
      {open ? (
        <ToolbarDropdown
          placement="below"
          align="right"
          showArrow
          maxHeightRem={13.625}
          dataUi="standings-dropdown"
          className="h-[13.625rem] w-[21.125rem] max-w-[calc(100vw-2rem)] overflow-hidden p-0"
        >
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="bg-white text-text-muted">
                <th className="w-5 py-1 pl-2 pr-1 text-left font-normal" />
                <th className="py-1 pr-1.5 text-left font-normal" />
                <th className="px-0.5 py-1 text-center font-normal">MP</th>
                <th className="px-0.5 py-1 text-center font-normal">W</th>
                <th className="px-0.5 py-1 text-center font-normal">D</th>
                <th className="px-0.5 py-1 text-center font-normal">L</th>
                <th className="px-0.5 py-1 text-center font-normal">GS</th>
                <th className="px-0.5 py-1 text-center font-normal">GC</th>
                <th className="px-1 py-1 text-center font-normal">GD</th>
                <th className="py-1 pl-0.5 pr-2 text-center font-normal">Pts</th>
              </tr>
            </thead>
            <tbody>
              {STANDINGS_ROWS.map((row, idx) => {
                const rowTone =
                  row.highlight === "blue"
                    ? "text-blue-500"
                    : row.highlight === "green"
                      ? "text-accent-cta"
                      : "text-text-primary";
                return (
                  <tr
                    key={row.rank}
                    className={cn(
                      idx % 2 === 0
                        ? "bg-sidebar-menu-section-band"
                        : "bg-white",
                      rowTone,
                    )}
                  >
                    <td className="py-1 pl-2 pr-1 text-left">{row.rank}</td>
                    <td className="whitespace-nowrap py-1 pr-1.5 text-left">
                      {row.team}
                    </td>
                    <td className="px-0.5 py-1 text-center">{row.mp}</td>
                    <td className="px-0.5 py-1 text-center">{row.w}</td>
                    <td className="px-0.5 py-1 text-center">{row.d}</td>
                    <td className="px-0.5 py-1 text-center">{row.l}</td>
                    <td className="px-0.5 py-1 text-center">{row.gs}</td>
                    <td className="px-0.5 py-1 text-center">{row.gc}</td>
                    <td className="whitespace-nowrap px-1 py-1 text-center">
                      {row.gd}
                    </td>
                    <td className="py-1 pl-0.5 pr-2 text-center">{row.pts}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ToolbarDropdown>
      ) : null}
    </div>
  );
}
