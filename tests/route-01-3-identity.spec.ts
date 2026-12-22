import { expect, test } from "@playwright/test";
import dashboardEn from "@/data/en/dashboard-feed.json";
import menuEn from "@/data/en/sports-menu.json";
import {
  REFERENCE_BBL_DISPLAY_SLUG,
  REFERENCE_NAV_EVENT_IDS,
  findDashboardNavTargetById,
  referenceNavItemsFromDashboard,
  resolveMenuMatchById,
  resolveNavEntityId,
} from "@/lib/event-navigation";
import { findSportMenuMatchById } from "@/lib/sports-menu-tree";
import { buildLegacyLiveMatchPath } from "@/lib/sports-route";
import { DEFAULT_LOCALE } from "@/lib/locale";
import type { DashboardFeed, SportsMenuFeed } from "@/types/sportbook";

const menu = menuEn as SportsMenuFeed;
const dashboard = dashboardEn as DashboardFeed;

test.describe("ROUTE-01.3 navigation identity", () => {
  test("resolves the same main event id from dashboard and sports menu", () => {
    const menuMatch = resolveMenuMatchById(menu, REFERENCE_NAV_EVENT_IDS.main);
    const dashMain = findDashboardNavTargetById(dashboard, REFERENCE_NAV_EVENT_IDS.main);

    expect(menuMatch).toBeDefined();
    expect(dashMain?.kind).toBe("match");
    expect(menuMatch?.id).toBe(REFERENCE_NAV_EVENT_IDS.main);
    if (dashMain?.kind === "match") {
      expect(dashMain.event.id).toBe(REFERENCE_NAV_EVENT_IDS.main);
    }

    const cross = resolveNavEntityId(menu, dashboard, REFERENCE_NAV_EVENT_IDS.main);
    expect(cross?.source).toBe("menu");
  });

  test("keeps distinct sub-game ids with the same display slug on the dashboard", () => {
    const items = referenceNavItemsFromDashboard(dashboard);
    expect(items).not.toBeNull();
    expect(items).toHaveLength(3);

    const ids = items!.map((item) => item.id);
    expect(new Set(ids).size).toBe(3);
    expect(ids).toContain(REFERENCE_NAV_EVENT_IDS.main);
    expect(ids).toContain(REFERENCE_NAV_EVENT_IDS.quickEvents);
    expect(ids).toContain(REFERENCE_NAV_EVENT_IDS.stats);

    const slugs = items!.map((item) => item.displaySlug);
    expect(new Set(slugs).size).toBe(1);
    expect(slugs[0]).toBe(REFERENCE_BBL_DISPLAY_SLUG);
    expect(items![1].kind).toBe("sub-game");
    expect(items![1].parentMatchId).toBe(REFERENCE_NAV_EVENT_IDS.main);
  });

  test("resolves sub-game entities from dashboard only without colliding with the main id", () => {
    const quick = findDashboardNavTargetById(
      dashboard,
      REFERENCE_NAV_EVENT_IDS.quickEvents,
    );
    const stats = findDashboardNavTargetById(dashboard, REFERENCE_NAV_EVENT_IDS.stats);

    expect(quick?.kind).toBe("sub-game");
    expect(stats?.kind).toBe("sub-game");
    expect(resolveMenuMatchById(menu, REFERENCE_NAV_EVENT_IDS.quickEvents)).toBeUndefined();
    expect(resolveNavEntityId(menu, dashboard, REFERENCE_NAV_EVENT_IDS.quickEvents)?.source).toBe(
      "dashboard",
    );
  });

  test("rejects unknown ids across menu and dashboard resolvers", () => {
    expect(findSportMenuMatchById(menu, "not-a-real-match-id")).toBeUndefined();
    expect(findDashboardNavTargetById(dashboard, "not-a-real-match-id")).toBeUndefined();
    expect(resolveNavEntityId(menu, dashboard, "not-a-real-match-id")).toBeUndefined();
  });

  test("preserves legacy live match identifiers and paths", () => {
    const legacyId = "ind-sl-odi-2";
    expect(findSportMenuMatchById(menu, legacyId)?.id).toBe(legacyId);
    expect(buildLegacyLiveMatchPath(legacyId, DEFAULT_LOCALE)).toBe(
      `/${DEFAULT_LOCALE}/live/${legacyId}`,
    );
    expect(findDashboardNavTargetById(dashboard, legacyId)).toBeUndefined();
  });
});