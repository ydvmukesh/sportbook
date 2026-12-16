"use client";

import { IconChevronDown } from "@tabler/icons-react";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { nodeHasActiveMatch } from "@/components/layout/sport-championship-match-card";
import { SportChampionshipRow } from "@/components/layout/sport-championship-row";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type {
  Locale,
  SportMenuNode,
  SportsMenuFeed,
  SportsMenuNamedSection,
} from "@/types/sportbook";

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
  const {
    expandedIds,
    collapsedActiveIds,
    collapsedAllPath,
    liveCoverage,
    toggleExpandedId,
  } = useSportsNav();
  const panelId = useId();
  const nodeKey = `sport:${item.id}`;
  const expanded =
    expandedIds.has(nodeKey) ||
    (hasActiveMatch &&
      collapsedAllPath !== pathname &&
      !collapsedActiveIds.has(nodeKey));
  const maximizeLabel = expanded
    ? t(locale, "sidebar.normal.collapseSection")
    : t(locale, "sidebar.normal.expandSection");
  const subLinks = item.subLinks;
  const children =
    liveCoverage === "stream"
      ? item.children?.filter((c) => c.matches?.some((m) => m.hasStream === true))
      : item.children;
  const hasDropdown =
    (children != null && children.length > 0) ||
    (subLinks != null && subLinks.length > 0);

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
        {hasDropdown ? (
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
                toggleExpandedId(nodeKey, expanded);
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
        ) : null}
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
              node={child}
              selected={selectedSportId === child.id}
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

function filterMenuByStream(items: SportMenuNode[]): SportMenuNode[] {
  return items.filter((item) =>
    item.children?.some((c) => c.matches?.some((m) => m.hasStream === true)),
  );
}

export function LeftSidebarSportsTree({
  locale,
  menu,
}: LeftSidebarSportsTreeProps) {
  const { selectedSportId, setSelectedSportId, liveCoverage } = useSportsNav();
  const topItems = liveCoverage === "stream" ? filterMenuByStream(menu.top) : menu.top;
  const azItems =
    liveCoverage === "stream"
      ? filterMenuByStream(menu.categoriesAz)
      : menu.categoriesAz;
  const play1xItems =
    liveCoverage === "stream" ? filterMenuByStream(menu.play1x) : menu.play1x;
  const extraSections =
    liveCoverage === "stream"
      ? menu.additionalSections
          .map((s) => ({ ...s, items: filterMenuByStream(s.items) }))
          .filter((s) => s.items.length > 0)
      : menu.additionalSections;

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
          items={topItems}
          selectedSportId={selectedSportId}
          onSelectSport={setSelectedSportId}
          headerDataUi="sports-menu-section-top"
          listClassName="border-t border-border-list"
        />
        <SportsMenuBand
          locale={locale}
          sectionId="categories-az"
          titleKey="sidebar.normal.sportsMenuCategoriesAtoZ"
          items={azItems}
          selectedSportId={selectedSportId}
          onSelectSport={setSelectedSportId}
          headerDataUi="sports-menu-section-atoz"
        />
        {play1xItems.length > 0 ? (
          <SportsMenuBand
            locale={locale}
            sectionId="play1x"
            titleKey="sidebar.normal.sportsMenu1xPlay"
            items={play1xItems}
            selectedSportId={selectedSportId}
            onSelectSport={setSelectedSportId}
            headerDataUi="sports-menu-section-1xplay"
            rowTone="play1x"
          />
        ) : null}
        {extraSections.map((section: SportsMenuNamedSection) => (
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
