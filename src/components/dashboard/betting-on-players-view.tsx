"use client";

import {
  IconChevronDown,
  IconChevronUp,
  IconExclamationCircleFilled,
  IconShirtFilled,
} from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import {
  MarketGroupCard,
  type MarketGroupCardData,
} from "@/components/dashboard/market-group-card";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportEvent } from "@/types/sportbook";

type PlayerNode = {
  id: string;
  shortName: string;
  fullName: string;
  number: string;
  position: string;
};

const HOME_FORMATION: PlayerNode[][] = [
  [{ id: "hp-1", shortName: "Henderson D.", fullName: "Dean Henderson", number: "01", position: "Goalkeeper" }],
  [
    { id: "hp-8", shortName: "Lerma J.", fullName: "Jefferson Lerma", number: "08", position: "Defender" },
    { id: "hp-5", shortName: "Disasi A.", fullName: "Axel Disasi", number: "05", position: "Defender" },
    { id: "hp-26", shortName: "Richards Chr.", fullName: "Chris Richards", number: "26", position: "Defender" },
  ],
  [
    { id: "hp-11", shortName: "McNeil", fullName: "Dwight McNeil", number: "11", position: "Midfielder" },
    { id: "hp-18", shortName: "Kamada", fullName: "Daichi Kamada", number: "18", position: "Midfielder" },
    { id: "hp-20", shortName: "Wharton", fullName: "Adam Wharton", number: "20", position: "Midfielder" },
    { id: "hp-30", shortName: "Mingueza", fullName: "Oscar Mingueza", number: "30", position: "Defender" },
  ],
  [
    { id: "hp-10", shortName: "Jesus Pino Santos Ye.", fullName: "Yeremy Pino", number: "10", position: "Forward" },
    { id: "hp-24", shortName: "Osorio", fullName: "Dario Osorio", number: "24", position: "Forward" },
  ],
  [{ id: "hp-9", shortName: "Nketiah", fullName: "Eddie Nketiah", number: "09", position: "Forward" }],
];

const AWAY_FORMATION: PlayerNode[][] = [
  [{ id: "ap-1", shortName: "Raya D.", fullName: "David Raya", number: "01", position: "Goalkeeper" }],
  [
    { id: "ap-4", shortName: "White", fullName: "Ben White", number: "04", position: "Defender" },
    { id: "ap-2", shortName: "Saliba W.", fullName: "William Saliba", number: "02", position: "Defender" },
    { id: "ap-6", shortName: "Magalhaes G.", fullName: "Gabriel Magalhaes", number: "06", position: "Defender" },
    { id: "ap-5", shortName: "Inkape", fullName: "Piero Hincapie", number: "05", position: "Defender" },
  ],
  [
    { id: "ap-41", shortName: "Rice", fullName: "Declan Rice", number: "41", position: "Midfielder" },
    { id: "ap-39", shortName: "Guimaraes B.", fullName: "Bruno Guimaraes", number: "39", position: "Midfielder" },
  ],
  [
    { id: "ap-20", shortName: "Madueke", fullName: "Noni Madueke", number: "20", position: "Midfielder" },
    { id: "ap-8", shortName: "Odegaard", fullName: "Martin Odegaard", number: "08", position: "Midfielder" },
    { id: "ap-17", shortName: "Tzolis", fullName: "Christos Tzolis", number: "17", position: "Midfielder" },
  ],
  [{ id: "ap-29", shortName: "Havertz", fullName: "Kai Havertz", number: "29", position: "Forward" }],
];

function buildPlayerMarkets(player: PlayerNode): MarketGroupCardData[] {
  return [
    {
      id: `pl-${player.id}-anytime`,
      title: "Who Will Score Goal",
      columns: 2,
      outcomes: [
        { id: "yes", label: `${player.fullName} To Score A Goal At Any Time - Yes`, odds: 2.02 },
        { id: "no", label: `${player.fullName} To Score A Goal At Any Time - No`, odds: 1.586 },
      ],
    },
    {
      id: `pl-${player.id}-subs`,
      title: "Player To Score A Goal Including Substitutions",
      columns: 1,
      outcomes: [
        { id: "yes", label: `${player.fullName} To Score A Goal Including Substitutions - Yes`, odds: 2.116 },
      ],
    },
    {
      id: `pl-${player.id}-first`,
      title: "Who Will Score The First Goal In The Match?",
      columns: 1,
      outcomes: [
        { id: "yes", label: `To Score First Goal ${player.fullName}`, odds: 4.7 },
      ],
    },
    {
      id: `pl-${player.id}-last`,
      title: "Player To Score Last Goal",
      columns: 1,
      outcomes: [
        { id: "yes", label: `To Score Last Goal ${player.fullName}`, odds: 4.8 },
      ],
    },
    {
      id: `pl-${player.id}-total-goals`,
      title: "Total Goals Scored By A Player",
      columns: 2,
      outcomes: [
        { id: "o15", label: `${player.fullName} Will Score Over (1.5)`, odds: 7 },
        { id: "u15", label: `${player.fullName} Will Score Under (1.5)`, odds: 1.07 },
      ],
    },
    {
      id: `pl-${player.id}-scorecast`,
      title: "Scorecast",
      columns: 1,
      outcomes: [
        { id: "1-0", label: `${player.fullName} To Score First Goal and Match Score 1-0`, odds: 100 },
        { id: "1-1", label: `${player.fullName} To Score First Goal and Match Score 1-1`, odds: 100 },
      ],
    },
  ];
}

