"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { IconChevronDown, IconChevronUp, IconWorld } from "@tabler/icons-react";
import { SbTooltip } from "@/components/ui/sb-tooltip";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { SmoothCollapse } from "@/components/ui/smooth-collapse";
import { cn } from "@/lib/cn";
import {
  feedDoubleChanceGroupClassName,
  feedMoreMarketsWidthClassName,
} from "@/lib/match-feed-responsive";
import { t } from "@/lib/i18n";
import { buildLocalePath } from "@/lib/locale";
import { buildLiveChampionshipPath } from "@/lib/sports-route";
import type {
  Championship,
  ChampionshipHeaderVariant,
  Locale,
  BettingPanelStreamTarget,
} from "@/types/sportbook";
import { EventRow } from "./event-row";

type ChampionshipGroupProps = {
  locale: Locale;
  championship: Championship;
  variant?: ChampionshipHeaderVariant;
  pinnedEventIds?: string[];
  onTogglePin?: (eventId: string) => void;
  onOpenStream?: (item: BettingPanelStreamTarget) => void;
};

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

const MARKET_COLUMNS = [
  { id: "1", labelKey: "outcome.normal.market1", tooltipKey: "matchDashboard.normal.market1Tooltip", hasDropdown: false },
  { id: "x", labelKey: "outcome.normal.marketX", tooltipKey: "matchDashboard.normal.marketXTooltip", hasDropdown: true },
  { id: "2", labelKey: "outcome.normal.market2", tooltipKey: "matchDashboard.normal.market2Tooltip", hasDropdown: false },
  { id: "1x", labelKey: "outcome.normal.1x", tooltipKey: "matchDashboard.normal.market1xTooltip", hasDropdown: false },
  { id: "12", labelKey: "outcome.normal.12", tooltipKey: "matchDashboard.normal.market12Tooltip", hasDropdown: true },
  { id: "2x", labelKey: "outcome.normal.2x", tooltipKey: "matchDashboard.normal.market2xTooltip", hasDropdown: false },
  { id: "more", label: "+7", tooltipKey: "matchDashboard.normal.marketMoreTooltip", hasDropdown: false, isMore: true },
] as const;

const MARKET_GROUP_OPTIONS = [
  { id: "1x2", labelKey: "matchDashboard.normal.marketGroup1x2" },
  { id: "double-chance", labelKey: "matchDashboard.normal.marketGroupDoubleChance" },
  { id: "total-1", labelKey: "matchDashboard.normal.marketGroupTotal1" },
  { id: "total-2", labelKey: "matchDashboard.normal.marketGroupTotal2" },
  { id: "team-wins", labelKey: "matchDashboard.normal.marketGroupTeamWins" },
] as const;

type MarketGroupId = (typeof MARKET_GROUP_OPTIONS)[number]["id"];
type DropdownColumnId = "x" | "12";
type MarketColumn = (typeof MARKET_COLUMNS)[number];

type MarketHeaderCellProps = {
  locale: Locale;
  col: MarketColumn;
  isOpen: boolean;
  selectedGroup: MarketGroupId;
  onToggle: (id: DropdownColumnId, rect: DOMRect) => void;
};

function MarketHeaderCell({
  locale,
  col,
  isOpen,
  onToggle,
}: MarketHeaderCellProps) {
  const pillRef = useRef<HTMLButtonElement>(null);

  return (
    <SbTooltip content={t(locale, col.tooltipKey)}>
      <span className="flex flex-col items-center justify-center text-center leading-tight">
        <span>{"labelKey" in col ? t(locale, col.labelKey) : col.label}</span>
        {col.hasDropdown ? (
          <button
            ref={pillRef}
            type="button"
            aria-label={t(locale, col.tooltipKey)}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            onClick={(e) => {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              onToggle(col.id as DropdownColumnId, rect);
            }}
            className={cn(
              "mt-0.5 inline-flex h-[0.8125rem] w-[1.0625rem] cursor-pointer items-center justify-center rounded-full transition-colors",
              isOpen
                ? "bg-sidebar-subrow-hover text-nav-mid"
                : "bg-scrollbar-thumb-hover text-text-on-nav hover:bg-sidebar-subrow-hover hover:text-nav-mid",
            )}
          >
            <IconChevronDown
              className={cn("size-3 transition-transform", isOpen && "rotate-180")}
              stroke={2.5}
              aria-hidden
            />
          </button>
        ) : null}
      </span>
    </SbTooltip>
  );
}

