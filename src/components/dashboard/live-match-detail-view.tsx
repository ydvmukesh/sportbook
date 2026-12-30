"use client";

import {
  IconBrandYoutube,
  IconBuildingStadium,
  IconChartBar,
  IconChevronDown,
  IconChevronRight,
  IconChevronUp,
  IconCloudFilled,
  IconDropletFilled,
  IconExternalLink,
  IconGauge,
  IconHome,
  IconInfoCircleFilled,
  IconSoccerField,
  IconTrophy,
  IconWind,
  IconWindowMaximize,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { CricketLiveStatsPanel } from "@/components/dashboard/cricket-live-stats-panel";
import { EventFinishedStatsView } from "@/components/dashboard/event-finished-stats-view";
import { EventMarketsDrawer } from "@/components/dashboard/event-markets-drawer";
import { EventNotFoundState } from "@/components/dashboard/event-not-found-state";
import { IceHockeyLiveStatsPanel } from "@/components/dashboard/ice-hockey-live-stats-panel";
import { IceHockeyScoreboardBody } from "@/components/dashboard/ice-hockey-scoreboard-body";
import { InlineStreamPlayer } from "@/components/dashboard/inline-stream-player";
import { LiveMatchDetailSkeleton } from "@/components/dashboard/live-match-detail-skeleton";
import { useStreamActions } from "@/components/dashboard/stream-action-context";
import { MatchLineupsDropdown } from "@/components/dashboard/match-lineups-dropdown";
import type { LineupSection } from "@/types/lineups";
import { MatchStadiumDropdown } from "@/components/dashboard/match-stadium-dropdown";
import { MatchStandingsDropdown } from "@/components/dashboard/match-standings-dropdown";
import { PrematchScoreboardBody } from "@/components/dashboard/prematch-scoreboard-body";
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
  lineups?: LineupSection[];
  isLoading?: boolean;
  isNotFound?: boolean;
};