const STATS_PERIOD_OPTIONS = [
  "Players' stats",
  "Players' stats. 1st half",
  "Players' stats. 2nd half",
] as const;

type BettingOnPlayersViewProps = {
  locale: Locale;
  event: SportEvent;
  searchQuery: string;
};

/** Pre-match `Betting on players` pitch formation + per-player market list. */
export function BettingOnPlayersView({
  locale,
  event,
  searchQuery,
}: BettingOnPlayersViewProps) {
  const { addSelection, selections } = useBetSlip();
  const [teamSide, setTeamSide] = useState<"home" | "away">("home");
  const [selectedPlayerId, setSelectedPlayerId] = useState("hp-30");
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});
  const [statsPeriodOpen, setStatsPeriodOpen] = useState(false);
  const [statsPeriod, setStatsPeriod] = useState<string>(STATS_PERIOD_OPTIONS[0]);
  const statsPeriodRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!statsPeriodOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (statsPeriodRef.current && !statsPeriodRef.current.contains(e.target as Node)) {
        setStatsPeriodOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStatsPeriodOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [statsPeriodOpen]);

  const homeName = t(locale, event.home.nameKey);
  const awayName = t(locale, event.away.nameKey);
  const formation = teamSide === "home" ? HOME_FORMATION : AWAY_FORMATION;
  const allPlayers = formation.flat();
  const activePlayer =
    allPlayers.find((p) => p.id === selectedPlayerId) ?? allPlayers[0]!;

  const q = searchQuery.trim().toLowerCase();
  const markets = buildPlayerMarkets(activePlayer)
    .filter((g) =>
      !q
        ? true
        : g.title.toLowerCase().includes(q) ||
          g.outcomes.some((o) => o.label.toLowerCase().includes(q)),
    )
    .sort((a, b) => {
      const ap = pinnedIds.includes(a.id);
      const bp = pinnedIds.includes(b.id);
      return ap === bp ? 0 : ap ? -1 : 1;
    });

  const selectedIds = new Set(selections.map((s) => s.id));

  return (
    <div data-ui="betting-on-players-view" className="flex flex-col gap-2 p-2">
      <div className="flex items-center gap-2 rounded-md border border-border-list bg-surface-main px-3 py-2 text-md text-nav-mid">
        <IconExclamationCircleFilled className="size-4 shrink-0 text-nav-mid" aria-hidden />
        <span>{t(locale, "match.normal.playersHelpBanner")}</span>
      </div>

      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        <div className="flex flex-col gap-2.5 rounded-md border border-border-list bg-surface-main p-2.5">
          <div className="grid grid-cols-2 border-b border-border-list">
            {(
              [
                { id: "home" as const, label: homeName, defaultPlayer: "hp-30" },
                { id: "away" as const, label: awayName, defaultPlayer: "ap-29" },
              ] as const
            ).map((tab) => {
              const active = teamSide === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setTeamSide(tab.id);
                    setSelectedPlayerId(tab.defaultPlayer);
                  }}
                  className="flex cursor-pointer justify-center border-0 bg-transparent p-0 text-md font-medium"
                >
                  <span
                    className={cn(
                      "border-b-2 pb-2 transition-colors",
                      active
                        ? "border-accent-cta text-nav-mid"
                        : "border-transparent text-text-muted hover:text-nav-mid",
                    )}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div ref={statsPeriodRef} className="relative">
            <button
              type="button"
              aria-expanded={statsPeriodOpen}
              onClick={() => setStatsPeriodOpen((prev) => !prev)}
              className={cn(
                "flex h-control w-full cursor-pointer items-center justify-between rounded-md border bg-white px-3 text-md text-nav-mid transition-colors",
                statsPeriodOpen ? "border-nav-mid" : "border-border-list",
              )}
            >
              <span>{statsPeriod}</span>
              {statsPeriodOpen ? (
                <IconChevronUp className="size-3.5 text-nav-mid" stroke={2} aria-hidden />
              ) : (
                <IconChevronDown className="size-3.5 text-nav-mid" stroke={2} aria-hidden />
              )}
            </button>
            {statsPeriodOpen ? (
              <ToolbarDropdown
                placement="below"
                maxHeightRem={10}
                align="left"
                showArrow={false}
                dataUi="players-stats-period-dropdown"
                className="w-full overflow-hidden p-0"
              >
                <div className="flex flex-col">
                  {STATS_PERIOD_OPTIONS.map((opt) => {
                    const active = statsPeriod === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setStatsPeriod(opt);
                          setStatsPeriodOpen(false);
                        }}
                        className={cn(
                          "h-control w-full cursor-pointer border-0 border-b border-border-list px-3 text-left text-md transition-colors last:border-b-0",
                          active
                            ? "bg-sidebar-row-active text-nav-mid"
                            : "bg-white text-nav-mid hover:bg-champ-head",
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </ToolbarDropdown>
            ) : null}
          </div>

          <div className="relative flex flex-col overflow-hidden rounded-md border-2 border-nav-toggle-text-hover bg-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-[1] size-4 rounded-br-full border-r-2 border-b-2 border-nav-toggle-text-hover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 z-[1] size-4 rounded-bl-full border-b-2 border-l-2 border-nav-toggle-text-hover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 z-[1] h-14 w-36 -translate-x-1/2 border-2 border-t-0 border-nav-toggle-text-hover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-14 left-1/2 z-[1] h-4 w-14 -translate-x-1/2 rounded-b-full border-2 border-t-0 border-nav-toggle-text-hover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 left-1/2 z-[1] size-20 -translate-x-1/2 rounded-full border-2 border-nav-toggle-text-hover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-1/2 z-[1] size-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-nav-toggle-text-hover"
            />

            {formation.map((row, rIdx) => (
              <div
                key={rIdx}
                className={cn(
                  "relative flex items-start justify-around gap-1 px-2 py-2.5",
                  rIdx % 2 === 0 ? "bg-sidebar-menu-section-band" : "bg-white",
                )}
              >
                {row.map((player) => {
                  const selected = player.id === activePlayer.id;
                  return (
                    <button
                      key={player.id}
                      type="button"
                      onClick={() => setSelectedPlayerId(player.id)}
                      className="group relative z-[2] flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-0.5 border-0 bg-transparent p-0.5 focus:outline-none"
                    >
                      <span
                        className={cn(
                          "max-w-full truncate text-xs font-medium transition-colors",
                          selected
                            ? teamSide === "away"
                              ? "text-text-primary"
                              : "text-accent-cta"
                            : "text-nav-mid",
                        )}
                      >
                        {player.shortName}
                      </span>
                      <span className="relative inline-flex items-center justify-center">
                        <IconShirtFilled
                          className={cn(
                            "size-8 transition-colors",
                            selected
                              ? teamSide === "away"
                                ? "text-text-primary"
                                : "text-accent-cta"
                              : "text-slate-400 group-hover:text-nav-mid",
                          )}
                          aria-hidden
                        />
                        <span className="absolute text-2xs font-bold tabular-nums text-text-on-nav">
                          {player.number}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 rounded-md border border-border-list bg-surface-main p-2.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-champ-head">
              <SidebarSportIcon token="sports:1" className="size-4 text-nav-mid" />
            </span>
            <p className="m-0 text-md text-text-primary">
              <strong className="font-bold">{activePlayer.fullName}</strong>
              <span className="text-text-muted"> / {activePlayer.position}</span>
            </p>
          </div>

          <span className="text-md font-bold text-text-primary">
            {statsPeriod}
          </span>

          <SbScrollArea
            type="auto"
            className="max-h-[26rem]"
            scrollbarClassName="bg-champ-head"
            thumbClassName="bg-scrollbar-thumb-hover hover:bg-nav-mid"
          >
            <div className="flex flex-col gap-2">
              {markets.map((group) => (
                <MarketGroupCard
                  key={group.id}
                  locale={locale}
                  group={group}
                  eventId={event.id}
                  isPinned={pinnedIds.includes(group.id)}
                  isCollapsed={Boolean(collapsedMap[group.id])}
                  selectedIds={selectedIds}
                  onTogglePin={(id) =>
                    setPinnedIds((prev) =>
                      prev.includes(id) ? prev.filter((p) => p !== id) : [id, ...prev],
                    )
                  }
                  onToggleCollapse={(id) =>
                    setCollapsedMap((prev) => ({ ...prev, [id]: !prev[id] }))
                  }
                  onSelectOutcome={(groupId, outcome) => {
                    addSelection({
                      id: `${event.id}-${groupId}-${outcome.id}`,
                      eventId: event.id,
                      homeNameKey: event.home.nameKey,
                      awayNameKey: event.away.nameKey,
                      outcomeLabelKey: "outcome.normal.w1",
                      odds: outcome.odds,
                      isLive: event.isLive,
                    });
                  }}
                />
              ))}
            </div>
          </SbScrollArea>
        </div>
      </div>
    </div>
  );
}
