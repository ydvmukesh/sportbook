import type { DashboardFeed } from "@/types/sportbook";

/** Reference-aligned period fixtures for `1st period` (`p1`) and `2nd period` (`p2`) tabs. */
export const FIRST_PERIOD_EVENTS_FEED: DashboardFeed = {
  championships: [
    {
      id: "p1-algeria-liga1-u20",
      slug: "p1-algeria-liga1-u20",
      nameKey: "champ.normal.algeriaLiga1U20",
      sportId: "football",
      headerVariant: "events",
      isLive: true,
      extraMarketsCount: 5,
      events: [
        {
          id: "783010101",
          slug: "783010101-cs-constantine-u20-cb-mila-u20",
          championshipId: "p1-algeria-liga1-u20",
          startTime: "2026-12-24T09:00:00.000Z",
          isLive: true,
          hideSubGames: true,
          home: {
            id: "csc20",
            nameKey: "team.normal.csConstantineU20",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "cbm20",
            nameKey: "team.normal.cbMilaU20",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          scoreSummary: { home: ["0", "0"], away: ["0", "0"] },
          statusTextKey: "match.normal.period1stHalf1657",
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 2.155 },
                { id: "x", labelKey: "outcome.normal.x", odds: 2.36 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 5.18 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.1x", odds: 1.104 },
            { id: "12", labelKey: "outcome.normal.12", odds: 1.49 },
            { id: "2x", labelKey: "outcome.normal.2x", odds: 1.584 },
          ],
          extraMarketsCount: 33,
        },
      ],
    },
    {
      id: "p1-myanmar-league-cup",
      slug: "p1-myanmar-league-cup",
      nameKey: "champ.normal.myanmarLeagueCup",
      sportId: "football",
      headerVariant: "events",
      isLive: true,
      extraMarketsCount: 5,
      events: [
        {
          id: "783010201",
          slug: "783010201-elite-kings-yangon-city",
          championshipId: "p1-myanmar-league-cup",
          startTime: "2026-12-24T09:10:00.000Z",
          isLive: true,
          hideSubGames: true,
          home: {
            id: "elk",
            nameKey: "team.normal.eliteKings",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "ygc",
            nameKey: "team.normal.yangonCity",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          scoreSummary: { home: ["1", "1"], away: ["0", "0"] },
          statusTextKey: "match.normal.period1stHalfCorners0847",
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 2.184 },
                { id: "x", labelKey: "outcome.normal.x", odds: 4.82 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 2.41 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.1x", odds: 1.47 },
            { id: "12", labelKey: "outcome.normal.12", odds: 1.12 },
            { id: "2x", labelKey: "outcome.normal.2x", odds: 1.57 },
          ],
          extraMarketsCount: 50,
        },
      ],
    },
    {
      id: "p1-short-football-4x4",
      slug: "p1-short-football-4x4",
      nameKey: "champ.normal.shortFootball4x4",
      sportId: "football",
      headerVariant: "events",
      isLive: true,
      extraMarketsCount: 5,
      events: [
        {
          id: "783010301",
          slug: "783010301-amsterdam-plus-mons-plus",
          championshipId: "p1-short-football-4x4",
          startTime: "2026-12-24T09:15:00.000Z",
          isLive: true,
          streamAvailable: true,
          hideSubGames: true,
          home: {
            id: "amsp",
            nameKey: "team.normal.amsterdamPlus",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "monp",
            nameKey: "team.normal.monsPlus",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          scoreSummary: { home: ["2", "2"], away: ["0", "0"] },
          statusTextKey: "match.normal.period1stHalfTour2_0237",
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 1.016 },
                { id: "x", labelKey: "outcome.normal.x", odds: 10 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 10 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.1x", odds: 1.001, locked: true },
            { id: "12", labelKey: "outcome.normal.12", odds: 1.001, locked: true },
            { id: "2x", labelKey: "outcome.normal.2x", odds: 7.44 },
          ],
          extraMarketsCount: 44,
        },
      ],
    },
    {
      id: "p1-bundesliga-lfl-5x5",
      slug: "p1-bundesliga-lfl-5x5",
      nameKey: "champ.normal.bundesligaLfl5x5",
      sportId: "football",
      headerVariant: "events",
      isLive: true,
      extraMarketsCount: 5,
      events: [
        {
          id: "783010401",
          slug: "783010401-werder-amateur-bayern-amateur",
          championshipId: "p1-bundesliga-lfl-5x5",
          startTime: "2026-12-24T09:20:00.000Z",
          isLive: true,
          streamAvailable: true,
          hideSubGames: true,
          home: {
            id: "wera",
            nameKey: "team.normal.werderAmateur",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "baya",
            nameKey: "team.normal.bayernAmateur",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          scoreSummary: { home: ["1", "1"], away: ["2", "2"] },
          statusTextKey: "match.normal.period1stHalf0855",
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 10 },
                { id: "x", labelKey: "outcome.normal.x", odds: 4.49 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 1.255 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.1x", odds: 3.53 },
            { id: "12", labelKey: "outcome.normal.12", odds: 1.165 },
            { id: "2x", labelKey: "outcome.normal.2x", odds: 1.001, locked: true },
          ],
          extraMarketsCount: 26,
        },
      ],
    },
  ],
};

export const SECOND_PERIOD_EVENTS_FEED: DashboardFeed = {
  championships: FIRST_PERIOD_EVENTS_FEED.championships.map((champ) => ({
    ...champ,
    id: champ.id.replace("p1-", "p2-"),
    events: champ.events.map((ev) => ({
      ...ev,
      id: `${ev.id}-p2`,
      statusTextKey: "match.normal.period2ndHalf6210",
    })),
  })),
};
