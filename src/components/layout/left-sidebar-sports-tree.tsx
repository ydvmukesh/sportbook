"use client";

import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportMenuNode, SportsMenuFeed } from "@/types/sportbook";
import { useId, useState } from "react";

type LeftSidebarSportsTreeProps = {
  locale: Locale;
  menu: SportsMenuFeed;
};

function SportRowAngleIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      viewBox="0 0 32 19"
      className={`h-2 w-2.5 shrink-0 text-text-primary transition-transform ${expanded ? "rotate-180" : ""}`}
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M15.2 18.6.4 4c-.5-.5-.5-1.1 0-1.6l1.9-2c.5-.5 1.3-.5 1.7 0l12 11.8L28 .4c.4-.5 1.2-.5 1.7 0l2 2c.4.5.4 1 0 1.6L17 18.6c-.5.5-1.3.5-1.7 0Z"
      />
    </svg>
  );
}

function SportMenuRow({
  locale,
  item,
  selected,
  onSelect,
}: {
  locale: Locale;
  item: SportMenuNode;
  selected: boolean;
  onSelect: () => void;
}) {
  const panelId = useId();
  const [expanded, setExpanded] = useState(false);
  const maximizeLabel = expanded
    ? t(locale, "sidebar.collapseSection")
    : t(locale, "sidebar.expandSection");

  return (
    <li data-sport-id={item.id}>
      <div className="flex min-h-7 items-stretch border-b border-border-list">
        <button
          type="button"
          className={cn(
            "flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 py-1.5 px-2 text-left text-md text-text-primary",
            selected
              ? "bg-sidebar-row-active"
              : "bg-sidebar-surface hover:bg-sidebar-row-hover",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid",
          )}
          aria-current={selected ? "page" : undefined}
          onClick={onSelect}
        >
          <SidebarSportIcon
            token={item.iconToken}
            className="h-5 w-5 shrink-0 text-nav-mid"
          />
          <span className="min-w-0 flex-1 truncate font-normal">
            {t(locale, item.labelKey)}
            {item.eventCount != null ? (
              <span className="text-text-primary" data-ui="sport-row-count">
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
              "flex w-8 shrink-0 cursor-pointer items-center justify-center border-0 border-l border-border-list",
              "bg-sidebar-surface text-nav-mid hover:bg-sidebar-row-hover hover:text-text-primary",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid",
            )}
            aria-expanded={expanded}
            aria-controls={panelId}
            aria-label={maximizeLabel}
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((open) => !open);
            }}
          >
            <SportRowAngleIcon expanded={expanded} />
          </button>
        </SbTooltip>
      </div>
      {expanded && item.children && item.children.length > 0 ? (
        <ul
          id={panelId}
          className="mx-2 mt-1 list-none rounded-sm bg-[color-mix(in_srgb,var(--color-sidebar-surface)_88%,white)] p-1 px-2"
        >
          {item.children.map((child) => (
            <li key={child.id}>
              <span className="block py-1 text-xs text-text-primary">
                {t(locale, child.labelKey)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function SportsMenuSectionList({
  locale,
  items,
  selectedSportId,
  onSelectSport,
  listClassName,
}: {
  locale: Locale;
  items: SportMenuNode[];
  selectedSportId: string;
  onSelectSport: (id: string) => void;
  listClassName?: string;
}) {
  return (
    <ul className={cn("m-0 list-none p-0", listClassName)}>
      {items.map((item) => (
        <SportMenuRow
          key={item.id}
          locale={locale}
          item={item}
          selected={selectedSportId === item.id}
          onSelect={() => onSelectSport(item.id)}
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
      aria-label={t(locale, "nav.sports")}
      className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-sidebar-surface"
    >
      <div className="pb-1">
        <p
          className={cn(
            "m-0 bg-sidebar-menu-section-band px-3 pt-2 pb-1",
            "text-md font-normal text-sidebar-menu-section-label",
          )}
          data-ui="sports-menu-section-top"
        >
          {t(locale, "sidebar.sportsMenuTop")}
        </p>
        <SportsMenuSectionList
          locale={locale}
          items={menu.top}
          selectedSportId={selectedSportId}
          onSelectSport={setSelectedSportId}
          listClassName="border-t border-border-list"
        />
        <p
          className={cn(
            "m-0 border-y border-border-list bg-sidebar-menu-section-band",
            "px-3 py-1.5 text-md font-normal text-sidebar-menu-section-label",
          )}
          data-ui="sports-menu-section-atoz"
        >
          {t(locale, "sidebar.sportsMenuCategoriesAtoZ")}
        </p>
        <SportsMenuSectionList
          locale={locale}
          items={menu.categoriesAz}
          selectedSportId={selectedSportId}
          onSelectSport={setSelectedSportId}
        />
      </div>
    </nav>
  );
}