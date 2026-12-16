"use client";

import { IconChevronDown, IconCricket, IconStar, IconStarFilled } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type {
  Locale,
  SportMenuMatchNode,
  SportMenuNode,
  SportsMenuFeed,
  SportsMenuNamedSection,
} from "@/types/sportbook";
import { useId, useState } from "react";

type LeftSidebarSportsTreeProps = {
  locale: Locale;
  menu: SportsMenuFeed;
};

const sportsMenuSectionHeaderClass = cn(
  "m-0 border-t border-border-list bg-sidebar-menu-section-band",
  "px-3 py-1.5 text-md font-normal text-sidebar-menu-section-label",
);

const sportSubLinkClass = cn(
  "block w-full rounded-sm border-0 text-left text-xs font-medium uppercase",
  "p-1 text-sidebar-sport-sublink-text bg-sidebar-sport-sublink-bg",
  "hover:bg-sidebar-sport-sublink-bg-hover",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid",
);

function nodeHasActiveMatch(node: SportMenuNode, pathname: string): boolean {
  if (node.matches?.some((m) => pathname === `/en/live/${m.id}`)) {
    return true;
  }
  return node.children?.some((c) => nodeHasActiveMatch(c, pathname)) ?? false;
}

function SportRowAngleIcon({
  expanded,
  className,
}: {
  expanded: boolean;
  className?: string;
}) {
  return (
    <IconChevronDown
      className={cn(
        "size-4 shrink-0 transition-transform",
        className ?? "text-text-primary",
        expanded && "rotate-180",
      )}
      stroke={2}
      aria-hidden
    />
  );
}

