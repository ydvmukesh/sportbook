import { DEFAULT_LOCALE } from "@/lib/locale";
import type { HomeHeroFeed, Locale } from "@/types/sportbook";
import homeHeroEn from "@/data/en/home-hero.json";

export type IHomeHeroRepository = {
  getHomeHero(locale: Locale): Promise<HomeHeroFeed>;
};

class JsonHomeHeroRepository implements IHomeHeroRepository {
  async getHomeHero(locale: Locale): Promise<HomeHeroFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return homeHeroEn as HomeHeroFeed;
  }
}

export const homeHeroRepository: IHomeHeroRepository = new JsonHomeHeroRepository();