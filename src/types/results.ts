export type ResultMatchStatItem = {
  label: string;
  value: string;
  detail?: string;
};

export type ResultZoneEventItem = {
  num: number;
  time: string;
  team: 1 | 2;
  event: string;
};

export type ResultZoneHalfGroup = {
  halfLabel: string;
  events: ResultZoneEventItem[];
};

export type ResultMatchItem = {
  id: string;
  date?: string;
  time: string;
  home: string;
  away: string;
  homeLogoSrc?: string;
  awayLogoSrc?: string;
  winner?: "home" | "away";
  score: string;
  detailedScore?: string;
  note?: string;
  hasVideo?: boolean;
  stats?: ResultMatchStatItem[];
  zoneEvents?: ResultZoneHalfGroup[];
};

export type ResultChampionshipItem = {
  id: string;
  name: string;
  mode: "sports" | "live" | "zone";
  logoSrc?: string;
  count?: number;
  matches: ResultMatchItem[];
};

export type ResultSportGroupItem = {
  id: string;
  name: string;
  iconToken: string;
  championships: ResultChampionshipItem[];
};

export type ResultsFeed = {
  sports: ResultSportGroupItem[];
};
