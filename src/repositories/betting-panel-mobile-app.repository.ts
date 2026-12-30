import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale, BettingPanelMobileAppPromoFeed } from "@/types/sportbook";
import bettingPanelMobileAppEn from "@/data/en/betting-panel-mobile-app.json";

export type IBettingPanelMobileAppRepository = {
  getBettingPanelMobileAppPromo(locale: Locale): Promise<BettingPanelMobileAppPromoFeed>;
};

class JsonBettingPanelMobileAppRepository implements IBettingPanelMobileAppRepository {
  async getBettingPanelMobileAppPromo(
    locale: Locale,
  ): Promise<BettingPanelMobileAppPromoFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return bettingPanelMobileAppEn as BettingPanelMobileAppPromoFeed;
  }
}

export const bettingPanelMobileAppRepository: IBettingPanelMobileAppRepository =
  new JsonBettingPanelMobileAppRepository();