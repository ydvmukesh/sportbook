import { cache } from "react";
import { scoreboardLineupsRepository } from "@/repositories/scoreboard-lineups.repository";
import { DEFAULT_LOCALE, type Locale } from "@/lib/locale";

export const getMatchLineups = cache(
  async (locale: Locale = DEFAULT_LOCALE, matchId: string) =>
    scoreboardLineupsRepository.getLineupsForMatch(locale, matchId),
);
