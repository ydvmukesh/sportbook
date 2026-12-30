"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { BettingPanelStreamTarget } from "@/types/sportbook";

type StreamActionContextValue = {
  activeStreams: BettingPanelStreamTarget[];
  openStream: (target: BettingPanelStreamTarget) => void;
  closeStream: (id: string) => void;
};

const EMPTY_STREAMS: BettingPanelStreamTarget[] = [];

const StreamActionContext = createContext<StreamActionContextValue>({
  activeStreams: EMPTY_STREAMS,
  openStream: () => {},
  closeStream: () => {},
});

export function StreamActionProvider({
  activeStreams,
  openStream,
  closeStream,
  children,
}: StreamActionContextValue & { children: ReactNode }) {
  return (
    <StreamActionContext.Provider
      value={{ activeStreams, openStream, closeStream }}
    >
      {children}
    </StreamActionContext.Provider>
  );
}

export function useStreamActions(): StreamActionContextValue {
  return useContext(StreamActionContext);
}
