import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale, RecommendedFeed } from "@/types/sportbook";
import recommendedEn from "@/data/en/recommended.json";

export type IRecommendedRepository = {
  getRecommended(locale: Locale): Promise<RecommendedFeed>;
};

class JsonRecommendedRepository implements IRecommendedRepository {
  async getRecommended(locale: Locale): Promise<RecommendedFeed> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return recommendedEn as RecommendedFeed;
  }
}

export const recommendedRepository: IRecommendedRepository =
  new JsonRecommendedRepository();