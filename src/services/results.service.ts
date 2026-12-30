import { cache } from "react";
import { resultsRepository } from "@/repositories/results.repository";
import { DEFAULT_LOCALE, type Locale } from "@/lib/locale";

export const getResultsData = cache(
  async (locale: Locale = DEFAULT_LOCALE) =>
    resultsRepository.getResults(locale),
);
