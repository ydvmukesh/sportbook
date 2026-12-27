"use client";

import { IconDeviceTv } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SbRollingDigit } from "@/components/ui/sb-rolling-digit";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type PrematchScoreboardBodyProps = {
  locale: Locale;
  homeName: string;
  awayName: string;
  homeFlagSrc?: string;
  awayFlagSrc?: string;
  homeToken: string;
  awayToken: string;
  startTime: string;
};

type FormResult = "win" | "draw" | "loss";

type TeamHistoryRow = {
  date: string;
  home: string;
  score: string;
  away: string;
};

const HOME_FORM: FormResult[] = ["draw", "win", "win", "draw", "draw"];
const AWAY_FORM: FormResult[] = ["win", "win", "loss", "draw", "draw"];

const RECENT_GAMES_BY_SIDE: Record<"home" | "away", TeamHistoryRow[]> = {
  home: [
    { date: "20/12/2026", home: "Sunderland", score: "2 : 2", away: "Crystal Palace" },
    { date: "17/12/2026", home: "Crystal Palace", score: "1 : 0", away: "Sunderland" },
    { date: "14/12/2026", home: "Crystal Palace", score: "2 : 1", away: "Manchester United" },
    { date: "10/12/2026", home: "Jagiellonia Bialystok", score: "2 : 2", away: "Crystal Palace" },
    { date: "05/12/2026", home: "Aston Villa", score: "3 : 3", away: "Crystal Palace" },
  ],
  away: [
    { date: "20/12/2026", home: "Arsenal", score: "3 : 2", away: "Manchester United" },
    { date: "13/12/2026", home: "Arsenal", score: "4 : 1", away: "Bournemouth" },
    { date: "10/12/2026", home: "Arsenal", score: "2 : 4", away: "Real Madrid" },
    { date: "06/12/2026", home: "Tottenham Hotspur", score: "1 : 1", away: "Arsenal" },
    { date: "03/12/2026", home: "Brentford", score: "1 : 1", away: "Arsenal" },
  ],
};

const PREVIOUS_MEETINGS: TeamHistoryRow[] = [
  { date: "26/10/2025", home: "Arsenal", score: "1 : 0", away: "Crystal Palace" },
  { date: "23/04/2025", home: "Arsenal", score: "2 : 2", away: "Crystal Palace" },
  { date: "21/12/2024", home: "Crystal Palace", score: "1 : 5", away: "Arsenal" },
  { date: "18/12/2024", home: "Arsenal", score: "3 : 2", away: "Crystal Palace" },
  { date: "20/01/2024", home: "Arsenal", score: "5 : 0", away: "Crystal Palace" },
];

const INITIAL_COUNTDOWN_SECONDS = 7 * 3600 + 36 * 60 + 49;

function formatDigitPair(value: number): [string, string] {
  const padded = String(Math.max(0, value)).padStart(2, "0");
  return [padded[0] ?? "0", padded[1] ?? "0"];
}

