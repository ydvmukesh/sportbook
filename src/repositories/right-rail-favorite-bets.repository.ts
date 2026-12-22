import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale, RightRailFavoriteBetsFeed } from "@/types/sportbook";
import rightRailFavoriteBetsEn from "@/data/en/right-rail-favorite-bets.json";

export type IRightRailFavoriteBetsRepository = {
  getRightRailFavoriteBets(locale: Locale): Promise<RightRailFavoriteBetsFeed>;
};

class JsonRightRailFavoriteBetsRepository implements IRightRailFavoriteBetsRepository {
  async getRightRailFavoriteBets(locale: Locale): Promise<RightRailFavoriteBetsFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return rightRailFavoriteBetsEn as RightRailFavoriteBetsFeed;
  }
}

export const rightRailFavoriteBetsRepository: IRightRailFavoriteBetsRepository =
  new JsonRightRailFavoriteBetsRepository();