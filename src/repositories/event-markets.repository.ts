import { DEFAULT_LOCALE } from "@/lib/locale";
import type { EventMarketsFeed, Locale } from "@/types/sportbook";
import eventMarketsEn from "@/data/en/event-markets.json";

export type IEventMarketsRepository = {
  getEventMarkets(locale: Locale): Promise<EventMarketsFeed>;
};

class JsonEventMarketsRepository implements IEventMarketsRepository {
  async getEventMarkets(locale: Locale): Promise<EventMarketsFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return eventMarketsEn as EventMarketsFeed;
  }
}

export const eventMarketsRepository: IEventMarketsRepository =
  new JsonEventMarketsRepository();
