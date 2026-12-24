import type { DashboardFeed } from "@/types/sportbook";

/** Reference-aligned upcoming events fixture for the `Upcoming events` dashboard tab. */
export const UPCOMING_EVENTS_FEED: DashboardFeed = {
  championships: [
    {
      id: "upcoming-india-ssmvpl",
      slug: "upcoming-india-ssmvpl",
      nameKey: "champ.normal.indiaSsmvpl",
      sportId: "cricket",
      flagSrc: "/assets/ui/flag-in.svg",
      headerVariant: "events",
      timeBucket: "Event starts in 2-4 hours",
      dateLabel: "24 December",
      secondaryMarketGroup: "team-wins",
      hideExtraMarkets: true,
      isLive: false,
      events: [
        {
          id: "782010101",
          slug: "782010101-jp-carting-ravidra-diva-petroleum",
          championshipId: "upcoming-india-ssmvpl",
          startTime: "2026-12-24T12:30:00.000Z",
          isLive: false,
          home: {
            id: "jpcr",
            nameKey: "team.normal.jpCartingRavidra",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "divp",
            nameKey: "team.normal.divaPetroleum",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 2.108 },
                { id: "x", labelKey: "outcome.normal.x", odds: 25 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 1.655 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.w1", odds: 2.1 },
            { id: "12", labelKey: "outcome.normal.x", odds: null },
            { id: "2x", labelKey: "outcome.normal.w2", odds: 1.65 },
          ],
          extraMarketsCount: 41,
        },
      ],
    },
    {
      id: "upcoming-india-one-day-women",
      slug: "upcoming-india-one-day-women",
      nameKey: "champ.normal.indiaOneDayWomen",
      sportId: "cricket",
      flagSrc: "/assets/ui/flag-in.svg",
      headerVariant: "events",
      timeBucket: "Event starts in over 4 hours",
      dateLabel: "25 December",
      secondaryMarketGroup: "team-wins",
      hideExtraMarkets: true,
      isLive: false,
      events: [
        {
          id: "782010201",
          slug: "782010201-baroda-women-uttarakhand-women",
          championshipId: "upcoming-india-one-day-women",
          startTime: "2026-12-25T03:00:00.000Z",
          isLive: false,
          home: {
            id: "barw",
            nameKey: "team.normal.barodaWomen",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "uttw",
            nameKey: "team.normal.uttarakhandWomen",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 1.388 },
                { id: "x", labelKey: "outcome.normal.x", odds: 50 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 3.025 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.w1", odds: 1.385 },
            { id: "12", labelKey: "outcome.normal.x", odds: null },
            { id: "2x", labelKey: "outcome.normal.w2", odds: 3.025 },
          ],
          extraMarketsCount: 15,
        },
        {
          id: "782010202",
          slug: "782010202-vidarbha-women-saurashtra-women",
          championshipId: "upcoming-india-one-day-women",
          startTime: "2026-12-25T03:00:00.000Z",
          isLive: false,
          home: {
            id: "vidw",
            nameKey: "team.normal.vidarbhaWomen",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "sauw",
            nameKey: "team.normal.saurashtraWomen",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 1.277 },
                { id: "x", labelKey: "outcome.normal.x", odds: 50 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 3.735 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.w1", odds: 1.275 },
            { id: "12", labelKey: "outcome.normal.x", odds: null },
            { id: "2x", labelKey: "outcome.normal.w2", odds: 3.725 },
          ],
          extraMarketsCount: 15,
        },
        {
          id: "782010203",
          slug: "782010203-goa-women-tamil-nadu-women",
          championshipId: "upcoming-india-one-day-women",
          startTime: "2026-12-25T03:00:00.000Z",
          isLive: false,
          home: {
            id: "goaw",
            nameKey: "team.normal.goaWomen",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "tnw",
            nameKey: "team.normal.tamilNaduWomen",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 3.025 },
                { id: "x", labelKey: "outcome.normal.x", odds: 50 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 1.388 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.w1", odds: 3.025 },
            { id: "12", labelKey: "outcome.normal.x", odds: null },
            { id: "2x", labelKey: "outcome.normal.w2", odds: 1.385 },
          ],
          extraMarketsCount: 15,
        },
        {
          id: "782010204",
          slug: "782010204-gujarat-women-assam-women",
          championshipId: "upcoming-india-one-day-women",
          startTime: "2026-12-25T03:00:00.000Z",
          isLive: false,
          home: {
            id: "gujw",
            nameKey: "team.normal.gujaratWomen",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "assw",
            nameKey: "team.normal.assamWomen",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: null },
                { id: "x", labelKey: "outcome.normal.x", odds: null },
                { id: "w2", labelKey: "outcome.normal.w2", odds: null },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.w1", odds: 1.011 },
            { id: "12", labelKey: "outcome.normal.x", odds: null },
            { id: "2x", labelKey: "outcome.normal.w2", odds: 15.5 },
          ],
          extraMarketsCount: 8,
        },
        {
          id: "782010205",
          slug: "782010205-delhi-women-jk-women",
          championshipId: "upcoming-india-one-day-women",
          startTime: "2026-12-25T03:00:00.000Z",
          isLive: false,
          home: {
            id: "delw",
            nameKey: "team.normal.delhiWomen",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "jkw",
            nameKey: "team.normal.jkWomen",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 1.155 },
                { id: "x", labelKey: "outcome.normal.x", odds: 50 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 5.4 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.w1", odds: 1.154 },
            { id: "12", labelKey: "outcome.normal.x", odds: null },
            { id: "2x", labelKey: "outcome.normal.w2", odds: 5.37 },
          ],
          extraMarketsCount: 15,
        },
        {
          id: "782010206",
          slug: "782010206-karnataka-women-tripura-women",
          championshipId: "upcoming-india-one-day-women",
          startTime: "2026-12-25T03:00:00.000Z",
          isLive: false,
          home: {
            id: "karw",
            nameKey: "team.normal.karnatakaWomen",
            flagSrc: "/assets/teams/team-milan-16.webp",
          },
          away: {
            id: "triw",
            nameKey: "team.normal.tripuraWomen",
            flagSrc: "/assets/teams/team-sunderland-16.webp",
          },
          markets: [
            {
              id: "mkt-1x2",
              outcomes: [
                { id: "w1", labelKey: "outcome.normal.w1", odds: 1.222 },
                { id: "x", labelKey: "outcome.normal.x", odds: 50 },
                { id: "w2", labelKey: "outcome.normal.w2", odds: 4.3 },
              ],
            },
          ],
          doubleChance: [
            { id: "1x", labelKey: "outcome.normal.w1", odds: 1.22 },
            { id: "12", labelKey: "outcome.normal.x", odds: null },
            { id: "2x", labelKey: "outcome.normal.w2", odds: 4.29 },
          ],
          extraMarketsCount: 15,
        },
      ],
    },
  ],
};