function SportChampionshipMatchCard({
  locale,
  match,
}: {
  locale: Locale;
  match: SportMenuMatchNode;
}) {
  const pathname = usePathname();
  const [starred, setStarred] = useState(false);
  const [subGamesOpen, setSubGamesOpen] = useState(false);
  const subGamesLabel = t(locale, "sidebar.normal.showSubGames");
  const matchTitle = `${t(locale, match.titleKey)}. ${t(locale, match.homeNameKey)} — ${t(locale, match.awayNameKey)}`;
  const matchHref = `/en/live/${match.id}`;
  const isActive = pathname === matchHref;

  return (
    <div className="flex flex-col">
      <div
        data-ui="sidebar-champ-match-card"
        className={cn(
          "relative flex cursor-pointer flex-col gap-1 border-b border-border-list p-2 transition-colors",
          isActive
            ? "bg-deck-match-link-active"
            : "bg-sidebar-surface hover:bg-sidebar-row-hover",
        )}
      >
        <Link
          href={matchHref}
          title={matchTitle}
          aria-label={matchTitle}
          aria-current={isActive ? "page" : undefined}
          className="absolute inset-0 z-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid"
        />
        <div className="pointer-events-none relative z-10 flex items-center gap-1.5">
          <SidebarSportIcon
            token={match.sportIconToken}
            className="size-4 shrink-0 text-nav-mid"
          />
          <span className="min-w-0 flex-1 truncate text-sm text-nav-mid">
            {t(locale, match.titleKey)}
          </span>
          <SbTooltip
            content={t(locale, "sidebar.normal.addToFavorites")}
            side="top"
            align="end"
          >
            <button
              type="button"
              aria-label={t(locale, "sidebar.normal.addToFavorites")}
              aria-pressed={starred}
              className="pointer-events-auto cursor-pointer border-0 bg-transparent p-0 text-accent-cta hover:opacity-80"
              onClick={() => setStarred((s) => !s)}
            >
              {starred ? (
                <IconStarFilled className="size-4 shrink-0" aria-hidden />
              ) : (
                <IconStar className="size-4 shrink-0" stroke={1.75} aria-hidden />
              )}
            </button>
          </SbTooltip>
        </div>
        <div className="pointer-events-none relative z-10 flex items-center gap-1.5 text-sm text-text-primary">
          <SidebarSportIcon token={match.homeFlagToken} className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">
            {t(locale, match.homeNameKey)}
          </span>
          {match.battingSide === "home" ? (
            <IconCricket className="size-3.5 shrink-0 text-text-primary" stroke={1.75} aria-hidden />
          ) : null}
          {match.homeScore ? (
            <span className="font-semibold tabular-nums">{match.homeScore}</span>
          ) : null}
        </div>
        <div className="pointer-events-none relative z-10 flex items-center gap-1.5 text-sm text-text-primary">
          <SidebarSportIcon token={match.awayFlagToken} className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">
            {t(locale, match.awayNameKey)}
          </span>
          {match.battingSide === "away" ? (
            <IconCricket className="size-3.5 shrink-0 text-text-primary" stroke={1.75} aria-hidden />
          ) : null}
          {match.awayScore ? (
            <span className="font-semibold tabular-nums">{match.awayScore}</span>
          ) : null}
        </div>
        <div className="pointer-events-none relative z-10 flex items-center justify-between gap-1 text-sm text-accent-cta">
          <span className="min-w-0 truncate">{t(locale, match.statusKey)}</span>
          <SbTooltip content={subGamesLabel} side="top" align="end">
            <button
              type="button"
              aria-expanded={subGamesOpen}
              aria-label={subGamesLabel}
              className="pointer-events-auto cursor-pointer border-0 bg-transparent p-0 text-nav-mid hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
              onClick={() => setSubGamesOpen((o) => !o)}
            >
              <IconChevronDown
                className={cn(
                  "size-3.5 shrink-0 transition-transform",
                  subGamesOpen && "rotate-180",
                )}
                stroke={2}
                aria-hidden
              />
            </button>
          </SbTooltip>
        </div>
      </div>
      {subGamesOpen ? (
        <ul
          data-ui="sidebar-match-subgames"
          className="m-0 list-none bg-sidebar-surface p-0"
        >
          {[
            { key: "sidebar.normal.quickEvents", href: `${matchHref}?view=quick` },
            { key: "sidebar.normal.stats", href: `/en/statistic/${match.id}` },
          ].map((sub) => (
            <li
              key={sub.key}
              className="border-b border-border-list border-l-2 border-l-accent-cta"
            >
              <Link
                href={sub.href}
                className="block w-full py-1 px-2.5 text-left text-sm text-text-primary no-underline hover:text-nav-mid hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid"
              >
                {t(locale, sub.key)}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function SportChampionshipRow({
  locale,
  child,
  selected,
  collapseAllCount,
  onSelect,
}: {
  locale: Locale;
  child: SportMenuNode;
  selected: boolean;
  collapseAllCount: number;
  onSelect: () => void;
}) {
  const pathname = usePathname();
  const hasActiveMatch = nodeHasActiveMatch(child, pathname);
  const isSelected = selected || hasActiveMatch;
  const [expandedAtCount, setExpandedAtCount] = useState<number | null>(
    hasActiveMatch ? collapseAllCount : null,
  );
  const expanded = expandedAtCount === collapseAllCount;
  const toggleExpanded = () =>
    setExpandedAtCount((prev) =>
      prev === collapseAllCount ? null : collapseAllCount,
    );

  return (
    <li data-champ-id={child.id} className="flex flex-col">
      <div
        className={cn(
          "flex min-h-8 items-stretch border-b border-border-list",
          isSelected ? "bg-sidebar-subrow-active" : "bg-sidebar-row-active",
        )}
      >
        <button
          type="button"
          aria-current={isSelected ? "page" : undefined}
          className={cn(
            "flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent py-1.5 px-2 text-left text-md leading-snug",
            isSelected
              ? "text-text-on-nav"
              : "text-text-primary hover:bg-sidebar-subrow-hover",
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid",
          )}
          onClick={onSelect}
        >
          <SidebarSportIcon
            token={child.iconToken}
            className={cn(
              "size-4.5 shrink-0",
              isSelected ? "text-text-on-nav" : "text-nav-mid",
            )}
          />
          <span className="min-w-0 flex-1 font-normal">
            {t(locale, child.labelKey)}
            {child.eventCount != null ? (
              <span className={isSelected ? "text-text-on-nav" : "text-text-primary"}>
                {" "}
                ({child.eventCount})
              </span>
            ) : null}
          </span>
        </button>
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={t(
            locale,
            expanded ? "sidebar.normal.collapseSection" : "sidebar.normal.expandSection",
          )}
          className={cn(
            "flex w-8 shrink-0 cursor-pointer items-center justify-center border-0 border-l bg-transparent",
            isSelected
              ? "border-white/25 text-text-on-nav"
              : "border-border-list text-text-primary hover:bg-sidebar-subrow-hover",
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid",
          )}
          onClick={(e) => {
            e.stopPropagation();
            toggleExpanded();
          }}
        >
          <SportRowAngleIcon
            expanded={expanded}
            className={isSelected ? "text-text-on-nav" : undefined}
          />
        </button>
      </div>
      {expanded && child.matches && child.matches.length > 0 ? (
        <div className="flex flex-col">
          {child.matches.map((match) => (
            <SportChampionshipMatchCard key={match.id} locale={locale} match={match} />
          ))}
        </div>
      ) : null}
    </li>
  );
}

function SportMenuRow({
  locale,
  item,
  selectedSportId,
  onSelectSport,
  rowTone = "default",
}: {
  locale: Locale;
  item: SportMenuNode;
  selectedSportId: string;
  onSelectSport: (id: string) => void;
  rowTone?: "default" | "play1x";
}) {
  const pathname = usePathname();
  const hasActiveMatch = nodeHasActiveMatch(item, pathname);
  const selected = selectedSportId === item.id || hasActiveMatch;
  const labelTone = selected
    ? "text-text-on-nav"
    : rowTone === "play1x"
      ? "text-sidebar-menu-section-label"
      : "text-text-primary";
  const iconTone = selected
    ? "text-text-on-nav"
    : rowTone === "play1x"
      ? "text-sidebar-menu-section-label"
      : "text-nav-mid";
  const { collapseAllCount } = useSportsNav();
  const panelId = useId();
  const [expandedAtCount, setExpandedAtCount] = useState<number | null>(
    hasActiveMatch ? collapseAllCount : null,
  );
  const expanded = expandedAtCount === collapseAllCount;
  const toggleExpanded = () =>
    setExpandedAtCount((prev) =>
      prev === collapseAllCount ? null : collapseAllCount,
    );
  const maximizeLabel = expanded
    ? t(locale, "sidebar.normal.collapseSection")
    : t(locale, "sidebar.normal.expandSection");
  const subLinks = item.subLinks;
  const children = item.children;

  return (
    <li data-sport-id={item.id}>
      <div className="flex min-h-7 items-stretch border-b border-border-list">
        <button
          type="button"
          className={cn(
            "flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 py-1.5 px-2 text-left text-md",
            labelTone,
            selected
              ? "bg-nav-mid"
              : "bg-sidebar-surface hover:bg-sidebar-row-active",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid",
          )}
          aria-current={selected ? "page" : undefined}
          onClick={() => onSelectSport(item.id)}
        >
          <SidebarSportIcon
            token={item.iconToken}
            className={cn("h-5 w-5 shrink-0", iconTone)}
          />
          <span className="min-w-0 flex-1 truncate font-normal">
            {t(locale, item.labelKey)}
            {item.eventCount != null ? (
              <span className={labelTone} data-ui="sport-row-count">
                {" "}
                ({item.eventCount})
              </span>
            ) : null}
          </span>
        </button>
        <SbTooltip content={maximizeLabel} side="auto" align="end">
          <button
            type="button"
            className={cn(
              "flex w-8 shrink-0 cursor-pointer items-center justify-center border-0 border-l",
              selected
                ? "border-white/20 bg-nav-mid text-text-on-nav hover:bg-primary-emphasis"
                : cn(
                  "border-border-list bg-sidebar-surface hover:bg-sidebar-row-active",
                  rowTone === "play1x"
                    ? "text-sidebar-menu-section-label"
                    : "text-nav-mid hover:text-text-primary",
                ),
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid",
            )}
            aria-expanded={expanded}
            aria-controls={panelId}
            aria-label={maximizeLabel}
            onClick={(e) => {
              e.stopPropagation();
              toggleExpanded();
            }}
          >
            <SportRowAngleIcon
              expanded={expanded}
              className={
                selected
                  ? "text-text-on-nav"
                  : rowTone === "play1x"
                    ? "text-sidebar-menu-section-label"
                    : undefined
              }
            />
          </button>
        </SbTooltip>
      </div>
      {expanded && ((children && children.length > 0) || (subLinks && subLinks.length > 0)) ? (
        <ul
          id={panelId}
          className="m-0 list-none p-0"
          data-ui="sport-row-sublinks"
        >
          {children?.map((child) => (
            <SportChampionshipRow
              key={child.id}
              locale={locale}
              child={child}
              selected={selectedSportId === child.id}
              collapseAllCount={collapseAllCount}
              onSelect={() => onSelectSport(child.id)}
            />
          ))}
          {subLinks?.map((link) => (
            <li key={link.id} className="border-b border-border-list p-1 px-2">
              <a href={link.href} className={sportSubLinkClass}>
                {t(locale, link.labelKey)}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function SportsMenuBand({
  locale,
  sectionId,
  titleKey,
  items,
  selectedSportId,
  onSelectSport,
  rowTone = "default",
  headerDataUi,
  listClassName,
}: {
  locale: Locale;
  sectionId: string;
  titleKey: string;
  items: SportMenuNode[];
  selectedSportId: string;
  onSelectSport: (id: string) => void;
  rowTone?: "default" | "play1x";
  headerDataUi: string;
  listClassName?: string;
}) {
  if (items.length === 0) {
    return null;
  }

  const headerClass =
    sectionId === "top"
      ? cn(
        "m-0 bg-sidebar-menu-section-band px-3 pt-2 pb-1",
        "text-md font-normal text-sidebar-menu-section-label",
      )
      : sportsMenuSectionHeaderClass;

  return (
    <section data-ui="sports-menu-section" data-section-id={sectionId}>
      <p className={headerClass} data-ui={headerDataUi}>
        {t(locale, titleKey)}
      </p>
      <SportsMenuSectionList
        locale={locale}
        items={items}
        selectedSportId={selectedSportId}
        onSelectSport={onSelectSport}
        listClassName={listClassName}
        rowTone={rowTone}
      />
    </section>
  );
}

function SportsMenuSectionList({
  locale,
  items,
  selectedSportId,
  onSelectSport,
  listClassName,
  rowTone = "default",
}: {
  locale: Locale;
  items: SportMenuNode[];
  selectedSportId: string;
  onSelectSport: (id: string) => void;
  listClassName?: string;
  rowTone?: "default" | "play1x";
}) {
  return (
    <ul className={cn("m-0 list-none p-0", listClassName)}>
      {items.map((item) => (
        <SportMenuRow
          key={item.id}
          locale={locale}
          item={item}
          selectedSportId={selectedSportId}
          onSelectSport={onSelectSport}
          rowTone={rowTone}
        />
      ))}
    </ul>
  );
}

export function LeftSidebarSportsTree({
  locale,
  menu,
}: LeftSidebarSportsTreeProps) {
  const { selectedSportId, setSelectedSportId } = useSportsNav();

  return (
    <nav
      data-region="left-sidebar-sports-tree"
      aria-label={t(locale, "nav.normal.sports")}
      className="flex-1 bg-sidebar-surface"
    >
      <div className="pb-1">
        <SportsMenuBand
          locale={locale}
          sectionId="top"
          titleKey="sidebar.normal.sportsMenuTop"
          items={menu.top}
          selectedSportId={selectedSportId}
          onSelectSport={setSelectedSportId}
          headerDataUi="sports-menu-section-top"
          listClassName="border-t border-border-list"
        />
        <SportsMenuBand
          locale={locale}
          sectionId="categories-az"
          titleKey="sidebar.normal.sportsMenuCategoriesAtoZ"
          items={menu.categoriesAz}
          selectedSportId={selectedSportId}
          onSelectSport={setSelectedSportId}
          headerDataUi="sports-menu-section-atoz"
        />
        {menu.play1x.length > 0 ? (
          <SportsMenuBand
            locale={locale}
            sectionId="play1x"
            titleKey="sidebar.normal.sportsMenu1xPlay"
            items={menu.play1x}
            selectedSportId={selectedSportId}
            onSelectSport={setSelectedSportId}
            headerDataUi="sports-menu-section-1xplay"
            rowTone="play1x"
          />
        ) : null}
        {menu.additionalSections.map((section: SportsMenuNamedSection) => (
          <SportsMenuBand
            key={section.id}
            locale={locale}
            sectionId={section.id}
            titleKey={section.titleKey}
            items={section.items}
            selectedSportId={selectedSportId}
            onSelectSport={setSelectedSportId}
            headerDataUi={`sports-menu-section-${section.id}`}
          />
        ))}
      </div>
    </nav>
  );
}