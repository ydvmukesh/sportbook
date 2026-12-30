"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { CompactMatchCard } from "@/components/ui/compact-match-card";
import { SbScrollArea } from "@/components/ui/sb-scroll-area";
import {
  TOOLBAR_DROPDOWN_MIN_HEIGHT_REM,
  TOOLBAR_DROPDOWN_VIEWPORT_MARGIN_REM,
  TOOLBAR_MAIN_TOP_INSET_REM,
  getRootFontSizePx,
} from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { buildLocalePath } from "@/lib/locale";
import { buildLiveChampionshipPath, buildLiveSportPath } from "@/lib/sports-route";
import type { Locale, SportMenuNode } from "@/types/sportbook";

const FLYOUT_MAX_REM = 22;

function resolveFlagSrc(token: string | undefined): string | undefined {
  if (!token) return undefined;
  if (token === "flag:in") return "/assets/ui/flag-in.svg";
  return undefined;
}

export type ToolbarNestedFlyoutProps = {
  locale: Locale;
  node: SportMenuNode;
  anchorRowEl: HTMLElement | null;
  starredEventIds: string[];
  onToggleStar: (eventId: string) => void;
  onSelectSport: (sportId: string) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
};

/**
 * Recursive left-cascading flyout (`right-full mr-0.5`, `13.625rem` / `218px`)
 * supporting arbitrary Sport -> Country -> Sub-league -> Matches nesting.
 */
