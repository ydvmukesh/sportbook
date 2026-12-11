"use client";

import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportMenuNode } from "@/types/sportbook";
import { useId, useState } from "react";

type LeftSidebarSportsTreeProps = {
  locale: Locale;
  items: SportMenuNode[];
};

function SportRowAngleIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      viewBox="0 0 32 19"
      className={`h-2 w-3 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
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
    <li data-sb-sport-id={item.id}>
      <div className="flex items-stretch border-b border-sb-border-list">
        <button
          type="button"
          className={cn(
            "flex min-w-0 flex-1 cursor-pointer items-center gap-sb-2 border-0 p-sb-2 px-sb-3 text-left text-sb-sm text-sb-text-primary",
            selected
              ? "bg-sb-sidebar-row-active"
              : "bg-sb-sidebar-surface hover:bg-sb-sidebar-row-hover",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sb-nav-mid",
          )}
          aria-current={selected ? "page" : undefined}
          onClick={onSelect}
        >
          <SidebarSportIcon
            token={item.iconToken}
            className="h-5 w-5 shrink-0 text-sb-nav-mid"
          />
          <span className="min-w-0 flex-1 truncate font-normal">
            {t(locale, item.labelKey)}
            {item.eventCount != null ? (
              <span className="text-sb-text-muted" data-sb="sport-row-count">
                {" "}
                ({item.eventCount})
              </span>
            ) : null}
          </span>
        </button>
        <SbTooltip content={maximizeLabel} side="left">
          <button
            type="button"
            className={cn(
              "flex w-8 shrink-0 cursor-pointer items-center justify-center border-0 border-l border-sb-border-list",
              "bg-sb-sidebar-surface text-sb-text-muted hover:bg-sb-sidebar-row-hover hover:text-sb-text-primary",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sb-nav-mid",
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
          className="mx-sb-2 mt-sb-1 list-none rounded-sb-sm bg-[color-mix(in_srgb,var(--sb-color-sidebar-surface)_88%,white)] p-sb-1 px-sb-2"
        >
          {item.children.map((child) => (
            <li key={child.id}>
              <span className="block py-sb-1 text-sb-xs text-sb-text-primary">
                {t(locale, child.labelKey)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function LeftSidebarSportsTree({
  locale,
  items,
}: LeftSidebarSportsTreeProps) {
  const { selectedSportId, setSelectedSportId } = useSportsNav();

  const visibleItems = items.filter((item) => item.id !== "live");

  return (
    <nav
      data-sb-region="left-sidebar-sports-tree"
      aria-label={t(locale, "nav.sports")}
      className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-sb-sidebar-surface"
    >
      <div className="pb-sb-1">
        <p className="m-0 px-sb-3 pt-sb-2 pb-sb-1 text-sb-xs font-normal text-sb-nav-mid/70">
          {t(locale, "sidebar.sportsMenuTop")}
        </p>
        <ul className="m-0 list-none border-t border-sb-border-list p-0">
          {visibleItems.map((item) => (
            <SportMenuRow
              key={item.id}
              locale={locale}
              item={item}
              selected={selectedSportId === item.id}
              onSelect={() => setSelectedSportId(item.id)}
            />
          ))}
        </ul>
      </div>
    </nav>
  );
}