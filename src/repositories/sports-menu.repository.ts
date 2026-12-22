import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale, SportsMenuFeed } from "@/types/sportbook";
import menuEn from "@/data/en/sports-menu.json";

export type ISportsMenuRepository = {
  getSportsMenu(locale: Locale): Promise<SportsMenuFeed>;
};

class JsonSportsMenuRepository implements ISportsMenuRepository {
  async getSportsMenu(locale: Locale): Promise<SportsMenuFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return menuEn as SportsMenuFeed;
  }
}

export const sportsMenuRepository: ISportsMenuRepository =
  new JsonSportsMenuRepository();