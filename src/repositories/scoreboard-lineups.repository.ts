import lineupsEn from "@/data/en/scoreboard-lineups.json";
import type { Locale } from "@/lib/locale";
import type { LineupSection } from "@/types/lineups";

const DATA_BY_LOCALE: Record<Locale, { sections: LineupSection[] }> = {
  en: lineupsEn as { sections: LineupSection[] },
};

export const scoreboardLineupsRepository = {
  async getLineupsForMatch(
    locale: Locale,
    matchId: string,
  ): Promise<LineupSection[]> {
    void matchId;
    const feed = DATA_BY_LOCALE[locale] ?? DATA_BY_LOCALE.en;
    return feed.sections;
  },
};
