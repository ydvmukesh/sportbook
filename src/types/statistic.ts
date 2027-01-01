import type { Locale } from "@/types/sportbook";

export type StatisticRouteState =
  | { mode: "overview"; date: string }
  | { mode: "date"; date: string }
  | { mode: "sport-date"; sportSlug: string; date: string }
  | { mode: "tournament"; sportSlug: string; tournamentId: string; seasonId?: string }
  | { mode: "rating"; sportSlug: string; ratingId: string }
  | { mode: "game"; sportSlug: string; gameId: string; tab: string }
  | { mode: "team"; sportSlug: string; teamId: string };

export type StatisticCompetitionLink = {
  id: string;
  sportSlug: string;
  name: string;
  flagToken: string;
};

export type StatisticRankingLink = {
  id: string;
  sportSlug: string;
  name: string;
};

export type StatisticCountryTournament = {
  id: string;
  sportSlug: string;
  name: string;
};

export type StatisticCountryNode = {
  id: string;
  name: string;
  flagToken: string;
  count: number;
  tournaments: StatisticCountryTournament[];
};

export type StatisticSportTab = {
  slug: string;
  name: string;
  iconToken: string;
};

export type StatisticMatchRow = {
  id: string;
  dateTime: string;
  status: "upcoming" | "finished";
  home: string;
  away: string;
  score: string;
  hasInfo?: boolean;
  periodScores?: string[];
};

export type StatisticTournamentGroup = {
  id: string;
  sportSlug: string;
  sportIconToken: string;
  flagToken: string;
  name: string;
  date: string;
  matches: StatisticMatchRow[];
};

export type StatisticFormMatch = {
  gameId: string;
  date: string;
  home: string;
  away: string;
  score: string;
};

export type StatisticStandingRow = {
  pos: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals: string;
  goalsFor?: number;
  goalsAgainst?: number;
  goalDiff?: string;
  points: number;
  form?: ("W" | "D" | "L")[];
  formTooltips?: string[];
  formMatches?: StatisticFormMatch[];
  upcomingMatch?: StatisticFormMatch;
  zone?: "cl" | "el" | "rel";
};

export type StatisticTournamentDetail = {
  id: string;
  sportSlug: string;
  flagToken?: string;
  name: string;
  season: string;
  seasons?: string[];
  standings: StatisticStandingRow[];
  matches: StatisticMatchRow[];
  finishedMatches?: StatisticMatchRow[];
  upcomingMatches?: StatisticMatchRow[];
};

export type StatisticRatingRow = {
  rank: number;
  prevRank: number;
  team: string;
  points: number;
};

export type StatisticRatingDetail = {
  id: string;
  sportSlug: string;
  name: string;
  updatedAt: string;
  rows: StatisticRatingRow[];
};

export type StatisticFeed = {
  defaultDate: string;
  topCompetitions: StatisticCompetitionLink[];
  rankings: StatisticRankingLink[];
  countries: StatisticCountryNode[];
  sports: StatisticSportTab[];
  tournamentGroups: StatisticTournamentGroup[];
  tournaments: Record<string, StatisticTournamentDetail>;
  ratings: Record<string, StatisticRatingDetail>;
};

export type StatisticPageData = {
  locale: Locale;
  route: StatisticRouteState;
  feed: StatisticFeed;
};
