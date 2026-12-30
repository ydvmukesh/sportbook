export type LineupPlayerEvent =
  | { type: "sub"; title?: string }
  | { type: "goal"; count: number };

export type LineupRow = {
  homeNumber: string;
  homeName: string;
  homeEvent?: LineupPlayerEvent;
  awayName: string;
  awayNumber: string;
  awayEvent?: LineupPlayerEvent;
};

export type LineupSection = {
  id: string;
  title: string;
  rows: LineupRow[];
};
