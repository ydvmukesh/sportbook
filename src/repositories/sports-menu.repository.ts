import type { Locale, SportMenuNode } from "@/types/sportbook";
import menuEn from "@/data/en/sports-menu.json";

export type ISportsMenuRepository = {
  getSportsMenu(locale: Locale): Promise<SportMenuNode[]>;
};

class JsonSportsMenuRepository implements ISportsMenuRepository {
  async getSportsMenu(locale: Locale): Promise<SportMenuNode[]> {
    if (locale !== "en") {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return menuEn as SportMenuNode[];
  }
}

export const sportsMenuRepository: ISportsMenuRepository =
  new JsonSportsMenuRepository();