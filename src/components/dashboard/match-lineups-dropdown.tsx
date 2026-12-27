"use client";

import type { RefObject } from "react";
import {
  IconArrowNarrowDown,
  IconArrowNarrowUp,
  IconChevronDown,
  IconChevronUp,
  IconShirtFilled,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import lineupsData from "@/data/en/scoreboard-lineups.json";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type LineupPlayerEvent =
  | { type: "sub"; title?: string }
  | { type: "goal"; count: number };

type LineupRow = {
  homeNumber: string;
  homeName: string;
  homeEvent?: LineupPlayerEvent;
  awayName: string;
  awayNumber: string;
  awayEvent?: LineupPlayerEvent;
};

type LineupSection = {
  id: string;
  title: string;
  rows: LineupRow[];
};

const LINEUP_SECTIONS = lineupsData.sections as LineupSection[];

type MatchLineupsDropdownProps = {
  locale: Locale;
  homeName: string;
  awayName?: string;
  homeFlagSrc?: string;
  awayFlagSrc?: string;
  homeFlagToken: string;
  awayFlagToken: string;
  open: boolean;
  onToggle: () => void;
  dropdownRef: RefObject<HTMLDivElement | null>;
};

function PlayerEventBadge({
  event,
  sportToken,
}: {
  event?: LineupPlayerEvent;
  sportToken: string;
}) {
  if (!event) return null;
  if (event.type === "sub") {
    return (
      <span
        title={event.title ?? "Substitution"}
        aria-label={event.title ?? "Substitution"}
        className="inline-flex shrink-0 items-center"
      >
        <IconArrowNarrowUp className="-mr-1.5 size-3.5 text-sub-in" stroke={2.5} aria-hidden />
        <IconArrowNarrowDown className="size-3.5 text-sub-out" stroke={2.5} aria-hidden />
      </span>
    );
  }
  return (
    <span aria-label="Goal" className="inline-flex shrink-0 items-center gap-0.5 text-2xs text-text-muted">
      <span>x{event.count}</span>
      <SidebarSportIcon token={sportToken} className="size-3 shrink-0 text-nav-mid" />
    </span>
  );
}

export function MatchLineupsDropdown({
  locale,
  homeName,
  awayName,
  homeFlagSrc,
  awayFlagSrc,
  homeFlagToken,
  awayFlagToken,
  open,
  onToggle,
  dropdownRef,
}: MatchLineupsDropdownProps) {
  return (
    <div ref={dropdownRef} className="relative">
      <SbTooltip
        content={t(locale, "match.normal.lineups")}
        side="top"
        disableTooltip={open}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={t(locale, "match.normal.lineups")}
          onClick={onToggle}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 transition-colors",
            open
              ? "text-text-on-nav"
              : "text-text-on-nav/80 hover:text-text-on-nav",
          )}
        >
          <IconShirtFilled className="size-4" aria-hidden />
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
          align="left"
          showArrow
          maxHeightRem={24}
          dataUi="lineups-dropdown"
          className="w-[28.125rem] max-w-[calc(100vw-2rem)] p-0"
        >
          <div className="flex items-center justify-between gap-3 px-3 py-2 text-md text-nav-mid">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              {homeFlagSrc ? (
                <TeamFlagIcon src={homeFlagSrc} label={homeName} />
              ) : (
                <SidebarSportIcon
                  token={homeFlagToken}
                  className="size-4 shrink-0 text-nav-mid"
                />
              )}
              <span title={homeName} className="truncate">
                {homeName}
              </span>
            </span>
            {awayName ? (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <span title={awayName} className="truncate">
                  {awayName}
                </span>
                {awayFlagSrc ? (
                  <TeamFlagIcon src={awayFlagSrc} label={awayName} />
                ) : (
                  <SidebarSportIcon
                    token={awayFlagToken}
                    className="size-4 shrink-0 text-nav-mid"
                  />
                )}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col">
            {LINEUP_SECTIONS.map((section) => (
              <table key={section.id} className="w-full table-fixed border-collapse text-left">
                <thead>
                  <tr>
                    <td
                      colSpan={2}
                      className="bg-surface-main py-1.5 text-center text-md text-text-muted"
                    >
                      {section.title}
                    </td>
                  </tr>
                </thead>
                <tbody>
                  {section.rows.map((row, idx) => (
                    <tr
                      key={`${section.id}-${idx}`}
                      className="odd:bg-sidebar-menu-section-band even:bg-surface-main"
                    >
                      <td className="w-1/2 px-3 py-1">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="w-4 shrink-0 text-right text-sm tabular-nums text-text-muted">
                            {row.homeNumber}
                          </span>
                          {row.homeName ? (
                            <span
                              title={row.homeName}
                              className="min-w-0 truncate text-sm text-nav-mid underline decoration-nav-mid/60 underline-offset-2"
                            >
                              {row.homeName}
                            </span>
                          ) : null}
                          <PlayerEventBadge event={row.homeEvent} sportToken={homeFlagToken} />
                        </div>
                      </td>
                      <td className="w-1/2 px-3 py-1">
                        <div className="flex min-w-0 items-center justify-end gap-2">
                          <PlayerEventBadge event={row.awayEvent} sportToken={awayFlagToken} />
                          {row.awayName ? (
                            <span
                              title={row.awayName}
                              className="min-w-0 truncate text-sm text-nav-mid underline decoration-nav-mid/60 underline-offset-2"
                            >
                              {row.awayName}
                            </span>
                          ) : null}
                          <span className="w-4 shrink-0 text-left text-sm tabular-nums text-text-muted">
                            {row.awayNumber}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </div>
        </ToolbarDropdown>
      ) : null}
    </div>
  );
}
