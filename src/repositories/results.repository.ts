import resultsEn from "@/data/en/results.json";
import type { Locale } from "@/lib/locale";
import type { ResultsFeed } from "@/types/results";

export type { ResultsFeed };

const DATA_BY_LOCALE: Record<Locale, ResultsFeed> = {
  en: resultsEn as ResultsFeed,
};

export const resultsRepository = {
  async getResults(locale: Locale): Promise<ResultsFeed> {
    return DATA_BY_LOCALE[locale] ?? DATA_BY_LOCALE.en;
  },
};
