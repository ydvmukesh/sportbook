import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale, RightRailMobileAppPromoFeed } from "@/types/sportbook";
import rightRailMobileAppEn from "@/data/en/right-rail-mobile-app.json";

export type IRightRailMobileAppRepository = {
  getRightRailMobileAppPromo(locale: Locale): Promise<RightRailMobileAppPromoFeed>;
};

class JsonRightRailMobileAppRepository implements IRightRailMobileAppRepository {
  async getRightRailMobileAppPromo(
    locale: Locale,
  ): Promise<RightRailMobileAppPromoFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return rightRailMobileAppEn as RightRailMobileAppPromoFeed;
  }
}

export const rightRailMobileAppRepository: IRightRailMobileAppRepository =
  new JsonRightRailMobileAppRepository();