/** Middle-column live event detail view composing the scoreboard hero + shared `EventMarketsDrawer`. */
export function LiveMatchDetailView({
  locale,
  matchId,
  match,
  event,
  championship,
  lineups,
  isLoading = false,
  isNotFound = false,
}: LiveMatchDetailViewProps) {
  const demoState = match?.demoState;
  const [searchQuery, setSearchQuery] = useState("");
  const [zoneActive, setZoneActive] = useState(false);
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [showFinishedStats, setShowFinishedStats] = useState(
    demoState === "finished-collecting" || demoState === "finished-stats",
  );
  const { activeStreams, openStream, closeStream } = useStreamActions();
  const [statsMenuOpen, setStatsMenuOpen] = useState(false);
  const [stadiumOpen, setStadiumOpen] = useState(false);
  const [lineupsOpen, setLineupsOpen] = useState(false);
  const [standingsOpen, setStandingsOpen] = useState(false);
  const selectedPeriod = useSyncExternalStore(
    subscribeSelectedPeriod,
    readSelectedPeriod,
    getServerSelectedPeriod,
  );
  const [statsTeamOpen, setStatsTeamOpen] = useState(false);
  const statsMenuRef = useRef<HTMLDivElement>(null);
  const stadiumRef = useRef<HTMLDivElement>(null);
  const lineupsRef = useRef<HTMLDivElement>(null);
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
    if (!statsMenuOpen && !stadiumOpen && !lineupsOpen && !standingsOpen && !statsTeamOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (statsMenuRef.current && !statsMenuRef.current.contains(target)) {
        setStatsMenuOpen(false);
      }
      if (stadiumRef.current && !stadiumRef.current.contains(target)) {
        setStadiumOpen(false);
      }
      if (lineupsRef.current && !lineupsRef.current.contains(target)) {
        setLineupsOpen(false);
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
        setLineupsOpen(false);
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
  }, [statsMenuOpen, stadiumOpen, lineupsOpen, standingsOpen, statsTeamOpen]);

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

  const isEventMissing =
    isNotFound || demoState === "not-found" || (!event && !match);
  const isPrematchPreview =
    demoState === "prematch" || (event ? !event.isLive : false);
  const forceEmptyMarkets = demoState === "no-bets";
  const streamActive = activeStreams.some((s) => s.id === resolvedEvent.id);
  const showStatsPanel =
    !isPrematchPreview &&
    resolvedEvent.isLive &&
    selectedPeriod !== "stats" &&
    (sportId === "cricket" || sportId === "ice-hockey" || selectedPeriod === "quick");

  const resolvedHomeFlagSrc = event?.home.flagSrc ?? match?.homeFlagSrc;
  const resolvedAwayFlagSrc = event?.away.flagSrc ?? match?.awayFlagSrc;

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
                  "inline-flex size-7 cursor-pointer items-center justify-center rounded-none border-0 border-b-2 bg-transparent transition-colors",
                  zoneActive
                    ? "border-accent-cta text-text-on-nav"
                    : "border-transparent text-text-on-nav/80 hover:text-text-on-nav",
                )}
              >
                <IconSoccerField
                  className="size-4"
                  stroke={zoneActive ? 2.25 : 1.75}
                  aria-hidden
                />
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
                    "inline-flex h-7 cursor-pointer items-center gap-1 rounded-none border-0 border-b-2 bg-transparent px-1.5 transition-colors",
                    statsMenuOpen
                      ? "border-accent-cta text-text-on-nav"
                      : "border-transparent text-text-on-nav/80 hover:text-text-on-nav",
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
                  className="w-48"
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
                          onClick={() => {
                            if (key === "match.normal.stats") {
                              setShowFinishedStats(true);
                            }
                            setStatsMenuOpen(false);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 border-0 bg-transparent px-2.5 py-1.5 text-left text-sm text-nav-mid transition-colors hover:bg-champ-head"
                        >
                          <span className="truncate">{t(locale, key)}</span>
                          <span className="flex shrink-0 items-center border-l border-border-list pl-1.5">
                            <IconExternalLink className="size-3.5" stroke={1.75} aria-hidden />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </ToolbarDropdown>
              ) : null}
            </div>
            <SbTooltip content={t(locale, "match.normal.fullscreen")} side="top">
              <button
                type="button"
                aria-pressed={fullscreenActive}
                aria-label={t(locale, "match.normal.fullscreen")}
                onClick={() => setFullscreenActive((prev) => !prev)}
                className={cn(
                  "inline-flex size-7 cursor-pointer items-center justify-center rounded-none border-0 border-b-2 bg-transparent transition-colors",
                  fullscreenActive
                    ? "border-accent-cta text-text-on-nav"
                    : "border-transparent text-text-on-nav/80 hover:text-text-on-nav",
                )}
              >
                <IconWindowMaximize
                  className="size-4"
                  stroke={fullscreenActive ? 2.25 : 1.75}
                  aria-hidden
                />
              </button>
            </SbTooltip>
            <SbTooltip content={t(locale, "match.normal.liveStreamTooltip")} side="top">
              <button
                type="button"
                aria-pressed={streamActive}
                aria-label={t(locale, "match.normal.liveStreamTooltip")}
                onClick={() => {
                  if (streamActive) {
                    closeStream(resolvedEvent.id);
                  } else {
                    openStream({
                      id: resolvedEvent.id,
                      href: `${liveHref}/${resolvedEvent.id}`,
                    });
                  }
                }}
                className={cn(
                  "inline-flex size-7 cursor-pointer items-center justify-center rounded-none border-0 border-b-2 bg-transparent transition-colors",
                  streamActive
                    ? "border-accent-cta text-text-on-nav"
                    : "border-transparent text-text-on-nav/80 hover:text-text-on-nav",
                )}
              >
                <IconBrandYoutube
                  className="size-4"
                  stroke={streamActive ? 2.25 : 1.75}
                  aria-hidden
                />
              </button>
            </SbTooltip>
            <SbSearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t(locale, "matchDashboard.normal.searchPlaceholder")}
              ariaLabel={t(locale, "matchDashboard.normal.searchPlaceholder")}
            />
          </div>
        </div>

        {isEventMissing ? (
          <EventNotFoundState locale={locale} />
        ) : showFinishedStats ? (
          <EventFinishedStatsView
            locale={locale}
            champTitle={champTitle}
            homeName={homeName}
            awayName={awayName}
            homeFlagSrc={resolvedHomeFlagSrc}
            awayFlagSrc={resolvedAwayFlagSrc}
            homeScore={homeScore}
            awayScore={awayScore}
            initialCollecting={demoState !== "finished-stats"}
            onBack={() => setShowFinishedStats(false)}
          />
        ) : fullscreenActive ? (
          <InlineStreamPlayer locale={locale} />
        ) : (
          <>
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
                sportId === "ice-hockey" ? (
                  <IceHockeyLiveStatsPanel
                    homeName={homeName}
                    awayName={awayName || homeName}
                    homeFlagSrc={resolvedHomeFlagSrc}
                    awayFlagSrc={resolvedAwayFlagSrc}
                    homeToken={match?.homeFlagToken ?? sportToken}
                    awayToken={match?.awayFlagToken ?? sportToken}
                  />
                ) : (
                  <CricketLiveStatsPanel
                    homeName={homeName}
                    awayName={awayName}
                    selectedPeriod={selectedPeriod}
                    teamDropdownOpen={statsTeamOpen}
                    onToggleTeamDropdown={() => {
                      setStadiumOpen(false);
                      setStandingsOpen(false);
                      setStatsTeamOpen((prev) => !prev);
                    }}
                    onCloseTeamDropdown={() => setStatsTeamOpen(false)}
                    teamDropdownRef={statsTeamRef}
                  />
                )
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
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-sm font-normal transition-colors",
                        stadiumOpen
                          ? "text-text-on-nav"
                          : "text-text-on-nav/90 hover:text-text-on-nav",
                      )}
                    >
                      <IconBuildingStadium className="size-4 shrink-0" stroke={1.75} aria-hidden />
                      {!showStatsPanel ? (
                        <span className="hidden max-w-44 truncate md:inline">
                          {champTitle}
                        </span>
                      ) : null}
                      {stadiumOpen ? (
                        <IconChevronUp className="size-4 shrink-0" stroke={2} aria-hidden />
                      ) : (
                        <IconChevronDown className="size-4 shrink-0" stroke={2} aria-hidden />
                      )}
                    </button>
                    {stadiumOpen ? (
                      <MatchStadiumDropdown
                        locale={locale}
                        champTitle={champTitle}
                        sportToken={sportToken}
                        homeName={homeName}
                        stadiumSlides={stadiumSlides}
                      />
                    ) : null}
                  </div>
                </div>

                {isPrematchPreview || !resolvedEvent.isLive ? (
                  <PrematchScoreboardBody
                    locale={locale}
                    homeName={homeName}
                    awayName={awayName || homeName}
                    homeFlagSrc={resolvedHomeFlagSrc}
                    awayFlagSrc={resolvedAwayFlagSrc}
                    homeToken={match?.homeFlagToken ?? sportToken}
                    awayToken={match?.awayFlagToken ?? sportToken}
                    startTime={resolvedEvent.startTime}
                  />
                ) : sportId === "ice-hockey" ? (
                  <IceHockeyScoreboardBody
                    homeName={homeName}
                    awayName={awayName || homeName}
                    homeScore={homeScore}
                    awayScore={awayScore}
                    homeFlagSrc={resolvedHomeFlagSrc}
                    awayFlagSrc={resolvedAwayFlagSrc}
                    homeToken={match?.homeFlagToken ?? sportToken}
                    awayToken={match?.awayFlagToken ?? sportToken}
                    homePeriods={event?.scoreSummary?.home?.map(String)}
                    awayPeriods={event?.scoreSummary?.away?.map(String)}
                  />
                ) : (
                  <div className="relative z-[2] my-auto flex flex-col divide-y divide-white/10 overflow-hidden rounded-md bg-white/10">
                    <div className="flex min-h-6 items-center justify-between gap-3 px-3 py-1">
                      <div className="flex min-w-0 items-center gap-2">
                        {resolvedHomeFlagSrc ? (
                          <TeamFlagIcon src={resolvedHomeFlagSrc} label={homeName} />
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
                          {resolvedAwayFlagSrc ? (
                            <TeamFlagIcon src={resolvedAwayFlagSrc} label={awayName} />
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

                <div className="relative z-[2] flex items-center justify-between border-t border-white/10 pt-1.5">
                  <MatchLineupsDropdown
                    locale={locale}
                    sections={lineups ?? []}
                    homeName={homeName}
                    awayName={awayName}
                    homeFlagSrc={resolvedHomeFlagSrc}
                    awayFlagSrc={resolvedAwayFlagSrc}
                    homeFlagToken={match?.homeFlagToken ?? sportToken}
                    awayFlagToken={match?.awayFlagToken ?? sportToken}
                    open={lineupsOpen}
                    onToggle={() => {
                      setStadiumOpen(false);
                      setStatsMenuOpen(false);
                      setStandingsOpen(false);
                      setLineupsOpen((prev) => !prev);
                    }}
                    dropdownRef={lineupsRef}
                  />
                  {sportId === "ice-hockey" ? (
                    <span className="border-b border-dotted border-text-on-nav/70 text-sm text-text-on-nav">
                      Timeline
                    </span>
                  ) : null}
                  <MatchStandingsDropdown
                    locale={locale}
                    open={standingsOpen}
                    onToggle={() => {
                      setStadiumOpen(false);
                      setStatsMenuOpen(false);
                      setLineupsOpen(false);
                      setStandingsOpen((prev) => !prev);
                    }}
                    dropdownRef={standingsRef}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {!isEventMissing && !showFinishedStats ? (
        <div className="rounded-lg">
          <EventMarketsDrawer
            locale={locale}
            event={resolvedEvent}
            variant="detail"
            period={selectedPeriod}
            onPeriodChange={handlePeriodChange}
            isPrematch={isPrematchPreview || !resolvedEvent.isLive}
            forceEmptyMarkets={forceEmptyMarkets}
          />
        </div>
      ) : null}
    </section>
  );
}
