"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  IconBallFootball,
  IconChevronDown,
  IconChevronRight,
  IconDeviceGamepad2,
  IconHome,
  IconList,
  IconSearch,
  IconTrophy,
  IconWorld,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { CompactMatchCard } from "@/components/ui/compact-match-card";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import {
  TOOLBAR_DROPDOWN_VIEWPORT_MARGIN_PX,
  ToolbarDropdown,
  computeToolbarDropdownLayout,
  type ToolbarDropdownPlacement,
} from "@/components/ui/toolbar-dropdown";
import { addVerticalScrollListener } from "@/lib/desktop-scroll-parent";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { buildLocalePath } from "@/lib/locale";
import {
  buildLiveChampionshipPath,
  buildLiveEventPath,
  buildLiveSportPath,
} from "@/lib/sports-route";
import type {
  Championship,
  Locale,
  SportMenuNode,
  SportsMenuFeed,
} from "@/types/sportbook";
import { ToolbarNestedFlyout } from "./toolbar-nested-flyout";

const TAB_KEYS = [
  { id: "matches", key: "matchDashboard.normal.tabMatches", tooltipKey: "matchDashboard.normal.tabMatchesTooltip", path: null },
  { id: "recommended", key: "matchDashboard.normal.tabRecommended", tooltipKey: "matchDashboard.normal.tabRecommendedTooltip", path: "recommended" },
  { id: "upcoming", key: "matchDashboard.normal.tabUpcoming", tooltipKey: "matchDashboard.normal.tabUpcomingTooltip", path: "upcoming" },
  { id: "p1", key: "matchDashboard.normal.tabPeriod1", tooltipKey: "matchDashboard.normal.tabPeriod1Tooltip", path: "period-1" },
  { id: "p2", key: "matchDashboard.normal.tabPeriod2", tooltipKey: "matchDashboard.normal.tabPeriod2Tooltip", path: "period-2" },
] as const;

const SPORT_CHIPS = [
  { key: "sports.normal.cricket", sportId: "cricket", token: "sports:66" },
  { key: "sports.normal.football", sportId: "football", token: "sports:1" },
  { key: "sports.normal.tennis", sportId: "tennis", token: "sports:4" },
  { key: "sports.normal.basketball", sportId: "basketball", token: "sports:3" },
  { key: "sports.normal.volleyball", sportId: "volleyball", token: "sports:6" },
  { key: "sports.normal.tableTennis", sportId: "table-tennis", token: "sports:10" },
  { key: "sports.normal.iceHockey", sportId: "ice-hockey", token: "sports:2" },
] as const;

const CHAMP_FLYOUT_MAX_REM = 22;

const INDIA_CHAMP_PREFIXES = [
  "india-",
  "haridwar-",
  "agra-",
  "chandigarh-",
  "chennai-",
  "vijay-",
  "cooch-",
  "state-",
  "baroda-",
  "delhi-",
];

function isIndiaChamp(id: string): boolean {
  return INDIA_CHAMP_PREFIXES.some((prefix) => id.startsWith(prefix));
}

type MatchDashboardToolbarProps = {
  locale: Locale;
  championships?: Championship[];
  sportsMenu?: SportsMenuFeed;
};

