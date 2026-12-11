import type { Locale, TopCompetitionsFeed } from "@/types/sportbook";
import topCompetitionsEn from "@/data/en/top-competitions.json";

export type ITopCompetitionsRepository = {
  getTopCompetitions(locale: Locale): Promise<TopCompetitionsFeed>;
};

class JsonTopCompetitionsRepository implements ITopCompetitionsRepository {
  async getTopCompetitions(locale: Locale): Promise<TopCompetitionsFeed> {
    if (locale !== "en") {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return topCompetitionsEn as TopCompetitionsFeed;
  }
}

export const topCompetitionsRepository: ITopCompetitionsRepository =
  new JsonTopCompetitionsRepository();