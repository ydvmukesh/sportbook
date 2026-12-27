import { DEFAULT_LOCALE } from "@/lib/locale";
import type { EventFinishedStatsFeed, Locale } from "@/types/sportbook";
import finishedStatsEn from "@/data/en/event-finished-stats.json";

export type IEventFinishedStatsRepository = {
  getEventFinishedStats(locale: Locale): Promise<EventFinishedStatsFeed>;
};

class JsonEventFinishedStatsRepository
  implements IEventFinishedStatsRepository
{
  async getEventFinishedStats(
    locale: Locale,
  ): Promise<EventFinishedStatsFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return finishedStatsEn as EventFinishedStatsFeed;
  }
}

export const eventFinishedStatsRepository: IEventFinishedStatsRepository =
  new JsonEventFinishedStatsRepository();
