"use client";

import { IconChevronDown } from "@tabler/icons-react";
import Link from "next/link";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { SportChampionshipMatchCard } from "@/components/layout/left-sidebar/sport-championship-match-card";
import { sportNodeHasActiveMatch } from "@/lib/sports-menu-tree";
import { buildLiveChampionshipPath } from "@/lib/sports-route";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportMenuNode } from "@/types/sportbook";

type SportChampionshipRowProps = {
  locale: Locale;
  sportId?: string;
  node: SportMenuNode;
  selected: boolean;
  onSelect: () => void;
};

/** Reusable expandable child row for `SportMenuNode.children` (championships / leagues / 1xPlay tables). */
export function SportChampionshipRow({
  locale,
  sportId,
  node,
  selected,
  onSelect,
}: SportChampionshipRowProps) {
  const {
    pathname,
    expandedIds,
    collapsedActiveIds,
    collapsedAllPath,
    liveCoverage,
    menuMode,
    selectedSportId,
    setSelectedSportId,
    toggleExpandedId,
  } = useSportsNav();
  const nodeKey = `champ:${node.id}`;
  const hasActiveMatch = sportNodeHasActiveMatch(node, pathname);
  const isSelected = selected || hasActiveMatch;
  const visibleMatches =
    liveCoverage === "stream"
      ? node.matches?.filter((m) => m.hasStream === true)
      : node.matches;
  const hasMatches = visibleMatches != null && visibleMatches.length > 0;
  const hasChildren = node.children != null && node.children.length > 0;
  const hasExpandableContent = hasMatches || hasChildren;
  const expanded =
    expandedIds.has(nodeKey) ||
    (hasActiveMatch &&
      collapsedAllPath !== pathname &&
      !collapsedActiveIds.has(nodeKey));
  const champHref =
    !hasChildren && sportId && menuMode === "live"
      ? buildLiveChampionshipPath(sportId, { id: node.id, slug: node.id }, locale)
      : null;

  const rowClassName = cn(
    "flex min-w-0 flex-1 cursor-pointer items-center gap-1 border-0 bg-transparent py-1.5 px-2 text-left text-md leading-snug no-underline",
    isSelected
      ? "text-text-on-nav"
      : "text-text-primary hover:bg-sidebar-subrow-hover",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid",
  );

  const rowContent = (
    <>
      <SidebarSportIcon
        token={node.iconToken}
        className={cn(
          "size-4.5 shrink-0",
          isSelected ? "text-text-on-nav" : "text-nav-mid",
        )}
      />
      <span className="min-w-0 flex-1 font-normal">
        {t(locale, node.labelKey)}
        {node.eventCount != null ? (
          <span className={isSelected ? "text-text-on-nav" : "text-text-primary"}>
            {" "}
            ({node.eventCount})
          </span>
        ) : null}
      </span>
    </>
  );

  return (
    <li data-champ-id={node.id} className="flex flex-col">
      <div
        className={cn(
          "flex min-h-8 items-stretch border-b border-border-list",
          isSelected ? "bg-sidebar-subrow-active" : "bg-sidebar-row-active",
        )}
      >
        {champHref ? (
          <Link
            href={champHref}
            aria-current={isSelected ? "page" : undefined}
            className={rowClassName}
          >
            {rowContent}
          </Link>
        ) : (
          <button
            type="button"
            aria-current={isSelected ? "page" : undefined}
            className={rowClassName}
            onClick={() => {
              if (hasChildren) {
                toggleExpandedId(nodeKey, expanded);
              } else {
                onSelect();
              }
            }}
          >
            {rowContent}
          </button>
        )}
        {hasExpandableContent ? (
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
                ? "border-nav-chrome-fg/25 text-text-on-nav"
                : "border-border-list text-text-primary hover:bg-sidebar-subrow-hover",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid",
            )}
            onClick={(e) => {
              e.stopPropagation();
              toggleExpandedId(nodeKey, expanded);
            }}
          >
            <IconChevronDown
              className={cn(
                "size-4 shrink-0 transition-transform",
                isSelected ? "text-text-on-nav" : "text-text-primary",
                expanded && "rotate-180",
              )}
              stroke={2}
              aria-hidden
            />
          </button>
        ) : null}
      </div>
      {expanded && hasChildren ? (
        <ul className="m-0 list-none p-0">
          {node.children!.map((child) => (
            <SportChampionshipRow
              key={child.id}
              locale={locale}
              sportId={sportId}
              node={child}
              selected={selectedSportId === child.id}
              onSelect={() => setSelectedSportId(child.id)}
            />
          ))}
        </ul>
      ) : null}
      {expanded && visibleMatches && visibleMatches.length > 0 ? (
        <div className="flex flex-col">
          {visibleMatches.map((match) => (
            <SportChampionshipMatchCard
              key={match.id}
              locale={locale}
              match={match}
            />
          ))}
        </div>
      ) : null}
    </li>
  );
}
