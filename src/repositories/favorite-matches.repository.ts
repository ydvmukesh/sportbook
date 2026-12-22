import { DEFAULT_LOCALE } from "@/lib/locale";
import type { FavoriteMatchesFeed, Locale } from "@/types/sportbook";
import favoriteMatchesEn from "@/data/en/favorite-matches.json";

export type IFavoriteMatchesRepository = {
  getFavoriteMatches(locale: Locale): Promise<FavoriteMatchesFeed>;
};

class JsonFavoriteMatchesRepository implements IFavoriteMatchesRepository {
  async getFavoriteMatches(locale: Locale): Promise<FavoriteMatchesFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return favoriteMatchesEn as FavoriteMatchesFeed;
  }
}

export const favoriteMatchesRepository: IFavoriteMatchesRepository =
  new JsonFavoriteMatchesRepository();