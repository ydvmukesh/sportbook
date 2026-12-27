"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { EventMarketsFeed } from "@/types/sportbook";

const EMPTY_EVENT_MARKETS: EventMarketsFeed = {
  betBuilderMarkets: [],
  coreMarkets: [],
  quickEventsMarkets: [],
  statsMarkets: [],
  prematchPeriodItems: [],
  prematchFilterCategories: [],
};

const EventMarketsDataContext =
  createContext<EventMarketsFeed>(EMPTY_EVENT_MARKETS);

export function EventMarketsDataProvider({
  data,
  children,
}: {
  data: EventMarketsFeed;
  children: ReactNode;
}) {
  return (
    <EventMarketsDataContext.Provider value={data}>
      {children}
    </EventMarketsDataContext.Provider>
  );
}

export function useEventMarketsData(): EventMarketsFeed {
  return useContext(EventMarketsDataContext);
}
