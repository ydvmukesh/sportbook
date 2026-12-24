import type { LiveMenuCoverage } from "@/types/sportbook";
import type { DashboardFeed } from "@/types/sportbook";

function applyCoverageFilter(
  feed: DashboardFeed,
  liveCoverage: LiveMenuCoverage,
): DashboardFeed {
  if (liveCoverage !== "stream") {
    return feed;
  }
  return {
    championships: feed.championships
      .map((c) => ({
        ...c,
        events: c.events.filter((e) => e.streamAvailable === true),
      }))
      .filter((c) => c.events.length > 0),
  };
}

export function filterDashboardBySport(
  feed: DashboardFeed,
  menuSportId: string,
  liveCoverage: LiveMenuCoverage = "all",
): DashboardFeed {
  const coveredFeed = applyCoverageFilter(feed, liveCoverage);

  if (!menuSportId || menuSportId === "all") {
    return coveredFeed;
  }

  if (menuSportId === "live") {
    return {
      championships: coveredFeed.championships
        .filter((c) => c.isLive || c.events.some((e) => e.isLive))
        .map((c) => ({
          ...c,
          events: c.events.filter((e) => e.isLive),
        }))
        .filter((c) => c.events.length > 0),
    };
  }

  const resolvedSportId = menuSportId.startsWith("cricket-")
    ? "cricket"
    : menuSportId;

  return {
    championships: coveredFeed.championships.filter(
      (c) =>
        c.sportId === resolvedSportId ||
        c.id === resolvedSportId ||
        c.slug === resolvedSportId,
    ),
  };
}