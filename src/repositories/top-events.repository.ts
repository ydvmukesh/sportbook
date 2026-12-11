import type { Locale, TopEventsFeed } from "@/types/sportbook";
import topEventsEn from "@/data/en/top-events.json";

export type ITopEventsRepository = {
  getTopEvents(locale: Locale): Promise<TopEventsFeed>;
};

class JsonTopEventsRepository implements ITopEventsRepository {
  async getTopEvents(locale: Locale): Promise<TopEventsFeed> {
    if (locale !== "en") {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return topEventsEn as TopEventsFeed;
  }
}

export const topEventsRepository: ITopEventsRepository = new JsonTopEventsRepository();