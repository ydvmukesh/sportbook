import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale, TopGamesFeed } from "@/types/sportbook";
import topGamesEn from "@/data/en/top-games.json";

export type ITopGamesRepository = {
  getTopGames(locale: Locale): Promise<TopGamesFeed>;
};

class JsonTopGamesRepository implements ITopGamesRepository {
  async getTopGames(locale: Locale): Promise<TopGamesFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return topGamesEn as TopGamesFeed;
  }
}

export const topGamesRepository: ITopGamesRepository = new JsonTopGamesRepository();