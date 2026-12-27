"use client";

import {
  IconBuildingStadium,
  IconCalendar,
  IconChartBar,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronUp,
  IconCloudFilled,
  IconDeviceMobile,
  IconDropletFilled,
  IconExternalLink,
  IconFlag,
  IconGauge,
  IconHome,
  IconId,
  IconInfoCircleFilled,
  IconInfoSmall,
  IconMail,
  IconMap,
  IconPhone,
  IconQrcode,
  IconShirt,
  IconSoccerField,
  IconTrophy,
  IconUsers,
  IconWind,
  IconWorld,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { EventMarketsDrawer } from "@/components/dashboard/event-markets-drawer";
import { LiveMatchDetailSkeleton } from "@/components/dashboard/live-match-detail-skeleton";
import { PrematchScoreboardBody } from "@/components/dashboard/prematch-scoreboard-body";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import { SbSearchInput } from "@/components/ui/sb-search-input";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { buildLocalePath } from "@/lib/locale";
import {
  buildLiveChampionshipPath,
  buildLiveSportPath,
} from "@/lib/sports-route";
import {
  getServerSelectedPeriod,
  readSelectedPeriod,
  subscribeSelectedPeriod,
  writeSelectedPeriod,
  type PersistedDrawerPeriod,
} from "@/lib/markets-drawer-storage";
import type {
  Championship,
  Locale,
  SportEvent,
  SportMenuMatchNode,
} from "@/types/sportbook";

const SPORT_ICON_MAP: Record<string, string> = {
  cricket: "sports:66",
  football: "sports:1",
  basketball: "sports:3",
  tennis: "sports:4",
  esports: "sports:40",
  "ice-hockey": "sports:2",
  volleyball: "sports:6",
  "table-tennis": "sports:10",
  "horse-racing": "sports:44",
};

type LiveMatchDetailViewProps = {
  locale: Locale;
  matchId: string;
  match?: SportMenuMatchNode;
  event?: SportEvent;
  championship?: Championship;
  isLoading?: boolean;
};

const STATS_TBODY_CORNERS =
  "[&_tr:first-child>td:first-child]:rounded-tl-md [&_tr:first-child>td:last-child]:rounded-tr-md [&_tr:last-child>td:first-child]:rounded-bl-md [&_tr:last-child>td:last-child]:rounded-br-md";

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

/** Middle-column live event detail view composing the scoreboard hero + shared `EventMarketsDrawer`. */
export function LiveMatchDetailView({
  locale,
  matchId,
  match,
  event,
  championship,
  isLoading = false,
}: LiveMatchDetailViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [zoneActive, setZoneActive] = useState(false);
  const [statsMenuOpen, setStatsMenuOpen] = useState(false);
  const [stadiumOpen, setStadiumOpen] = useState(false);
  const [standingsOpen, setStandingsOpen] = useState(false);
  const selectedPeriod = useSyncExternalStore(
    subscribeSelectedPeriod,
    readSelectedPeriod,
    getServerSelectedPeriod,
  );
  const [statsTeam, setStatsTeam] = useState<"home" | "away">("away");
  const [statsTeamOpen, setStatsTeamOpen] = useState(false);
  const [stadiumSlide, setStadiumSlide] = useState(0);
  const statsMenuRef = useRef<HTMLDivElement>(null);
  const stadiumRef = useRef<HTMLDivElement>(null);
  const standingsRef = useRef<HTMLDivElement>(null);
  const statsTeamRef = useRef<HTMLDivElement>(null);
  const stadiumSlides = [
    "https://v3.cdnpost24.com/genfiles/cms/media_asset/413/365184359_29.webp?v=2876",
    "https://v3.cdnpost24.com/genfiles/cms/media_asset/413/365184359_29.jpg?v=2876",
    "https://v3.cdnpost24.com/genfiles/cms/media_asset/413/365184359_29.webp?v=2876",
  ];

  const handlePeriodChange = (next: PersistedDrawerPeriod) => {
    writeSelectedPeriod(next);
  };

  useEffect(() => {
    if (!statsMenuOpen && !stadiumOpen && !standingsOpen && !statsTeamOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (statsMenuRef.current && !statsMenuRef.current.contains(target)) {
        setStatsMenuOpen(false);
      }
      if (stadiumRef.current && !stadiumRef.current.contains(target)) {
        setStadiumOpen(false);
      }
      if (standingsRef.current && !standingsRef.current.contains(target)) {
        setStandingsOpen(false);
      }
      if (statsTeamRef.current && !statsTeamRef.current.contains(target)) {
        setStatsTeamOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStatsMenuOpen(false);
        setStadiumOpen(false);
        setStandingsOpen(false);
        setStatsTeamOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [statsMenuOpen, stadiumOpen, standingsOpen, statsTeamOpen]);

  const sportId = championship?.sportId ?? "cricket";
  const sportToken = championship
    ? (SPORT_ICON_MAP[championship.sportId] ?? "sports:1")
    : (match?.sportIconToken ?? "sports:1");
  const champTitle = championship
    ? t(locale, championship.nameKey)
    : match
      ? t(locale, match.titleKey)
      : matchId;
  const homeNameKey = event?.home.nameKey ?? match?.homeNameKey ?? "";
  const awayNameKey = event?.away.nameKey ?? match?.awayNameKey ?? "";
  const homeName = homeNameKey ? t(locale, homeNameKey) : matchId;
  const awayName = awayNameKey ? t(locale, awayNameKey) : "";

  const homeScore =
    event?.scoreText?.home ??
    (event?.score != null ? String(event.score.home) : match?.homeScore ?? "—");

  const awayScore =
    selectedPeriod === "quick"
      ? "179/9 (20.0)"
      : (event?.scoreText?.away ??
        (event?.score != null ? String(event.score.away) : match?.awayScore ?? "—"));

  const activeBatsmen =
    selectedPeriod === "quick"
      ? QUICK_AWAY_BATSMEN
      : CRICKET_STATS_BY_TEAM[statsTeam].batsmen;

  const activeOvers =
    selectedPeriod === "quick"
      ? QUICK_AWAY_OVERS
      : CRICKET_STATS_BY_TEAM[statsTeam].overs;

  const liveHref = buildLocalePath(locale, "live");
  const sportHref = buildLiveSportPath(sportId, locale) ?? liveHref;
  const champHref = championship
    ? (buildLiveChampionshipPath(
      sportId,
      { id: championship.id, slug: championship.slug },
      locale,
    ) ?? sportHref)
    : sportHref;

  const resolvedEvent = useMemo<SportEvent>(() => {
    if (event) return event;
    return {
      id: matchId,
      championshipId: championship?.id ?? "live",
      startTime: new Date().toISOString(),
      isLive: true,
      home: { id: "home", nameKey: homeNameKey || matchId },
      away: { id: "away", nameKey: awayNameKey || matchId },
      markets: [],
    };
  }, [event, matchId, championship?.id, homeNameKey, awayNameKey]);

  if (isLoading) {
    return <LiveMatchDetailSkeleton locale={locale} />;
  }

  const isPrematchPreview = true;
  const showStatsPanel =
    !isPrematchPreview &&
    resolvedEvent.isLive &&
    selectedPeriod !== "stats" &&
    (sportId === "cricket" || selectedPeriod === "quick");

  return (
    <section
      data-region="live-match-detail"
      className="flex flex-col gap-2"
    >
      <div className="rounded-lg">
        {/* Top breadcrumb + Event tab bar */}
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-2 rounded-t-lg bg-primary px-3 text-text-on-nav">
          <div className="flex min-w-0 items-center gap-3">
            <nav
              aria-label={t(locale, "matchDashboard.normal.breadcrumbs")}
              className="flex shrink-0 items-center gap-1.5 border-r border-white/15 pr-3"
            >
              <Link href={liveHref} className="inline-flex text-text-on-nav hover:opacity-80">
                <IconHome className="size-4" stroke={1.75} aria-hidden />
              </Link>
              <IconChevronRight className="size-3.5 text-nav-toggle-text" stroke={2} aria-hidden />
              <Link href={sportHref} className="inline-flex text-nav-toggle-text hover:text-text-on-nav">
                <SidebarSportIcon token={sportToken} className="size-4" />
              </Link>
              <IconChevronRight className="size-3.5 text-nav-toggle-text" stroke={2} aria-hidden />
              <Link href={champHref} className="inline-flex text-nav-toggle-text hover:text-text-on-nav">
                <IconTrophy className="size-4" stroke={1.75} aria-hidden />
              </Link>
            </nav>

            <div className="flex items-center gap-4" role="tablist">
              <SbTooltip content={t(locale, "matchDashboard.normal.tabMatchesTooltip")} side="top">
                <Link
                  href={champHref}
                  className="flex h-8 items-center border-b-[0.1875rem] border-transparent text-md font-normal text-text-on-nav/80 no-underline hover:text-text-on-nav"
                >
                  {t(locale, "matchDashboard.normal.tabMatches")}
                </Link>
              </SbTooltip>
              <span
                role="tab"
                aria-selected="true"
                className="flex h-8 items-center border-b-[0.1875rem] border-b-accent-cta text-md font-normal text-text-on-nav"
              >
                {t(locale, "match.normal.eventTab")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 py-1">
            <SbTooltip content={t(locale, "match.normal.fieldZone")} side="top">
              <button
                type="button"
                aria-pressed={zoneActive}
                aria-label={t(locale, "match.normal.fieldZone")}
                onClick={() => setZoneActive((prev) => !prev)}
                className={cn(
                  "inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 transition-colors",
                  zoneActive
                    ? "bg-champ-head text-nav-mid"
                    : "bg-transparent text-text-on-nav/85 hover:bg-champ-head hover:text-nav-mid",
                )}
              >
                <IconSoccerField className="size-4" stroke={1.75} aria-hidden />
              </button>
            </SbTooltip>
            <span aria-hidden="true" className="h-4 w-px bg-white/15" />
            <div ref={statsMenuRef} className="relative">
              <SbTooltip
                content={t(locale, "match.normal.stats")}
                side="top"
                disableTooltip={statsMenuOpen}
              >
                <button
                  type="button"
                  aria-expanded={statsMenuOpen}
                  aria-label={t(locale, "match.normal.stats")}
                  onClick={() => setStatsMenuOpen((prev) => !prev)}
                  className={cn(
                    "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border-0 px-1.5 transition-colors",
                    statsMenuOpen
                      ? "bg-champ-head text-nav-mid"
                      : "bg-transparent text-text-on-nav/85 hover:bg-champ-head hover:text-nav-mid",
                  )}
                >
                  <IconChartBar className="size-4" stroke={1.75} aria-hidden />
                  {statsMenuOpen ? (
                    <IconChevronUp className="size-3.5" stroke={2} aria-hidden />
                  ) : (
                    <IconChevronDown className="size-3.5" stroke={2} aria-hidden />
                  )}
                </button>
              </SbTooltip>
              {statsMenuOpen ? (
                <ToolbarDropdown
                  placement="below"
                  maxHeightRem={16}
                  align="right"
                  showArrow
                  dataUi="event-stats-dropdown"
                >
                  <ul className="m-0 list-none divide-y divide-border-list p-0">
                    {(
                      [
                        "match.normal.stats",
                        "match.normal.coefGraph",
                        "match.normal.tourTable",
                      ] as const
                    ).map((key) => (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => setStatsMenuOpen(false)}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 border-0 bg-transparent px-3 py-2 text-left text-md text-nav-mid transition-colors hover:bg-champ-head"
                        >
                          <span className="truncate">{t(locale, key)}</span>
                          <span className="flex shrink-0 items-center border-l border-border-list pl-2">
                            <IconExternalLink className="size-4" stroke={1.75} aria-hidden />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </ToolbarDropdown>
              ) : null}
            </div>
            <SbSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t(locale, "matchDashboard.normal.searchPlaceholder")}
              ariaLabel={t(locale, "matchDashboard.normal.searchPlaceholder")}
            />
          </div>
        </div>

        {/* Match scoreboard hero banner */}
        <div
          className={cn(
            "relative h-[14.5rem] rounded-b-lg text-text-on-nav",
            showStatsPanel
              ? "grid grid-cols-1 lg:grid-cols-2"
              : "flex flex-col justify-between px-3 py-2",
          )}
          style={{ background: "var(--gradient-scoreboard-backdrop)" }}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-lg">
            <Image
              src="https://v3.cdnpost24.com/genfiles/cms/media_asset/413/365184359_29.webp?v=2876"
              alt=""
              fill
              sizes="(min-width: 1024px) 1254px, 100vw"
              className="object-cover"
              style={{
                maskImage: "var(--mask-scoreboard-bg)",
                WebkitMaskImage: "var(--mask-scoreboard-bg)",
              }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 z-[1]"
              style={{ background: "var(--gradient-scoreboard-overlay)" }}
            />
          </div>
          {showStatsPanel ? (
            <div className="relative z-[3] hidden h-full min-h-0 min-w-0 flex-col border-r border-white/10 px-2 pb-2 lg:flex">
              <div
                ref={statsTeamRef}
                className="relative flex h-7 shrink-0 items-center justify-center border-b border-white/15 px-3"
              >
                <button
                  type="button"
                  aria-expanded={statsTeamOpen}
                  onClick={() => {
                    setStadiumOpen(false);
                    setStandingsOpen(false);
                    setStatsTeamOpen((prev) => !prev);
                  }}
                  className="inline-flex max-w-full min-w-0 cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-sm font-normal text-text-on-nav hover:text-text-on-nav/80"
                >
                  <span className="truncate">
                    {statsTeam === "away" && awayName ? awayName : homeName}
                  </span>
                  {statsTeamOpen ? (
                    <IconChevronUp className="size-3" stroke={2} aria-hidden />
                  ) : (
                    <IconChevronDown className="size-3" stroke={2} aria-hidden />
                  )}
                </button>
                {statsTeamOpen ? (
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
                            setStatsTeamOpen(false);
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
                {selectedPeriod === "quick" ? (
                  <table className="w-full border-separate border-spacing-px text-sm tabular-nums text-text-on-nav">
                    <caption className="py-1 text-center text-text-on-nav/75">
                      Fallen wickets
                    </caption>
                    <tbody className={STATS_TBODY_CORNERS}>
                      {QUICK_FALLEN_WICKETS.map((fw) => (
                        <tr key={fw.player}>
                          <td className="max-w-0 truncate bg-white/10 py-1 pl-2.5 pr-2 text-left">
                            {fw.player}
                          </td>
                          <td className="w-16 bg-white/10 px-2 py-1 text-center">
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
          ) : null}
          <div
            className={cn(
              "relative z-[2] flex h-full min-h-0 min-w-0 flex-col justify-between",
              showStatsPanel && "px-2 py-2",
            )}
          >
            <div className="relative z-[3] flex items-center justify-between gap-2">
              <SbTooltip content={champTitle}>
                <div className="flex min-w-0 items-center gap-1.5 text-sm font-normal text-text-on-nav">
                  <IconInfoCircleFilled className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{champTitle}</span>
                </div>
              </SbTooltip>
              <div ref={stadiumRef} className="relative flex shrink-0 items-center gap-2.5">
                {!showStatsPanel ? (
                  <SbTooltip content={t(locale, "match.normal.venueWeatherTooltip")} side="top">
                    <div className="hidden cursor-default items-center gap-2.5 text-sm font-normal text-text-on-nav/90 sm:flex">
                      <span className="inline-flex items-center gap-1">
                        <IconCloudFilled className="size-3.5 shrink-0" aria-hidden />
                        <span>+24°C</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <IconWind className="size-3.5 shrink-0" stroke={1.75} aria-hidden />
                        <span>6.1</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <IconGauge className="size-3.5 shrink-0" stroke={1.75} aria-hidden />
                        <span>759</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <IconDropletFilled className="size-3.5 shrink-0" aria-hidden />
                        <span>67</span>
                      </span>
                    </div>
                  </SbTooltip>
                ) : null}
                <button
                  type="button"
                  aria-expanded={stadiumOpen}
                  onClick={() => setStadiumOpen((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-sm font-normal text-text-on-nav/90 hover:text-text-on-nav"
                >
                  <IconBuildingStadium className="size-4 shrink-0" stroke={1.75} aria-hidden />
                  {!showStatsPanel ? (
                    <span className="hidden max-w-44 truncate md:inline">
                      {champTitle}
                    </span>
                  ) : null}
                  {stadiumOpen ? (
                    <IconChevronUp className="size-3 shrink-0" stroke={2} aria-hidden />
                  ) : (
                    <IconChevronDown className="size-3 shrink-0" stroke={2} aria-hidden />
                  )}
                </button>
                {stadiumOpen ? (
                  <div
                    data-ui="event-stadium-dropdown"
                    className="absolute top-full right-0 z-40 mt-2 w-[23rem] max-w-[calc(100vw-2rem)] rounded-lg border border-border-list bg-champ-head p-2 pr-0.5 text-text-primary shadow-lg"
                  >
                    <SbScrollArea
                      type="auto"
                      className="max-h-[28rem]"
                      viewportClassName="pr-2.5"
                      scrollbarClassName="bg-champ-head"
                      thumbClassName="bg-scrollbar-thumb-hover hover:bg-nav-mid"
                    >
                      <div className="group/stadium relative h-32 w-full overflow-hidden rounded-md">
                        <Image
                          src={stadiumSlides[stadiumSlide] ?? stadiumSlides[0]}
                          alt={champTitle}
                          fill
                          sizes="360px"
                          className="object-cover"
                        />
                        <SbTooltip content={t(locale, "common.normal.previous")}>
                          <button
                            type="button"
                            aria-label={t(locale, "common.normal.previous")}
                            onClick={() =>
                              setStadiumSlide(
                                (prev) =>
                                  (prev - 1 + stadiumSlides.length) %
                                  stadiumSlides.length,
                              )
                            }
                            className="absolute top-1/2 left-1.5 z-[2] inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border-0 bg-surface-main/85 text-nav-mid opacity-0 transition-opacity group-hover/stadium:opacity-100 hover:bg-surface-main"
                          >
                            <IconChevronLeft className="size-4" stroke={2} aria-hidden />
                          </button>
                        </SbTooltip>
                        <SbTooltip content={t(locale, "common.normal.next")}>
                          <button
                            type="button"
                            aria-label={t(locale, "common.normal.next")}
                            onClick={() =>
                              setStadiumSlide(
                                (prev) => (prev + 1) % stadiumSlides.length,
                              )
                            }
                            className="absolute top-1/2 right-1.5 z-[2] inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border-0 bg-surface-main/85 text-nav-mid opacity-0 transition-opacity group-hover/stadium:opacity-100 hover:bg-surface-main"
                          >
                            <IconChevronRight className="size-4" stroke={2} aria-hidden />
                          </button>
                        </SbTooltip>
                        <div className="absolute bottom-2 left-1/2 z-[2] flex -translate-x-1/2 items-center gap-1">
                          {stadiumSlides.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              aria-label={`${idx + 1}/${stadiumSlides.length}`}
                              onClick={() => setStadiumSlide(idx)}
                              className={cn(
                                "h-1.5 cursor-pointer rounded-full border-0 p-0 transition-all",
                                stadiumSlide === idx
                                  ? "w-3.5 bg-surface-main"
                                  : "w-1.5 bg-surface-main/55 hover:bg-surface-main/80",
                              )}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-2 rounded-md bg-surface-main px-3 py-2 text-md font-semibold text-text-primary">
                        <SidebarSportIcon token={sportToken} className="size-4 shrink-0 text-nav-mid" />
                        <span className="truncate">{champTitle}</span>
                      </div>
                      <ul className="m-0 mt-2 list-none divide-y divide-border-list rounded-md bg-surface-main p-0 text-sm">
                        {[
                          { Icon: IconMap, label: t(locale, "match.normal.venueAddress"), value: "Moore Park Rd" },
                          { Icon: IconWorld, label: t(locale, "match.normal.venueCity"), value: "Sydney" },
                          { Icon: IconId, label: t(locale, "match.normal.venueOwner"), value: "Government of New South Wales via Venues NSW" },
                          { Icon: IconUsers, label: t(locale, "match.normal.venueCapacity"), value: "48000" },
                          { Icon: IconFlag, label: t(locale, "match.normal.venueSurface"), value: "Grass" },
                          { Icon: IconMail, label: t(locale, "match.normal.venueEmail"), value: "sydneycricketground.com.au" },
                          { Icon: IconCalendar, label: t(locale, "match.normal.venueOpen"), value: "1848" },
                          { Icon: IconPhone, label: t(locale, "match.normal.venuePhone"), value: "+61 2 9360 6601" },
                          {
                            Icon: IconDeviceMobile,
                            label: t(locale, "match.normal.venueWebsite"),
                            value: "www.sydneycricketground.com.au",
                            href: "https://www.sydneycricketground.com.au",
                          },
                          { Icon: IconQrcode, label: t(locale, "match.normal.venueZip"), value: "2021" },
                          { Icon: IconShirt, label: t(locale, "match.normal.venueTeams"), value: homeName },
                        ].map(({ Icon, label, value, href }) => (
                          <li key={label} className="flex items-start gap-2 px-3 py-2">
                            <Icon className="mt-0.5 size-4 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
                            <span className="min-w-0">
                              <strong className="font-semibold text-text-primary">{label}:</strong>{" "}
                              {href ? (
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-registration-legal-link underline underline-offset-2"
                                >
                                  {value}
                                </a>
                              ) : (
                                <span className="text-text-primary">{value}</span>
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </SbScrollArea>
                  </div>
                ) : null}
              </div>
            </div>

            {isPrematchPreview || !resolvedEvent.isLive ? (
              <PrematchScoreboardBody
                locale={locale}
                homeName={homeName}
                awayName={awayName || homeName}
                homeFlagSrc={event?.home.flagSrc}
                awayFlagSrc={event?.away.flagSrc}
                homeToken={match?.homeFlagToken ?? sportToken}
                awayToken={match?.awayFlagToken ?? sportToken}
                startTime={resolvedEvent.startTime}
              />
            ) : (
            <div className="relative z-[2] my-auto flex flex-col divide-y divide-white/10 overflow-hidden rounded-md bg-white/10">
              <div className="flex min-h-6 items-center justify-between gap-3 px-3 py-1">
                <div className="flex min-w-0 items-center gap-2">
                  {event?.home.flagSrc ? (
                    <TeamFlagIcon src={event.home.flagSrc} label={homeName} />
                  ) : (
                    <SidebarSportIcon
                      token={match?.homeFlagToken ?? sportToken}
                      className="size-5 shrink-0 text-text-on-nav"
                    />
                  )}
                  <span className="truncate text-md font-normal text-text-on-nav">
                    {homeName}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-3 tabular-nums">
                  {event?.scoreSummary?.home ? (
                    <span className="hidden text-sm font-normal text-text-on-nav/80 sm:inline">
                      {event.scoreSummary.home.join("  ")}
                    </span>
                  ) : null}
                  <span className="text-base font-bold text-registration-legal-link">
                    {homeScore}
                  </span>
                </div>
              </div>

              {awayName ? (
                <div className="flex min-h-6 items-center justify-between gap-3 px-3 py-1">
                  <div className="flex min-w-0 items-center gap-2">
                    {event?.away.flagSrc ? (
                      <TeamFlagIcon src={event.away.flagSrc} label={awayName} />
                    ) : (
                      <SidebarSportIcon
                        token={match?.awayFlagToken ?? sportToken}
                        className="size-5 shrink-0 text-text-on-nav"
                      />
                    )}
                    <span className="truncate text-md font-normal text-text-on-nav">
                      {awayName}
                    </span>
                    {sportId === "cricket" ? (
                      <SidebarSportIcon
                        token="sports:66"
                        className="size-3.5 shrink-0 text-text-on-nav/90"
                      />
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-3 tabular-nums">
                    {event?.scoreSummary?.away ? (
                      <span className="hidden text-sm font-normal text-text-on-nav/80 sm:inline">
                        {event.scoreSummary.away.join("  ")}
                      </span>
                    ) : null}
                    <span className="text-base font-bold text-accent-cta">
                      {awayScore}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
            )}

            <div className="relative z-[2] flex justify-end border-t border-white/10 pt-1.5">
              <div ref={standingsRef} className="relative">
                <SbTooltip
                  content={t(locale, "match.normal.standings")}
                  side="top"
                  disableTooltip={standingsOpen}
                >
                  <button
                    type="button"
                    aria-expanded={standingsOpen}
                    aria-label={t(locale, "match.normal.standings")}
                    onClick={() => {
                      setStadiumOpen(false);
                      setStatsMenuOpen(false);
                      setStandingsOpen((prev) => !prev);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-text-on-nav/80 transition-colors hover:text-text-on-nav"
                  >
                    <IconTrophy className="size-4.5" stroke={1.75} aria-hidden />
                    {standingsOpen ? (
                      <IconChevronUp className="size-4" stroke={2} aria-hidden />
                    ) : (
                      <IconChevronDown className="size-4" stroke={2} aria-hidden />
                    )}
                  </button>
                </SbTooltip>
                {standingsOpen ? (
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
            </div>
          </div>
        </div>
      </div>

      {/* Shared markets drawer (same UI, hover states, pin/collapse & Bet Slip wiring as home page) */}
      <div className="rounded-lg">
        <EventMarketsDrawer
          locale={locale}
          event={resolvedEvent}
          variant="detail"
          period={selectedPeriod}
          onPeriodChange={handlePeriodChange}
          isPrematch={isPrematchPreview || !resolvedEvent.isLive}
        />
      </div>
    </section>
  );
}