export function ChampionshipGroup({
  locale,
  championship,
  variant,
  pinnedEventIds = [],
  onTogglePin,
  onOpenStream,
}: ChampionshipGroupProps) {
  const [openDropdown, setOpenDropdown] = useState<{
    id: DropdownColumnId;
    top: number;
    left: number;
  } | null>(null);
  const [selectedGroups, setSelectedGroups] = useState<
    Record<DropdownColumnId, MarketGroupId>
  >({
    x: "1x2",
    "12": championship.secondaryMarketGroup ?? "double-chance",
  });
  const menuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const updateStuck = () => {
      const el = headerRef.current;
      if (!el) return;
      const computedTop = parseFloat(window.getComputedStyle(el).top) || 0;
      const rect = el.getBoundingClientRect();
      const shell = el.closest('[data-layout="sportbook-shell"]');
      const main = el.closest('[data-layout-column="main"]');
      const scrolled =
        shell instanceof HTMLElement && shell.scrollHeight > shell.clientHeight + 1
          ? shell.scrollTop > 0
          : main instanceof HTMLElement && main.scrollHeight > main.clientHeight + 1
            ? main.scrollTop > 0
            : window.scrollY > 0;
      setIsStuck(
        rect.top <= computedTop + 0.5 &&
        rect.bottom > computedTop &&
        scrolled,
      );
    };
    updateStuck();
    const shell = headerRef.current?.closest('[data-layout="sportbook-shell"]');
    const main = headerRef.current?.closest('[data-layout-column="main"]');
    window.addEventListener("scroll", updateStuck, { passive: true });
    window.addEventListener("resize", updateStuck);
    shell?.addEventListener("scroll", updateStuck, { passive: true });
    main?.addEventListener("scroll", updateStuck, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateStuck);
      window.removeEventListener("resize", updateStuck);
      shell?.removeEventListener("scroll", updateStuck);
      main?.removeEventListener("scroll", updateStuck);
    };
  }, []);

  useEffect(() => {
    if (!openDropdown) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (menuRef.current?.contains(target)) return;
      if (target?.closest("[data-ui='match-champ-markets-head']")) return;
      setOpenDropdown(null);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
      }
    };

    const handleScrollOrResize = () => {
      setOpenDropdown(null);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [openDropdown]);

  const [eventsCollapsed, setEventsCollapsed] = useState(false);

  const handleToggleDropdown = (id: DropdownColumnId, rect: DOMRect) => {
    setOpenDropdown((prev) => {
      if (prev?.id === id) return null;
      const menuWidth = 204;
      const centerX = rect.left + rect.width / 2;
      const clampedLeft = Math.max(
        8,
        Math.min(centerX - menuWidth / 2, window.innerWidth - menuWidth - 8),
      );
      return {
        id,
        top: rect.bottom + 8,
        left: clampedLeft,
      };
    });
  };
  const extendedMarkets = championship.events.some(
    (event) =>
      event.doubleChance != null || (event.extraMarketsCount ?? 0) > 0,
  );
  const columns = extendedMarkets
    ? MARKET_COLUMNS
    : MARKET_COLUMNS.slice(0, 3);
  const champName = t(locale, championship.nameKey);
  const champHref =
    buildLiveChampionshipPath(
      championship.sportId,
      { id: championship.id, slug: championship.slug },
      locale,
    ) ??
    buildLocalePath(
      locale,
      "live",
      championship.sportId,
      championship.slug ?? championship.id,
    );
  const orderedEvents =
    pinnedEventIds.length > 0
      ? [...championship.events].sort((a, b) => {
        const aPinned = pinnedEventIds.includes(a.id);
        const bPinned = pinnedEventIds.includes(b.id);
        if (aPinned === bPinned) return 0;
        return aPinned ? -1 : 1;
      })
      : championship.events;

  const resolvedVariant: ChampionshipHeaderVariant =
    variant ?? championship.headerVariant ?? (championship.hasEventsBar ? "events" : "default");
  const hasEventsBar = resolvedVariant === "events";

  const titleLeadingNode = (
    <div className="flex min-w-0 items-center gap-1.5 py-2">
      <span data-ui="match-champ-icon" className="inline-flex shrink-0">
        <SidebarSportIcon
          token={SPORT_ICON_MAP[championship.sportId] ?? "sports:1"}
          className="size-4.5 text-nav-mid"
        />
      </span>
      {championship.flagSrc ? (
        <Image
          src={championship.flagSrc}
          alt=""
          width={16}
          height={16}
          className="size-4 shrink-0 rounded-full object-cover"
        />
      ) : (
        <IconWorld className="size-4.5 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
      )}
      {championship.isTop ? (
        <span className="shrink-0 rounded-sm bg-accent-cta px-1.5 py-0.5 text-2xs font-bold leading-none text-white uppercase">
          {t(locale, "sidebar.normal.sportsMenuTop")}
        </span>
      ) : null}
      <h3
        id={`champ-${championship.id}`}
        className="m-0 min-w-0 truncate text-md text-text-primary"
      >
        <SbTooltip content={champName}>
          <Link
            href={champHref}
            className="block truncate text-md text-text-primary no-underline hover:underline"
          >
            {champName}
          </Link>
        </SbTooltip>
      </h3>
    </div>
  );

  const marketsHeaderNode = (
    <div
      className="hidden shrink-0 items-stretch text-sm font-normal text-text-primary lg:flex"
      data-ui="match-champ-markets-head"
    >
      <div
        className={cn(
          "grid w-[13.125rem] grid-cols-3 gap-1.5 py-1.5 pl-2.5",
          extendedMarkets ? "pr-2.5" : "pr-0",
        )}
      >
        {columns.slice(0, 3).map((col) => (
          <MarketHeaderCell
            key={col.id}
            locale={locale}
            col={col}
            isOpen={openDropdown?.id === col.id}
            selectedGroup={selectedGroups.x}
            onToggle={handleToggleDropdown}
          />
        ))}
      </div>
      {extendedMarkets ? (
        <>
          <div
            className={cn(
              "grid w-[13.125rem] grid-cols-3 gap-1.5 px-2.5 py-1.5",
              feedDoubleChanceGroupClassName,
            )}
          >
            {columns.slice(3, 6).map((col) => (
              <MarketHeaderCell
                key={col.id}
                locale={locale}
                col={col}
                isOpen={openDropdown?.id === col.id}
                selectedGroup={selectedGroups["12"]}
                onToggle={handleToggleDropdown}
              />
            ))}
          </div>
          {championship.hideExtraMarkets ? (
            <span className={cn("shrink-0", feedMoreMarketsWidthClassName)} aria-hidden />
          ) : (
            <SbTooltip
              content={t(locale, columns[6].tooltipKey).replace(
                "{count}",
                String(championship.extraMarketsCount ?? 7),
              )}
            >
              <a
                href={champHref}
                onClick={(e) => e.preventDefault()}
                className={cn("flex shrink-0 cursor-pointer flex-col", feedMoreMarketsWidthClassName, "items-center justify-center text-center leading-tight text-nav-mid no-underline hover:underline")}
              >
                {`+${championship.extraMarketsCount ?? 7}`}
              </a>
            </SbTooltip>
          )}
        </>
      ) : null}
    </div>
  );

  return (
    <section
      className="group/champ overflow-x-clip bg-surface-main last:overflow-clip last:rounded-b-lg"
      data-ui="match-champ"
      data-extended-markets={extendedMarkets ? "true" : "false"}
      aria-labelledby={`champ-${championship.id}`}
    >
      {championship.timeBucket ? (
        <div
          className="border-t border-border-list border-b px-3 py-1.5 text-sm text-nav-mid group-first/champ:border-t-0"
          data-ui="match-champ-time-bucket"
        >
          {championship.timeBucket}
        </div>
      ) : null}
      <header
        ref={headerRef}
        className={cn(
          "sticky top-0 z-20 transition-shadow will-change-transform lg:top-[var(--sticky-sidebar-top)]",
          hasEventsBar
            ? "flex flex-col bg-champ-head"
            : "flex h-[3.125rem] items-stretch justify-between gap-2 bg-champ-head pl-3",
          isStuck && "shadow-[var(--shadow-champ-head-stuck)]",
        )}
        data-ui="match-champ-head"
      >
        {hasEventsBar ? (
          <>
            <div className="flex h-9 cursor-pointer items-center justify-between gap-2 border-b border-border-list bg-sidebar-menu-section-band pl-3 pr-2 transition-colors hover:bg-champ-head">
              {titleLeadingNode}
              <SbTooltip
                content={t(
                  locale,
                  eventsCollapsed ? "sidebar.normal.expandSection" : "sidebar.normal.collapseSection",
                )}
                side="top"
              >
                <button
                  type="button"
                  onClick={() => setEventsCollapsed((prev) => !prev)}
                  aria-expanded={!eventsCollapsed}
                  aria-label={t(
                    locale,
                    eventsCollapsed ? "sidebar.normal.expandSection" : "sidebar.normal.collapseSection",
                  )}
                  className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-nav-mid  focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta"
                >
                  {eventsCollapsed ? (
                    <IconChevronDown className="size-4" stroke={2} aria-hidden />
                  ) : (
                    <IconChevronUp className="size-4" stroke={2} aria-hidden />
                  )}
                </button>
              </SbTooltip>
            </div>
            {!eventsCollapsed ? (
              <div
                className="flex h-[3.125rem] items-stretch justify-between gap-2 border-b border-border-list bg-surface-main pl-3"
                data-ui="match-champ-events-bar"
              >
                <span className="flex items-center text-sm text-nav-mid">
                  {t(locale, "sidebar.normal.sportsEventsLabel")}
                </span>
                {marketsHeaderNode}
              </div>
            ) : null}
          </>
        ) : (
          <>
            {titleLeadingNode}
            {marketsHeaderNode}
          </>
        )}
      </header>
      {openDropdown && typeof document !== "undefined"
        ? createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={t(
              locale,
              openDropdown.id === "x"
                ? "matchDashboard.normal.marketXTooltip"
                : "matchDashboard.normal.market12Tooltip",
            )}
            data-ui="match-champ-market-dropdown"
            style={{
              top: `${openDropdown.top}px`,
              left: `${openDropdown.left}px`,
            }}
            className="fixed z-40 w-[12.75rem] rounded-lg border border-border-list bg-surface-main shadow-lg"
          >
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute -top-[0.3125rem] left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-l border-t border-border-list",
                selectedGroups[openDropdown.id] === MARKET_GROUP_OPTIONS[0].id
                  ? "bg-sidebar-menu-section-band"
                  : "bg-surface-main",
              )}
            />
            <ul className="relative m-0 list-none overflow-hidden rounded-lg p-0">
              {MARKET_GROUP_OPTIONS.map((option) => {
                const isSelected = selectedGroups[openDropdown.id] === option.id;
                return (
                  <li
                    key={option.id}
                    className="border-b border-border-list last:border-b-0"
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setSelectedGroups((prev) => ({
                          ...prev,
                          [openDropdown.id]: option.id,
                        }));
                        setOpenDropdown(null);
                      }}
                      className={cn(
                        "w-full cursor-pointer px-3 py-2 text-left text-md text-nav-mid transition-colors",
                        isSelected
                          ? "bg-sidebar-menu-section-band"
                          : "bg-surface-main hover:bg-sidebar-menu-section-band",
                      )}
                    >
                      {t(locale, option.labelKey)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body,
        )
        : null}
      <SmoothCollapse open={!hasEventsBar || !eventsCollapsed}>
        {championship.dateLabel ? (
          <div
            className="border-b border-border-list bg-sidebar-menu-section-band px-3 py-1 text-sm text-nav-mid"
            data-ui="match-champ-date-label"
          >
            {championship.dateLabel}
          </div>
        ) : null}
        <ul className="m-0 list-none p-0">
          {orderedEvents.map((event) => (
            <li key={event.id} className="last:[&_[data-ui=match-row]]:border-b-0">
              <EventRow
                locale={locale}
                event={event}
                champHref={champHref}
                showBetConstructor={
                  event.betConstructor ?? championship.sportId === "football"
                }
                isPinned={pinnedEventIds.includes(event.id)}
                onTogglePin={onTogglePin}
                onOpenStream={onOpenStream}
              />
            </li>
          ))}
        </ul>
      </SmoothCollapse>
    </section>
  );
}