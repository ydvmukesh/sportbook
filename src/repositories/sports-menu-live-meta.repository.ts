import { DEFAULT_LOCALE } from "@/lib/locale";
import type { Locale, SportsMenuLiveMeta } from "@/types/sportbook";
import liveMetaEn from "@/data/en/sports-menu-live-meta.json";

export type ISportsMenuLiveMetaRepository = {
  getSportsMenuLiveMeta(locale: Locale): Promise<SportsMenuLiveMeta>;
};

class JsonSportsMenuLiveMetaRepository implements ISportsMenuLiveMetaRepository {
  async getSportsMenuLiveMeta(locale: Locale): Promise<SportsMenuLiveMeta> {
    if (locale !== DEFAULT_LOCALE) {
      throw new Error(`Unsupported locale: ${locale}`);
    }
    return liveMetaEn as SportsMenuLiveMeta;
  }
}

export const sportsMenuLiveMetaRepository: ISportsMenuLiveMetaRepository =
  new JsonSportsMenuLiveMetaRepository();