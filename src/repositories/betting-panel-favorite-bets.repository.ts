import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale, BettingPanelFavoriteBetsFeed } from "@/types/sportbook";
import bettingPanelFavoriteBetsEn from "@/data/en/betting-panel-favorite-bets.json";

export type IBettingPanelFavoriteBetsRepository = {
  getBettingPanelFavoriteBets(locale: Locale): Promise<BettingPanelFavoriteBetsFeed>;
};

class JsonBettingPanelFavoriteBetsRepository implements IBettingPanelFavoriteBetsRepository {
  async getBettingPanelFavoriteBets(locale: Locale): Promise<BettingPanelFavoriteBetsFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return bettingPanelFavoriteBetsEn as BettingPanelFavoriteBetsFeed;
  }
}

export const bettingPanelFavoriteBetsRepository: IBettingPanelFavoriteBetsRepository =
  new JsonBettingPanelFavoriteBetsRepository();