function formatDateLabel(startTime: string): string {
  const date = new Date(startTime);
  if (Number.isNaN(date.getTime())) return "28/12";
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}`;
}

function FormDots({ locale, form }: { locale: Locale; form: FormResult[] }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {form.map((res, idx) => {
        const label =
          res === "win"
            ? t(locale, "match.normal.win")
            : res === "loss"
              ? t(locale, "match.normal.loss")
              : t(locale, "match.normal.draw");
        return (
          <SbTooltip key={idx} content={label} side="top">
            <span
              aria-label={label}
              className={cn(
                "size-2 rounded-full",
                res === "win"
                  ? "bg-accent-cta"
                  : res === "loss"
                    ? "bg-red-500"
                    : "bg-slate-400",
              )}
            />
          </SbTooltip>
        );
      })}
    </span>
  );
}

/** Pre-match (`!isLive`) scoreboard center block with countdown, matchup, form dots, and win probabilities. */
export function PrematchScoreboardBody({
  locale,
  homeName,
  awayName,
  homeFlagSrc,
  awayFlagSrc,
  homeToken,
  awayToken,
  startTime,
}: PrematchScoreboardBodyProps) {
  const [remainingSeconds, setRemainingSeconds] = useState(INITIAL_COUNTDOWN_SECONDS);
  const [openTeamInfo, setOpenTeamInfo] = useState<"home" | "away" | null>(null);
  const [teamInfoTab, setTeamInfoTab] = useState<"recent" | "h2h">("recent");
  const containerRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const openTeamPopover = (side: "home" | "away") => {
    clearHoverTimer();
    setOpenTeamInfo(side);
  };

  useEffect(() => {
    if (!openTeamInfo) return;
    window.dispatchEvent(
      new CustomEvent("sportbook:close-floating-menus", {
        detail: { source: "team-info" },
      }),
    );
  }, [openTeamInfo]);

  useEffect(() => {
    const handleCloseFloating = (e: Event) => {
      const custom = e as CustomEvent<{ source?: string }>;
      if (custom.detail?.source !== "team-info") {
        setOpenTeamInfo(null);
      }
    };
    window.addEventListener("sportbook:close-floating-menus", handleCloseFloating);
    return () =>
      window.removeEventListener("sportbook:close-floating-menus", handleCloseFloating);
  }, []);

  const scheduleCloseTeamPopover = () => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setOpenTeamInfo(null);
    }, 140);
  };

  useEffect(() => {
    return () => clearHoverTimer();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!openTeamInfo) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenTeamInfo(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenTeamInfo(null);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [openTeamInfo]);

  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  const timeGroups = [
    { digits: formatDigitPair(hours), label: t(locale, "match.normal.hours") },
    { digits: formatDigitPair(minutes), label: t(locale, "match.normal.minutes") },
    { digits: formatDigitPair(seconds), label: t(locale, "match.normal.seconds") },
  ];

  const dateLabel = formatDateLabel(startTime);

  const renderTeamInfoPopover = (side: "home" | "away") => {
    if (openTeamInfo !== side) return null;
    const rows =
      teamInfoTab === "recent" ? RECENT_GAMES_BY_SIDE[side] : PREVIOUS_MEETINGS;

    return (
      <ToolbarDropdown
        placement="below"
        align="center"
        showArrow
        maxHeightRem={14}
        dataUi="team-info-dropdown"
        className="w-[25rem] max-w-[calc(100vw-2rem)] p-2 text-left"
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-center text-sm font-medium uppercase text-nav-mid">
            {t(locale, "match.normal.teamInfo")}
          </span>
          <div className="grid grid-cols-2 overflow-hidden rounded-md border border-border-list">
            {(
              [
                { id: "recent" as const, label: t(locale, "match.normal.recentGames") },
                { id: "h2h" as const, label: t(locale, "match.normal.previousMeetings") },
              ] as const
            ).map((tab) => {
              const active = teamInfoTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTeamInfoTab(tab.id)}
                  className={cn(
                    "h-7 cursor-pointer border-0 px-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-nav-mid text-text-on-nav"
                      : "bg-sidebar-row-active text-nav-mid hover:bg-champ-head",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <ul className="m-0 flex list-none flex-col overflow-hidden rounded-md p-0">
            {rows.map((row, idx) => (
              <li
                key={`${row.date}-${row.home}-${row.away}`}
                className={cn(
                  "grid grid-cols-[auto_1fr_auto_1fr] items-center gap-1.5 px-2 py-1 text-sm tabular-nums text-text-primary",
                  idx % 2 === 0 ? "bg-white" : "bg-sidebar-menu-section-band",
                )}
              >
                <span className="flex items-center gap-1.5 text-text-muted">
                  <SidebarSportIcon
                    token={homeToken}
                    className="size-3.5 shrink-0 text-nav-mid"
                  />
                  <span>{row.date}</span>
                </span>
                <span className="flex min-w-0 items-center justify-end gap-1.5">
                  <span className="truncate text-right">{row.home}</span>
                  <SidebarSportIcon
                    token={homeToken}
                    className="size-4 shrink-0 text-nav-mid"
                  />
                </span>
                <span className="px-1 font-medium">{row.score}</span>
                <span className="flex min-w-0 items-center justify-start gap-1.5">
                  <SidebarSportIcon
                    token={awayToken}
                    className="size-4 shrink-0 text-nav-mid"
                  />
                  <span className="truncate text-left">{row.away}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </ToolbarDropdown>
    );
  };

  return (
    <div
      ref={containerRef}
      data-ui="prematch-scoreboard-body"
      className={cn(
        "relative my-auto flex flex-col items-center gap-1 text-center text-text-on-nav",
        openTeamInfo ? "z-50" : "z-[3]",
      )}
    >
      <div className="flex items-start gap-1">
        {timeGroups.map((group, idx) => (
          <div key={group.label} className="flex items-start gap-1">
            {idx > 0 ? (
              <span className="pt-0.5 text-base font-bold text-text-on-nav">:</span>
            ) : null}
            <div className="flex flex-col items-center gap-0.5">
              <div className="flex items-center gap-0.5">
                {group.digits.map((digit, dIdx) => (
                  <span
                    key={dIdx}
                    className="inline-flex min-w-5 items-center justify-center rounded bg-white/15 px-1 py-0.5 text-base font-bold leading-none tabular-nums text-text-on-nav"
                  >
                    <SbRollingDigit digit={digit} />
                  </span>
                ))}
              </div>
              <span className="max-w-11 truncate text-2xs text-text-on-nav/80">
                {group.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1.5 text-sm tabular-nums text-text-on-nav/90">
        <span>00:30</span>
        <SbTooltip content={t(locale, "match.normal.awaitingStream")} side="top">
          <span className="inline-flex cursor-default items-center">
            <IconDeviceTv className="size-3.5 shrink-0" stroke={1.75} aria-hidden />
          </span>
        </SbTooltip>
      </div>

      <div className="grid w-full max-w-xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-2">
        <div
          className="relative flex flex-col items-end"
          onMouseEnter={() => openTeamPopover("home")}
          onMouseLeave={scheduleCloseTeamPopover}
        >
          <button
            type="button"
            aria-expanded={openTeamInfo === "home"}
            onClick={() =>
              setOpenTeamInfo((prev) => (prev === "home" ? null : "home"))
            }
            className="flex cursor-pointer flex-col items-end gap-1 border-0 bg-transparent p-0 text-text-on-nav hover:opacity-90"
          >
            <div className="flex items-center justify-end gap-2">
              <SbTooltip content={homeName} side="top">
                <span className="truncate text-md font-normal text-text-on-nav">
                  {homeName}
                </span>
              </SbTooltip>
              {homeFlagSrc ? (
                <TeamFlagIcon src={homeFlagSrc} label={homeName} />
              ) : (
                <SidebarSportIcon
                  token={homeToken}
                  className="size-6 shrink-0 text-text-on-nav"
                />
              )}
            </div>
            <FormDots locale={locale} form={HOME_FORM} />
          </button>
          {renderTeamInfoPopover("home")}
        </div>

        <span className="text-2xl font-bold leading-none tabular-nums text-text-on-nav">
          {dateLabel}
        </span>

        <div
          className="relative flex flex-col items-start"
          onMouseEnter={() => openTeamPopover("away")}
          onMouseLeave={scheduleCloseTeamPopover}
        >
          <button
            type="button"
            aria-expanded={openTeamInfo === "away"}
            onClick={() =>
              setOpenTeamInfo((prev) => (prev === "away" ? null : "away"))
            }
            className="flex cursor-pointer flex-col items-start gap-1 border-0 bg-transparent p-0 text-text-on-nav hover:opacity-90"
          >
            <div className="flex items-center justify-start gap-2">
              {awayFlagSrc ? (
                <TeamFlagIcon src={awayFlagSrc} label={awayName} />
              ) : (
                <SidebarSportIcon
                  token={awayToken}
                  className="size-6 shrink-0 text-text-on-nav"
                />
              )}
              <SbTooltip content={awayName} side="top">
                <span className="truncate text-md font-normal text-text-on-nav">
                  {awayName}
                </span>
              </SbTooltip>
            </div>
            <FormDots locale={locale} form={AWAY_FORM} />
          </button>
          {renderTeamInfoPopover("away")}
        </div>
      </div>

      <div className="flex flex-col items-center gap-0.5">
        <span className="text-sm text-text-on-nav/90">
          {t(locale, "match.normal.probabilityOfWinning")}
        </span>
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-text-on-nav">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-5 rounded-full bg-accent-cta" aria-hidden="true" />
            <span>{homeName} (12%)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-5 rounded-full bg-slate-400" aria-hidden="true" />
            <span>{t(locale, "match.normal.draw")} (20%)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-5 rounded-full bg-sky-500" aria-hidden="true" />
            <span>{awayName} (68%)</span>
          </span>
        </div>
      </div>
    </div>
  );
}
