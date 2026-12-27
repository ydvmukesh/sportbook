"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { EventFinishedStatsFeed, EventMarketsFeed } from "@/types/sportbook";

const EMPTY_EVENT_MARKETS: EventMarketsFeed = {
  betBuilderMarkets: [],
  coreMarkets: [],
  quickEventsMarkets: [],
  statsMarkets: [],
  prematchPeriodItems: [],
  prematchFilterCategories: [],
};

const EMPTY_FINISHED_STATS: EventFinishedStatsFeed = {
  homeStartingLineup: [],
  awayStartingLineup: [],
  homeSubstitutes: [],
  awaySubstitutes: [],
  scorecardByTeam: { home: [], away: [] },
};

const EventMarketsDataContext =
  createContext<EventMarketsFeed>(EMPTY_EVENT_MARKETS);

const EventFinishedStatsContext =
  createContext<EventFinishedStatsFeed>(EMPTY_FINISHED_STATS);

export function EventMarketsDataProvider({
  data,
  finishedStats = EMPTY_FINISHED_STATS,
  children,
}: {
  data: EventMarketsFeed;
  finishedStats?: EventFinishedStatsFeed;
  children: ReactNode;
}) {
  return (
    <EventMarketsDataContext.Provider value={data}>
      <EventFinishedStatsContext.Provider value={finishedStats}>
        {children}
      </EventFinishedStatsContext.Provider>
    </EventMarketsDataContext.Provider>
  );
}

export function useEventMarketsData(): EventMarketsFeed {
  return useContext(EventMarketsDataContext);
}

export function useEventFinishedStatsData(): EventFinishedStatsFeed {
  return useContext(EventFinishedStatsContext);
}
