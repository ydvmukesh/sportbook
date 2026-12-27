"use client";

import { useState, type RefObject } from "react";
import { IconChevronDown, IconChevronUp, IconInfoSmall } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";

const QUICK_FALLEN_WICKETS = [
  { player: "Sam Harper", score: "1 - 78" },
  { player: "Finn Allen", score: "2 - 96" },
  { player: "Hilton Cartwright", score: "3 - 155" },
  { player: "Glenn Maxwell", score: "4 - 160" },
  { player: "Jamie Overton", score: "5 - 168" },
  { player: "Thomas Fraser Rogers", score: "6 - 169" },
  { player: "Blake Macdonald", score: "7 - 170" },
] as const;

const QUICK_AWAY_BATSMEN = [
  { name: "Finn Allen", info: "Not out", r: "43", b: "30", fours: "6", sixes: "1", sr: "143.33" },
  { name: "Sam Harper", info: "Caught Jhye Richardson bowler Lance Morris", r: "34", b: "25", fours: "3", sixes: "2", sr: "136.00" },
  { name: "Thomas Fraser Rogers", info: "Not out", r: "1", b: "1", fours: "0", sixes: "0", sr: "100.00" },
  { name: "Blake Macdonald", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
  { name: "Hilton Cartwright", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
  { name: "Glenn Maxwell", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
  { name: "Matthew Spoors", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
  { name: "Jamie Overton", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
  { name: "Craig Overton", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
  { name: "Liam Hatcher", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
  { name: "Peter Siddle", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
  { name: "Extra runs", info: "0 bye; 0 leg bye; 2 wide ball; 0 no ball", r: "2", b: "", fours: "", sixes: "", sr: "" },
  { name: "Total", info: "1 wickets; 9.2 overs", r: "80", b: "", fours: "", sixes: "", sr: "" },
] as const;

const QUICK_AWAY_OVERS = [
  { summary: "9 runs 78/1", over: "9" },
  { summary: "17 runs 69/0", over: "8" },
  { summary: "9 runs 52/0", over: "7" },
  { summary: "2 runs 43/0", over: "6" },
  { summary: "15 runs 41/0", over: "5" },
  { summary: "7 runs 26/0", over: "4" },
  { summary: "8 runs 19/0", over: "3" },
  { summary: "7 runs 11/0", over: "2" },
  { summary: "4 runs 4/0", over: "1" },
] as const;

const CRICKET_STATS_BY_TEAM = {
  away: {
    fallenWickets: [
      { player: "Sam Harper", score: "1 - 45" },
      { player: "Finn Allen", score: "2 - 68" },
    ],
    batsmen: [
      { name: "Finn Allen", info: "Not out", r: "41", b: "27", fours: "6", sixes: "1", sr: "151.85" },
      { name: "Sam Harper", info: "Not out", r: "27", b: "22", fours: "3", sixes: "1", sr: "122.73" },
      { name: "Thomas Fraser Rogers", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Blake Macdonald", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Hilton Cartwright", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Glenn Maxwell", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Matthew Spoors", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Jamie Overton", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Craig Overton", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Liam Hatcher", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Peter Siddle", info: "", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Extra runs", info: "0 bye; 0 leg bye; 1 wide ball; 0 no ball", r: "1", b: "", fours: "", sixes: "", sr: "" },
      { name: "Total", info: "0 wickets; 8.1 overs", r: "69", b: "", fours: "", sixes: "", sr: "" },
    ],
    overs: [
      { summary: "17 runs 69/0", over: "8" },
      { summary: "9 runs 52/0", over: "7" },
      { summary: "2 runs 43/0", over: "6" },
      { summary: "15 runs 41/0", over: "5" },
      { summary: "7 runs 26/0", over: "4" },
      { summary: "8 runs 19/0", over: "3" },
      { summary: "7 runs 11/0", over: "2" },
      { summary: "4 runs 4/0", over: "1" },
    ],
  },
  home: {
    fallenWickets: [] as readonly { player: string; score: string }[],
    batsmen: [
      { name: "Josh Inglis", info: "Yet to bat", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Mitchell Marsh", info: "Yet to bat", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Aaron Hardie", info: "Yet to bat", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Cooper Connolly", info: "Yet to bat", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Ashton Turner", info: "Yet to bat", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Nick Hobson", info: "Yet to bat", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Ashton Agar", info: "Yet to bat", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Jhye Richardson", info: "Yet to bat", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Jason Behrendorff", info: "Yet to bat", r: "0", b: "0", fours: "0", sixes: "0", sr: "0.00" },
      { name: "Extra runs", info: "0 bye; 0 leg bye; 0 wide ball; 0 no ball", r: "0", b: "", fours: "", sixes: "", sr: "" },
      { name: "Total", info: "0 wickets; 0.0 overs", r: "0", b: "", fours: "", sixes: "", sr: "" },
    ],
    overs: [{ summary: "Innings yet to start", over: "—" }],
  },
} as const;

const STATS_TBODY_CORNERS =
  "[&_tr:first-child_td:first-child]:rounded-tl-md [&_tr:first-child_td:last-child]:rounded-tr-md [&_tr:last-child_td:first-child]:rounded-bl-md [&_tr:last-child_td:last-child]:rounded-br-md";

type CricketLiveStatsPanelProps = {
  homeName: string;
  awayName?: string;
  selectedPeriod: "regular" | "quick" | "stats";
  teamDropdownOpen: boolean;
  onToggleTeamDropdown: () => void;
  onCloseTeamDropdown: () => void;
  teamDropdownRef: RefObject<HTMLDivElement | null>;
};

export function CricketLiveStatsPanel({
  homeName,
  awayName,
  selectedPeriod,
  teamDropdownOpen,
  onToggleTeamDropdown,
  onCloseTeamDropdown,
  teamDropdownRef,
}: CricketLiveStatsPanelProps) {
  const [statsTeam, setStatsTeam] = useState<"home" | "away">("away");

  const activeBatsmen =
    selectedPeriod === "quick" && statsTeam === "away"
      ? QUICK_AWAY_BATSMEN
      : CRICKET_STATS_BY_TEAM[statsTeam].batsmen;
  const activeOvers =
    selectedPeriod === "quick" && statsTeam === "away"
      ? QUICK_AWAY_OVERS
      : CRICKET_STATS_BY_TEAM[statsTeam].overs;

  const activeFallenWickets =
    selectedPeriod === "quick"
      ? QUICK_FALLEN_WICKETS
      : CRICKET_STATS_BY_TEAM[statsTeam].fallenWickets;

  return (
    <div className="relative z-[2] flex h-full min-h-0 flex-col border-b border-white/15 pb-2 pl-2 lg:border-r lg:border-b-0 lg:border-white/15 lg:pb-0">
      <div
        ref={teamDropdownRef}
        className="relative flex h-7 shrink-0 items-center justify-center border-b border-white/15 px-3"
      >
        <button
          type="button"
          aria-expanded={teamDropdownOpen}
          onClick={onToggleTeamDropdown}
          className="inline-flex max-w-full min-w-0 cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-sm font-normal text-text-on-nav hover:text-text-on-nav/80"
        >
          <span className="truncate">
            {statsTeam === "away" && awayName ? awayName : homeName}
          </span>
          {teamDropdownOpen ? (
            <IconChevronUp className="size-3" stroke={2} aria-hidden />
          ) : (
            <IconChevronDown className="size-3" stroke={2} aria-hidden />
          )}
        </button>
        {teamDropdownOpen ? (
          <ToolbarDropdown
            placement="below"
            align="center"
            showArrow
            maxHeightRem={8}
            dataUi="cricket-stats-team-dropdown"
            className="w-44 overflow-hidden p-0"
          >
            <div className="flex flex-col">
              {[
                { id: "home" as const, label: homeName },
                ...(awayName ? [{ id: "away" as const, label: awayName }] : []),
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setStatsTeam(opt.id);
                    onCloseTeamDropdown();
                  }}
                  className={cn(
                    "h-control w-full cursor-pointer border-0 border-b border-border-list px-3 text-left text-md transition-colors last:border-b-0",
                    statsTeam === opt.id
                      ? "bg-sidebar-row-active text-nav-mid"
                      : "bg-white text-nav-mid hover:bg-champ-head",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </ToolbarDropdown>
        ) : null}
      </div>
      <SbScrollArea
        type="auto"
        className="min-h-0 flex-1 [mask-image:linear-gradient(to_bottom,black_82%,transparent_100%)]"
        viewportClassName="pb-2"
        scrollbarClassName="bg-transparent"
        thumbClassName="bg-white/30 hover:bg-white/50"
      >
        {activeFallenWickets.length > 0 ? (
          <table className="w-full border-separate border-spacing-px text-sm tabular-nums text-text-on-nav">
            <caption className="py-1 text-center text-text-on-nav/75">
              Fallen wickets
            </caption>
            <tbody className={STATS_TBODY_CORNERS}>
              {activeFallenWickets.map((fw, idx) => (
                <tr key={`${fw.score}-${idx}`}>
                  <td className="h-6 max-w-0 truncate bg-white/10 py-1 pl-2.5 pr-2 text-left">
                    {fw.player}
                  </td>
                  <td className="h-6 w-16 bg-white/10 px-2 py-1 text-center">
                    {fw.score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        <table className="w-full border-separate border-spacing-px text-sm tabular-nums text-text-on-nav">
          <thead>
            <tr className="text-text-on-nav/75">
              <th className="py-1 pl-2.5 pr-2 text-left font-normal">Batsman</th>
              <th className="px-1.5 py-1 text-center font-normal">R</th>
              <th className="px-1.5 py-1 text-center font-normal">B</th>
              <th className="px-1.5 py-1 text-center font-normal">4s</th>
              <th className="px-1.5 py-1 text-center font-normal">6s</th>
              <th className="px-2 py-1 text-center font-normal">SR</th>
            </tr>
          </thead>
          <tbody className={STATS_TBODY_CORNERS}>
            {activeBatsmen.map((row) => (
              <tr key={row.name}>
                <td className="bg-white/10 py-1 pl-2 pr-2 text-left">
                  <span className="flex w-full items-center gap-1.5">
                    {row.info ? (
                      <SbTooltip content={row.info} side="top">
                        <span className="inline-flex cursor-default text-text-on-nav">
                          <IconInfoSmall className="size-6 shrink-0" stroke={2.5} aria-hidden />
                        </span>
                      </SbTooltip>
                    ) : (
                      <IconInfoSmall
                        className="size-6 shrink-0 text-text-on-nav/60"
                        stroke={2.5}
                        aria-hidden
                      />
                    )}
                    <span className="flex-1 truncate text-center">{row.name}</span>
                  </span>
                </td>
                <td className="bg-white/10 px-1.5 py-1 text-center">{row.r}</td>
                <td className="bg-white/10 px-1.5 py-1 text-center">{row.b}</td>
                <td className="bg-white/10 px-1.5 py-1 text-center">{row.fours}</td>
                <td className="bg-white/10 px-1.5 py-1 text-center">{row.sixes}</td>
                <td className="bg-white/10 px-2 py-1 text-center">{row.sr}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <table className="mt-1 w-full border-separate border-spacing-px text-sm tabular-nums text-text-on-nav">
          <caption className="py-1 pl-2.5 text-left text-text-on-nav/75">
            Overs
          </caption>
          <tbody className={STATS_TBODY_CORNERS}>
            {activeOvers.map((row) => (
              <tr key={row.over}>
                <td className="max-w-0 truncate bg-white/10 py-1 pl-2.5 pr-2 text-left">
                  {row.summary}
                </td>
                <td className="w-12 bg-white/10 px-2 py-1 text-center">
                  {row.over}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SbScrollArea>
    </div>
  );
}