/** P5.7 / P8 — reference dashboard filter bars above match listing (mock chrome). */
export function MatchDashboardToolbar({
  locale,
  championships = [],
  sportsMenu,
}: MatchDashboardToolbarProps) {
  const pathname = usePathname();
  const { liveCoverage, setLiveCoverage, setSelectedSportId } = useSportsNav();
  const streamOnly = liveCoverage === "stream";
  const [hoveredSportId, setHoveredSportId] = useState<string | null>(null);
  const [hoveredChampId, setHoveredChampId] = useState<string | null>(null);
  const [allSportsOpen, setAllSportsOpen] = useState(false);
  const [allSportsSearch, setAllSportsSearch] = useState("");
  const [hoveredAllSportNode, setHoveredAllSportNode] =
    useState<SportMenuNode | null>(null);
  const [hoveredAllSportRowEl, setHoveredAllSportRowEl] =
    useState<HTMLElement | null>(null);
  const [esportsOpen, setEsportsOpen] = useState(false);
  const [esportsSearch, setEsportsSearch] = useState("");
  const [hoveredEsportsNode, setHoveredEsportsNode] =
    useState<SportMenuNode | null>(null);
  const [hoveredEsportsRowEl, setHoveredEsportsRowEl] =
    useState<HTMLElement | null>(null);
  const [visibleSportCount, setVisibleSportCount] = useState<number>(
    SPORT_CHIPS.length,
  );
  const [dropdownMaxHeightRem, setDropdownMaxHeightRem] = useState(17.175);
  const [dropdownPlacement, setDropdownPlacement] =
    useState<ToolbarDropdownPlacement>("below");
  const [flyoutTopRem, setFlyoutTopRem] = useState(0);
  const [starredEventIds, setStarredEventIds] = useState<string[]>([]);
  const closeTimerRef = useRef<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const allSportsDropdownRef = useRef<HTMLDivElement | null>(null);
  const esportsDropdownRef = useRef<HTMLDivElement | null>(null);
  const sportListRef = useRef<HTMLUListElement | null>(null);
  const chipWidthsRef = useRef<number[]>([]);
  const flyoutRef = useRef<HTMLDivElement | null>(null);
  const hoveredRowElRef = useRef<HTMLElement | null>(null);
  const sportTriggerElRef = useRef<HTMLElement | null>(null);

  const updateDropdownLayout = (triggerEl?: HTMLElement | null) => {
    if (triggerEl) {
      sportTriggerElRef.current = triggerEl;
    }
    const el = sportTriggerElRef.current;
    if (!el) return;

    const layout = computeToolbarDropdownLayout(el);
    setDropdownPlacement(layout.placement);
    setDropdownMaxHeightRem(layout.maxHeightRem);
  };

  const syncChampFlyoutTop = (rowEl?: HTMLElement | null) => {
    if (rowEl) {
      hoveredRowElRef.current = rowEl;
    }
    const row = hoveredRowElRef.current;
    const drop = dropdownRef.current;
    if (!row || !drop) return;

    const dropRect = drop.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const flyoutHeight = flyoutRef.current?.offsetHeight ?? CHAMP_FLYOUT_MAX_REM * 16;
    const maxBottom = window.innerHeight - TOOLBAR_DROPDOWN_VIEWPORT_MARGIN_PX;

    let topPx = Math.max(0, rowRect.top - dropRect.top);
    if (rowRect.top + flyoutHeight > maxBottom) {
      const targetBottom = Math.min(maxBottom, Math.max(rowRect.bottom, dropRect.bottom));
      topPx = Math.max(0, targetBottom - flyoutHeight - dropRect.top);
    }
    setFlyoutTopRem(Number((topPx / 16).toFixed(3)));
  };

  useLayoutEffect(() => {
    const ul = sportListRef.current;
    if (!ul) return;

    if (chipWidthsRef.current.length === 0 && ul.children.length === SPORT_CHIPS.length) {
      chipWidthsRef.current = Array.from(ul.children).map((el) =>
        Math.ceil((el as HTMLElement).getBoundingClientRect().width),
      );
    }

    const updateVisibleCount = () => {
      const widths = chipWidthsRef.current;
      if (widths.length === 0) return;
      const available = ul.clientWidth;
      if (available <= 0) return;
      const gapPx = Number.parseFloat(getComputedStyle(ul).columnGap || "12") || 12;

      let used = 0;
      let count = 0;
      for (let i = 0; i < widths.length; i += 1) {
        const needed = widths[i] + (i > 0 ? gapPx : 0);
        if (used + needed <= available + 1) {
          used += needed;
          count += 1;
        } else {
          break;
        }
      }
      setVisibleSportCount(Math.max(1, count));
    };

    updateVisibleCount();
    const observer = new ResizeObserver(updateVisibleCount);
    observer.observe(ul);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!hoveredChampId) return;
    syncChampFlyoutTop();
  }, [hoveredChampId, dropdownPlacement, dropdownMaxHeightRem]);

  useEffect(() => {
    if (!hoveredSportId && !allSportsOpen && !esportsOpen) return;
    const syncHeight = () => updateDropdownLayout();
    const removeScroll = addVerticalScrollListener(syncHeight, { passive: true });
    window.addEventListener("resize", syncHeight, { passive: true });
    return () => {
      removeScroll();
      window.removeEventListener("resize", syncHeight);
    };
  }, [hoveredSportId, allSportsOpen, esportsOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredSportId(null);
      setHoveredChampId(null);
      setAllSportsOpen(false);
      setHoveredAllSportNode(null);
      setEsportsOpen(false);
      setHoveredEsportsNode(null);
    }, 120);
  };

  const toggleStar = (eventId: string) => {
    setStarredEventIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId],
    );
  };

  return (
    <div data-ui="match-dashboard-toolbar" className="rounded-t-lg">
      <div className="flex min-h-8 items-center gap-3 bg-primary px-3 text-text-on-nav rounded-t-md">
        <nav
          className="flex shrink-0 items-center gap-1.5 border-r border-white/15 pr-3"
          aria-label={t(locale, "matchDashboard.normal.breadcrumbs")}
        >
          <IconHome className="size-4 text-text-on-nav" stroke={1.75} aria-hidden />
          <IconChevronRight className="size-3.5 text-nav-toggle-text" stroke={2} aria-hidden />
          <IconBallFootball className="size-4 text-nav-toggle-text" stroke={1.75} aria-hidden />
          <IconChevronRight className="size-3.5 text-nav-toggle-text" stroke={2} aria-hidden />
          <IconTrophy className="size-4 text-nav-toggle-text" stroke={1.75} aria-hidden />
        </nav>
        <div
          className="hidden min-w-0 flex-1 flex-wrap items-center gap-4 lg:flex"
          role="tablist"
          aria-label={t(locale, "matchDashboard.normal.tabsLabel")}
        >
          {TAB_KEYS.map((tab) => {
            const href = tab.path ? buildLocalePath(locale, tab.path) : "/";
            const isActive =
              href === "/"
                ? pathname === "/" || pathname === `/${locale}`
                : pathname.startsWith(href);
            return (
              <SbTooltip key={tab.id} content={t(locale, tab.tooltipKey)} side="top">
                <Link
                  href={href}
                  role="tab"
                  aria-selected={isActive}
                  className={cn(
                    "flex h-8 items-center border-0 border-b-[0.1875rem] border-transparent bg-transparent px-0 text-md no-underline font-medium ",
                    isActive
                      ? "border-b-registration-submit-hover text-text-on-nav"
                      : "text-nav-toggle-text hover:text-text-on-nav",
                  )}
                >
                  {t(locale, tab.key)}
                </Link>
              </SbTooltip>
            );
          })}
        </div>
        <label className="relative hidden min-w-0 shrink-0 lg:block">
          <span className="sr-only">{t(locale, "matchDashboard.normal.search")}</span>
          <input
            type="search"
            readOnly
            placeholder={t(locale, "matchDashboard.normal.searchPlaceholder")}
            className="h-[1.75rem] w-[11.875rem] max-w-full rounded-md border border-white/15 bg-primary-hover pr-8 pl-2.5 text-sm text-text-on-nav placeholder:text-nav-toggle-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta"
          />
          <IconSearch
            className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-text-on-nav"
            stroke={2}
            aria-hidden
          />
        </label>
      </div>
      <div className="flex min-h-10 flex-nowrap items-center gap-2.5 bg-primary-hover px-3 py-0 text-text-on-nav">
        <label className="flex shrink-0 cursor-pointer items-center gap-2 border-r border-white/15 pr-3 text-md whitespace-nowrap">
          <input
            type="checkbox"
            checked={streamOnly}
            onChange={(e) => setLiveCoverage(e.target.checked ? "stream" : "all")}
            className="sr-only"
          />
          <span
            className={cn(
              "inline-flex h-4 w-8 items-center rounded-full p-0.5 transition-colors",
              streamOnly ? "bg-accent-cta" : "bg-white/30",
            )}
            aria-hidden
          >
            <span
              className={cn(
                "size-3 rounded-full bg-surface-main transition-transform",
                streamOnly && "translate-x-4",
              )}
            />
          </span>
          <span>{t(locale, "matchDashboard.normal.liveStreams")}</span>
        </label>
        <ul
          ref={sportListRef}
          className="m-0 flex min-w-0 flex-1 list-none flex-nowrap items-center gap-3 p-0"
        >
          {SPORT_CHIPS.slice(0, visibleSportCount).map(({ key, sportId, token }) => {
            const href = buildLiveSportPath(sportId, locale) ?? buildLocalePath(locale, "live", sportId);
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            const sportChamps = championships.filter(
              (c) =>
                c.sportId === sportId &&
                (!streamOnly || c.events.some((ev) => ev.streamAvailable)),
            );
            const isDropdownOpen = hoveredSportId === sportId && sportChamps.length > 0;
            const activeHoveredChamp = isDropdownOpen
              ? sportChamps.find((c) => c.id === hoveredChampId) ?? null
              : null;

            return (
              <li
                key={key}
                className="relative"
                onMouseEnter={(e) => {
                  cancelClose();
                  setAllSportsOpen(false);
                  setEsportsOpen(false);
                  setHoveredSportId(sportId);
                  setHoveredChampId(null);
                  setFlyoutTopRem(0);
                  updateDropdownLayout(e.currentTarget);
                }}
                onMouseLeave={scheduleClose}
              >
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  aria-expanded={isDropdownOpen || undefined}
                  className={cn(
                    "flex h-10 items-center gap-1 whitespace-nowrap border-b-[0.1875rem] border-transparent px-0.5 text-md font-semibold no-underline transition-colors",
                    isActive || isDropdownOpen
                      ? "border-b-registration-submit-hover text-text-on-nav"
                      : "text-nav-toggle-text hover:border-b-registration-submit-hover hover:text-text-on-nav",
                  )}
                >
                  <SidebarSportIcon
                    token={token}
                    className="size-4 shrink-0 text-current"
                  />
                  <span>{t(locale, key)}</span>
                </Link>

                {isDropdownOpen ? (
                  <ToolbarDropdown
                    dropdownRef={dropdownRef}
                    dataUi="toolbar-sport-dropdown"
                    placement={dropdownPlacement}
                    maxHeightRem={dropdownMaxHeightRem}
                    onMouseEnter={cancelClose}
                    onMouseLeave={scheduleClose}
                    overlay={
                      activeHoveredChamp ? (
                        <div
                          ref={flyoutRef}
                          data-ui="toolbar-champ-events-flyout"
                          style={{ top: `${flyoutTopRem}rem` }}
                          className="absolute left-full z-50 ml-0.5 w-[13.625rem] overflow-hidden rounded-md border border-border-list bg-white shadow-lg"
                          onMouseEnter={cancelClose}
                          onMouseLeave={scheduleClose}
                        >
                          <SbScrollArea
                            type="auto"
                            className="overflow-hidden rounded-md"
                            scrollbarClassName="rounded-full bg-sidebar-row-active"
                            style={{ maxHeight: `${CHAMP_FLYOUT_MAX_REM}rem` }}
                          >
                            <ul className="m-0 flex list-none flex-col p-0">
                              {(streamOnly
                                ? activeHoveredChamp.events.filter(
                                  (ev) => ev.streamAvailable,
                                )
                                : activeHoveredChamp.events
                              ).map((ev) => {
                                const evHref =
                                  buildLiveEventPath(
                                    activeHoveredChamp.sportId,
                                    {
                                      id: activeHoveredChamp.id,
                                      slug: activeHoveredChamp.slug,
                                    },
                                    { id: ev.id, slug: ev.slug },
                                    locale,
                                  ) ??
                                  buildLocalePath(
                                    locale,
                                    "live",
                                    activeHoveredChamp.sportId,
                                    activeHoveredChamp.slug ?? activeHoveredChamp.id,
                                    ev.slug ?? ev.id,
                                  );
                                const isStarred = starredEventIds.includes(ev.id);
                                return (
                                  <li
                                    key={ev.id}
                                    className="border-b border-border-list last:border-b-0"
                                  >
                                    <CompactMatchCard
                                      locale={locale}
                                      href={evHref}
                                      sportToken={token}
                                      headerLabel={t(
                                        locale,
                                        activeHoveredChamp.nameKey,
                                      )}
                                      streamAvailable={Boolean(ev.streamAvailable)}
                                      isStarred={isStarred}
                                      onToggleStar={() => toggleStar(ev.id)}
                                      home={{
                                        name: t(locale, ev.home.nameKey),
                                        flagSrc: ev.home.flagSrc,
                                        score: ev.scoreText?.home,
                                        isBatting: ev.battingTeam === "home",
                                      }}
                                      away={{
                                        name: t(locale, ev.away.nameKey),
                                        flagSrc: ev.away.flagSrc,
                                        score: ev.scoreText?.away,
                                        isBatting: ev.battingTeam === "away",
                                      }}
                                      statusText={
                                        ev.statusTextKey
                                          ? t(locale, ev.statusTextKey)
                                          : undefined
                                      }
                                      statusPosition="bottom"
                                      dataUi="toolbar-flyout-match-card"
                                      className="hover:bg-sidebar-menu-section-band"
                                    />
                                  </li>
                                );
                              })}
                            </ul>
                          </SbScrollArea>
                        </div>
                      ) : null
                    }
                  >
                    <ul className="m-0 flex list-none flex-col p-0">
                      {sportChamps.map((champ) => {
                        const champEvents = streamOnly
                          ? champ.events.filter((ev) => ev.streamAvailable)
                          : champ.events;
                        const isChampHovered = hoveredChampId === champ.id;
                        const champHref =
                          buildLiveChampionshipPath(
                            champ.sportId,
                            { id: champ.id, slug: champ.slug },
                            locale,
                          ) ??
                          buildLocalePath(
                            locale,
                            "live",
                            champ.sportId,
                            champ.slug ?? champ.id,
                          );
                        return (
                          <li
                            key={champ.id}
                            onMouseEnter={(e) => {
                              cancelClose();
                              setHoveredChampId(champ.id);
                              syncChampFlyoutTop(e.currentTarget);
                            }}
                            className={cn(
                              "border-b border-border-list last:border-b-0 transition-colors",
                              isChampHovered
                                ? "bg-sidebar-row-active"
                                : "bg-white hover:bg-sidebar-row-active",
                            )}
                          >
                            <Link
                              href={champHref}
                              className="flex min-h-8 items-center justify-between gap-2 px-2.5 py-1.5 text-md font-normal text-nav-mid no-underline"
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                {isIndiaChamp(champ.id) ? (
                                  <Image
                                    src="/assets/ui/flag-in.svg"
                                    alt=""
                                    width={16}
                                    height={16}
                                    className="size-4 shrink-0 rounded-full object-cover"
                                  />
                                ) : (
                                  <IconWorld
                                    className="size-4 shrink-0 text-nav-mid"
                                    stroke={1.75}
                                    aria-hidden
                                  />
                                )}
                                <span className="truncate">
                                  {t(locale, champ.nameKey)}
                                </span>
                              </span>
                              <span className="shrink-0 text-sm text-text-muted tabular-nums">
                                {champEvents.length}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </ToolbarDropdown>
                ) : null}
              </li>
            );
          })}
        </ul>
        <div className="hidden shrink-0 items-center gap-2 text-nav-toggle-text lg:flex">
          <div
            className="relative flex items-center border-r border-white/15 pr-2"
            onMouseEnter={(e) => {
              cancelClose();
              setHoveredSportId(null);
              setHoveredChampId(null);
              setEsportsOpen(false);
              setHoveredEsportsNode(null);
              setAllSportsOpen(true);
              updateDropdownLayout(e.currentTarget);
            }}
            onMouseLeave={scheduleClose}
          >
            <SbTooltip content={t(locale, "matchDashboard.normal.otherTooltip")} side="top">
              <button
                type="button"
                aria-expanded={allSportsOpen}
                aria-label={t(locale, "matchDashboard.normal.otherTooltip")}
                onClick={(e) => {
                  cancelClose();
                  setHoveredSportId(null);
                  setHoveredChampId(null);
                  setEsportsOpen(false);
                  setHoveredEsportsNode(null);
                  setAllSportsOpen((prev) => !prev);
                  updateDropdownLayout(e.currentTarget);
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 py-1 text-current transition-colors hover:bg-white hover:text-nav-mid",
                  allSportsOpen && "bg-white text-nav-mid",
                )}
              >
                <IconList className="size-5" stroke={1.75} aria-hidden />
                <IconChevronDown
                  className={cn(
                    "size-3.5 transition-transform",
                    allSportsOpen && "rotate-180",
                  )}
                  stroke={2}
                  aria-hidden
                />
              </button>
            </SbTooltip>

            {allSportsOpen ? (
              <ToolbarDropdown
                dropdownRef={allSportsDropdownRef}
                dataUi="toolbar-all-sports-dropdown"
                placement={dropdownPlacement}
                maxHeightRem={Math.max(8, dropdownMaxHeightRem - 2.5)}
                align="right"
                showArrow
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
                overlay={
                  hoveredAllSportNode &&
                    (hoveredAllSportNode.children?.length ||
                      hoveredAllSportNode.matches?.length) ? (
                    <ToolbarNestedFlyout
                      key={hoveredAllSportNode.id}
                      locale={locale}
                      node={hoveredAllSportNode}
                      anchorRowEl={hoveredAllSportRowEl}
                      starredEventIds={starredEventIds}
                      onToggleStar={toggleStar}
                      onSelectSport={(id) => {
                        setSelectedSportId(id);
                        setAllSportsOpen(false);
                        setHoveredAllSportNode(null);
                      }}
                      onMouseEnter={cancelClose}
                      onMouseLeave={scheduleClose}
                    />
                  ) : null
                }
                header={
                  <div className="relative border-b border-border-list bg-white">
                    <input
                      type="search"
                      value={allSportsSearch}
                      onChange={(e) => setAllSportsSearch(e.target.value)}
                      placeholder={t(locale, "matchDashboard.normal.search")}
                      aria-label={t(locale, "matchDashboard.normal.search")}
                      className="h-8 w-full border-0 bg-transparent pr-8 pl-2.5 text-md text-text-primary placeholder:text-text-muted focus-visible:outline-none"
                    />
                    <IconSearch
                      className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-nav-mid"
                      stroke={2}
                      aria-hidden
                    />
                  </div>
                }
              >
                {(() => {
                  const query = allSportsSearch.trim().toLowerCase();
                  const sections = [
                    {
                      id: "top",
                      titleKey: "sidebar.normal.sportsMenuTop",
                      items: sportsMenu?.top ?? [],
                    },
                    {
                      id: "az",
                      titleKey: "sidebar.normal.sportsMenuCategoriesAtoZ",
                      items: sportsMenu?.categoriesAz ?? [],
                    },
                    {
                      id: "play1x",
                      titleKey: "sidebar.normal.sportsMenu1xPlay",
                      items: sportsMenu?.play1x ?? [],
                    },
                    ...(sportsMenu?.additionalSections ?? []).map((sec) => ({
                      id: sec.id,
                      titleKey: sec.titleKey,
                      items: sec.items,
                    })),
                  ]
                    .map((sec) => ({
                      ...sec,
                      items: sec.items.filter(
                        (item) =>
                          !query ||
                          t(locale, item.labelKey).toLowerCase().includes(query),
                      ),
                    }))
                    .filter((sec) => sec.items.length > 0);

                  return (
                    <div className="flex flex-col">
                      {sections.map((sec, secIdx) => (
                        <div key={sec.id}>
                          <div
                            className={cn(
                              "border-b border-border-list bg-sidebar-menu-section-band px-2.5 py-1.5 text-md text-sidebar-menu-section-label",
                              secIdx > 0 && "border-t",
                            )}
                          >
                            {t(locale, sec.titleKey)}
                          </div>
                          <ul className="m-0 flex list-none flex-col p-0">
                            {sec.items.map((item) => {
                              const isNodeHovered = hoveredAllSportNode?.id === item.id;
                              return (
                                <li
                                  key={`${sec.id}-${item.id}`}
                                  onMouseEnter={(e) => {
                                    cancelClose();
                                    setHoveredAllSportRowEl(e.currentTarget);
                                    setHoveredAllSportNode(item);
                                  }}
                                  className="border-b border-border-list last:border-b-0"
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedSportId(item.id);
                                      setAllSportsOpen(false);
                                      setHoveredAllSportNode(null);
                                    }}
                                    className={cn(
                                      "flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 border-0 px-2.5 py-1.5 text-left text-md text-nav-mid transition-colors",
                                      isNodeHovered
                                        ? "bg-sidebar-row-active"
                                        : "bg-white hover:bg-sidebar-row-active",
                                    )}
                                  >
                                    <span className="flex min-w-0 items-center gap-2">
                                      <SidebarSportIcon
                                        token={item.iconToken}
                                        className="size-4 shrink-0 text-nav-mid"
                                      />
                                      <span className="truncate">
                                        {t(locale, item.labelKey)}
                                      </span>
                                    </span>
                                    {item.eventCount != null ? (
                                      <span className="shrink-0 text-sm text-text-muted tabular-nums">
                                        {item.eventCount}
                                      </span>
                                    ) : null}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </ToolbarDropdown>
            ) : null}
          </div>
          <div
            className="relative flex items-center"
            onMouseEnter={(e) => {
              cancelClose();
              setHoveredSportId(null);
              setHoveredChampId(null);
              setAllSportsOpen(false);
              setHoveredAllSportNode(null);
              setEsportsOpen(true);
              updateDropdownLayout(e.currentTarget);
            }}
            onMouseLeave={scheduleClose}
          >
            <SbTooltip content={t(locale, "sports.normal.esports")} side="top">
              <button
                type="button"
                aria-expanded={esportsOpen}
                aria-label={t(locale, "sports.normal.esports")}
                onClick={(e) => {
                  cancelClose();
                  setHoveredSportId(null);
                  setHoveredChampId(null);
                  setAllSportsOpen(false);
                  setHoveredAllSportNode(null);
                  setEsportsOpen((prev) => !prev);
                  updateDropdownLayout(e.currentTarget);
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 py-1 text-current transition-colors hover:bg-white hover:text-nav-mid",
                  esportsOpen && "bg-white text-nav-mid",
                )}
              >
                <IconDeviceGamepad2 className="size-5" stroke={1.75} aria-hidden />
                <IconChevronDown
                  className={cn(
                    "size-3.5 transition-transform",
                    esportsOpen && "rotate-180",
                  )}
                  stroke={2}
                  aria-hidden
                />
              </button>
            </SbTooltip>

            {esportsOpen ? (
              <ToolbarDropdown
                dropdownRef={esportsDropdownRef}
                dataUi="toolbar-esports-dropdown"
                placement={dropdownPlacement}
                maxHeightRem={Math.max(8, dropdownMaxHeightRem - 2.5)}
                align="right"
                showArrow
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
                header={
                  <div className="relative border-b border-border-list bg-white">
                    <input
                      type="search"
                      value={esportsSearch}
                      onChange={(e) => setEsportsSearch(e.target.value)}
                      placeholder={t(locale, "matchDashboard.normal.search")}
                      aria-label={t(locale, "matchDashboard.normal.search")}
                      className="h-8 w-full border-0 bg-transparent pr-8 pl-2.5 text-md text-text-primary placeholder:text-text-muted focus-visible:outline-none"
                    />
                    <IconSearch
                      className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-nav-mid"
                      stroke={2}
                      aria-hidden
                    />
                  </div>
                }
                overlay={
                  hoveredEsportsNode &&
                    (hoveredEsportsNode.children?.length ||
                      hoveredEsportsNode.matches?.length) ? (
                    <ToolbarNestedFlyout
                      key={hoveredEsportsNode.id}
                      locale={locale}
                      node={hoveredEsportsNode}
                      anchorRowEl={hoveredEsportsRowEl}
                      starredEventIds={starredEventIds}
                      onToggleStar={toggleStar}
                      onSelectSport={(id) => {
                        setSelectedSportId(id);
                        setEsportsOpen(false);
                        setHoveredEsportsNode(null);
                      }}
                      onMouseEnter={cancelClose}
                      onMouseLeave={scheduleClose}
                    />
                  ) : null
                }
              >
                {(() => {
                  const query = esportsSearch.trim().toLowerCase();
                  const esportsSection = sportsMenu?.additionalSections.find(
                    (sec) => sec.id === "esports-live",
                  );
                  const items = (esportsSection?.items ?? []).filter(
                    (item) =>
                      !query ||
                      t(locale, item.labelKey).toLowerCase().includes(query),
                  );
                  return (
                    <ul className="m-0 flex list-none flex-col p-0">
                      {items.map((item) => {
                        const isNodeHovered = hoveredEsportsNode?.id === item.id;
                        return (
                          <li
                            key={item.id}
                            onMouseEnter={(e) => {
                              cancelClose();
                              setHoveredEsportsRowEl(e.currentTarget);
                              setHoveredEsportsNode(item);
                            }}
                            className="border-b border-border-list last:border-b-0"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSportId(item.id);
                                setEsportsOpen(false);
                                setHoveredEsportsNode(null);
                              }}
                              className={cn(
                                "flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 border-0 px-2.5 py-1.5 text-left text-md text-nav-mid transition-colors",
                                isNodeHovered
                                  ? "bg-sidebar-row-active"
                                  : "bg-white hover:bg-sidebar-row-active",
                              )}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <SidebarSportIcon
                                  token={item.iconToken}
                                  className="size-4 shrink-0 text-nav-mid"
                                />
                                <span className="truncate">
                                  {t(locale, item.labelKey)}
                                </span>
                              </span>
                              {item.eventCount != null ? (
                                <span className="shrink-0 text-sm text-text-muted tabular-nums">
                                  {item.eventCount}
                                </span>
                              ) : null}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  );
                })()}
              </ToolbarDropdown>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}