export function ToolbarNestedFlyout({
  locale,
  node,
  anchorRowEl,
  starredEventIds,
  onToggleStar,
  onSelectSport,
  onMouseEnter,
  onMouseLeave,
}: ToolbarNestedFlyoutProps) {
  const [hoveredChildId, setHoveredChildId] = useState<string | null>(null);
  const [hoveredChildRowEl, setHoveredChildRowEl] =
    useState<HTMLElement | null>(null);
  const [topRem, setTopRem] = useState(0);
  const [maxHeightRem, setMaxHeightRem] = useState(FLYOUT_MAX_REM);
  const flyoutRef = useRef<HTMLDivElement | null>(null);

  const children = node.children ?? [];
  const matches = node.matches ?? [];
  const hasChildren = children.length > 0;
  const hasMatches = !hasChildren && matches.length > 0;

  const activeChild = hasChildren
    ? children.find((c) => c.id === hoveredChildId) ?? null
    : null;

  useLayoutEffect(() => {
    const flyout = flyoutRef.current;
    const parent = flyout?.parentElement;
    if (!flyout || !parent || !anchorRowEl) return;

    const rootPx = getRootFontSizePx();
    const viewportMarginPx = TOOLBAR_DROPDOWN_VIEWPORT_MARGIN_REM * rootPx;
    const mainTopInsetPx = TOOLBAR_MAIN_TOP_INSET_REM * rootPx;

    const parentRect = parent.getBoundingClientRect();
    const rowRect = anchorRowEl.getBoundingClientRect();
    const mainRect = parent
      .closest('[data-layout-column="main"]')
      ?.getBoundingClientRect();

    const topBoundPx = Math.max(
      viewportMarginPx,
      (mainRect?.top ?? 0) + mainTopInsetPx,
    );
    const bottomBoundPx = Math.min(
      window.innerHeight - viewportMarginPx,
      mainRect?.bottom ?? window.innerHeight,
    );

    const availableRem = Math.max(
      TOOLBAR_DROPDOWN_MIN_HEIGHT_REM,
      Math.min(FLYOUT_MAX_REM, (bottomBoundPx - topBoundPx) / rootPx),
    );
    setMaxHeightRem(Number(availableRem.toFixed(3)));

    const flyoutHeight = Math.min(
      flyout.offsetHeight || availableRem * rootPx,
      availableRem * rootPx,
    );

    let topPx: number;
    if (rowRect.top + flyoutHeight <= bottomBoundPx) {
      topPx = rowRect.top - parentRect.top;
    } else if (rowRect.bottom - flyoutHeight >= topBoundPx) {
      topPx = rowRect.bottom - flyoutHeight - parentRect.top;
    } else {
      topPx = topBoundPx - parentRect.top;
    }

    if (parentRect.top + topPx < topBoundPx) {
      topPx = topBoundPx - parentRect.top;
    }

    setTopRem(Number((topPx / rootPx).toFixed(3)));
  }, [anchorRowEl, node.id, children.length, matches.length]);

  if (!hasChildren && !hasMatches) {
    return null;
  }

  return (
    <div
      ref={flyoutRef}
      data-ui="toolbar-nested-flyout"
      style={{ top: `${topRem}rem` }}
      className="absolute right-full z-50 mr-0.5 w-[13.625rem] rounded-md border border-border-list bg-white text-text-primary shadow-lg"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <SbScrollArea
        type="auto"
        className="overflow-hidden rounded-md"
        scrollbarClassName="rounded-full bg-sidebar-row-active"
        style={{ maxHeight: `${maxHeightRem}rem` }}
      >
        {hasChildren ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {children.map((child) => {
              const isHovered = hoveredChildId === child.id;
              return (
                <li
                  key={child.id}
                  onMouseEnter={(e) => {
                    onMouseEnter();
                    setHoveredChildRowEl(e.currentTarget);
                    setHoveredChildId(child.id);
                  }}
                  className={cn(
                    "border-b border-border-list last:border-b-0 transition-colors",
                    isHovered
                      ? "bg-sidebar-row-active"
                      : "bg-white hover:bg-sidebar-row-active",
                  )}
                >
                  <Link
                    href={buildLiveSportPath(child.id, locale) ?? buildLocalePath(locale, "live", child.id)}
                    onClick={() => onSelectSport(child.id)}
                    className="flex min-h-8 items-center justify-between gap-2 px-2.5 py-1.5 text-md font-normal text-nav-mid no-underline"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <SidebarSportIcon
                        token={child.iconToken}
                        className="size-4 shrink-0 text-nav-mid"
                      />
                      <span className="truncate">{t(locale, child.labelKey)}</span>
                    </span>
                    {child.eventCount != null ? (
                      <span className="shrink-0 text-sm text-text-muted tabular-nums">
                        {child.eventCount}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <ul className="m-0 flex list-none flex-col p-0">
            {matches.map((m) => (
              <li key={m.id} className="border-b border-border-list last:border-b-0">
                <CompactMatchCard
                  locale={locale}
                  href={
                    buildLiveChampionshipPath(node.id, { id: m.id }, locale) ??
                    buildLocalePath(locale, "live", node.id, m.id)
                  }
                  sportToken={m.sportIconToken}
                  headerLabel={t(locale, m.titleKey)}
                  streamAvailable={Boolean(m.hasStream)}
                  isStarred={starredEventIds.includes(m.id)}
                  onToggleStar={() => onToggleStar(m.id)}
                  home={{
                    name: t(locale, m.homeNameKey),
                    flagSrc: m.homeFlagSrc ?? resolveFlagSrc(m.homeFlagToken),
                    score: m.homeScore,
                    isBatting: m.battingSide === "home",
                  }}
                  away={
                    m.awayNameKey
                      ? {
                          name: t(locale, m.awayNameKey),
                          flagSrc: m.awayFlagSrc ?? resolveFlagSrc(m.awayFlagToken),
                          score: m.awayScore,
                          isBatting: m.battingSide === "away",
                        }
                      : undefined
                  }
                  statusText={t(locale, m.statusKey)}
                  statusPosition="bottom"
                  dataUi="toolbar-nested-match-card"
                  className="hover:bg-sidebar-menu-section-band"
                />
              </li>
            ))}
          </ul>
        )}
      </SbScrollArea>

      {activeChild && (activeChild.children?.length || activeChild.matches?.length) ? (
        <ToolbarNestedFlyout
          key={activeChild.id}
          locale={locale}
          node={activeChild}
          anchorRowEl={hoveredChildRowEl}
          starredEventIds={starredEventIds}
          onToggleStar={onToggleStar}
          onSelectSport={onSelectSport}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        />
      ) : null}
    </div>
  );
}
