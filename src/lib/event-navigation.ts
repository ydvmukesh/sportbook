/**
 * ROUTE-01.3 — shared navigation identity across dashboard feed and sports menu.
 * Resolve by entity `id` only; never by display slug or team labels.
 */

import { findSportMenuMatchById } from "@/lib/sports-menu-tree";
import { parseIdSlugSegment } from "@/lib/sports-route";
import type {
  DashboardFeed,
  EventNavItem,
  GameKind,
  SportEvent,
  SportMenuMatchNode,
  SportsMenuFeed,
  SubGameRow,
} from "@/types/sportbook";

/** Verified ROUTE-01 reference fixtures (same display slug, distinct ids). */
export const REFERENCE_NAV_EVENT_IDS = {
  main: "781665469",
  quickEvents: "781658019",
  stats: "781665417",
} as const;

export const REFERENCE_BBL_DISPLAY_SLUG = "sydney-sixers-melbourne-renegades";

export type ResolvedDashboardNavTarget =
  | { kind: "match"; event: SportEvent }
  | { kind: "sub-game"; event: SportEvent; subGame: SubGameRow };

export function parseDisplaySlugFromEventSlug(slug: string | undefined): string | null {
  if (!slug) return null;
  const parsed = parseIdSlugSegment(slug);
  return parsed?.displaySlug ?? null;
}

export function findDashboardEventById(
  feed: DashboardFeed,
  eventId: string,
): SportEvent | undefined {
  for (const championship of feed.championships) {
    const event = championship.events.find((item) => item.id === eventId);
    if (event) return event;
  }
  return undefined;
}

export function findDashboardNavTargetById(
  feed: DashboardFeed,
  entityId: string,
): ResolvedDashboardNavTarget | undefined {
  const asMain = findDashboardEventById(feed, entityId);
  if (asMain) {
    return { kind: "match", event: asMain };
  }

  for (const championship of feed.championships) {
    for (const event of championship.events) {
      const subGame = event.subGames?.find((sub) => sub.id === entityId);
      if (subGame) {
        return { kind: "sub-game", event, subGame };
      }
    }
  }
  return undefined;
}

export function toEventNavItem(
  id: string,
  displaySlug: string,
  labelKey: string,
  kind: GameKind,
  parentMatchId?: string,
): EventNavItem {
  return {
    id,
    displaySlug,
    labelKey,
    kind,
    ...(parentMatchId ? { parentMatchId } : {}),
  };
}

export function eventNavItemFromSportEvent(event: SportEvent): EventNavItem {
  const displaySlug =
    parseDisplaySlugFromEventSlug(event.slug) ??
    (event.slug && !parseIdSlugSegment(event.slug) ? event.slug : event.id);

  return toEventNavItem(
    event.id,
    displaySlug,
    event.statusTextKey ?? "match.normal.eventInProgress",
    "match",
  );
}

export function eventNavItemFromSubGame(
  parent: SportEvent,
  subGame: SubGameRow,
): EventNavItem {
  const parentSlug =
    parseDisplaySlugFromEventSlug(parent.slug) ?? REFERENCE_BBL_DISPLAY_SLUG;

  return toEventNavItem(
    subGame.id,
    parentSlug,
    subGame.labelKey,
    "sub-game",
    parent.id,
  );
}

export function resolveMenuMatchById(
  menu: SportsMenuFeed,
  matchId: string,
): SportMenuMatchNode | undefined {
  return findSportMenuMatchById(menu, matchId);
}

/**
 * Cross-source lookup: menu match card first, then dashboard main/sub-game entity.
 */
export function resolveNavEntityId(
  menu: SportsMenuFeed,
  dashboard: DashboardFeed,
  entityId: string,
):
  | { source: "menu"; match: SportMenuMatchNode }
  | { source: "dashboard"; target: ResolvedDashboardNavTarget }
  | undefined {
  const menuMatch = resolveMenuMatchById(menu, entityId);
  if (menuMatch) {
    return { source: "menu", match: menuMatch };
  }

  const dashboardTarget = findDashboardNavTargetById(dashboard, entityId);
  if (dashboardTarget) {
    return { source: "dashboard", target: dashboardTarget };
  }

  return undefined;
}

export function referenceNavItemsFromDashboard(
  feed: DashboardFeed,
): EventNavItem[] | null {
  const main = findDashboardEventById(feed, REFERENCE_NAV_EVENT_IDS.main);
  if (!main) return null;

  const items: EventNavItem[] = [eventNavItemFromSportEvent(main)];

  for (const subId of [
    REFERENCE_NAV_EVENT_IDS.quickEvents,
    REFERENCE_NAV_EVENT_IDS.stats,
  ]) {
    const target = findDashboardNavTargetById(feed, subId);
    if (target?.kind === "sub-game") {
      items.push(eventNavItemFromSubGame(target.event, target.subGame));
    }
  }

  return items;
}