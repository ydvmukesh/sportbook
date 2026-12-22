import { DEFAULT_LOCALE } from "@/lib/locale";
import type { DashboardFeed, Locale } from "@/types/sportbook";
import feedEn from "@/data/en/dashboard-feed.json";

export type IDashboardRepository = {
  getDashboardFeed(locale: Locale): Promise<DashboardFeed>;
};

class JsonDashboardRepository implements IDashboardRepository {
  async getDashboardFeed(locale: Locale): Promise<DashboardFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return feedEn as DashboardFeed;
  }
}

export const dashboardRepository: IDashboardRepository =
  new JsonDashboardRepository();