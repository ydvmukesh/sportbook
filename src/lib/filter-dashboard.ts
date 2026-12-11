import type { DashboardFeed } from "@/types/sportbook";

export function filterDashboardBySport(
  feed: DashboardFeed,
  menuSportId: string,
): DashboardFeed {
  if (menuSportId === "live") {
    return {
      championships: feed.championships
        .filter((c) => c.isLive || c.events.some((e) => e.isLive))
        .map((c) => ({
          ...c,
          events: c.events.filter((e) => e.isLive),
        }))
        .filter((c) => c.events.length > 0),
    };
  }

  return {
    championships: feed.championships.filter((c) => c.sportId === menuSportId),
  };
}