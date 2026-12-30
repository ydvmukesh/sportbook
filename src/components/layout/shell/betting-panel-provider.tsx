"use client";

import { useLgAutoCollapse } from "@/hooks/use-lg-auto-collapse";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { BettingPanelStreamTarget } from "@/types/sportbook";

export type BettingPanelStreamItem = BettingPanelStreamTarget;

type BettingPanelContextValue = {
  collapsed: boolean;
  toggleCollapsed: () => void;
  expand: () => void;
  activeStreams: BettingPanelStreamItem[];
  resultsDefaultDismissed: boolean;
  dismissResultsDefault: () => void;
  openStream: (item: BettingPanelStreamItem) => void;
  closeStream: (id: string) => void;
};

const BettingPanelContext = createContext<BettingPanelContextValue | null>(null);

export function BettingPanelProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeStreams, setActiveStreams] = useState<BettingPanelStreamItem[]>(
    [],
  );
  const [resultsDefaultDismissed, setResultsDefaultDismissed] = useState(false);
  useLgAutoCollapse(setCollapsed);
  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  const expand = useCallback(() => {
    setCollapsed(false);
  }, []);

  const dismissResultsDefault = useCallback(() => {
    setResultsDefaultDismissed(true);
  }, []);

  const openStream = useCallback((item: BettingPanelStreamItem) => {
    setCollapsed(false);
    setActiveStreams((prev) =>
      prev.some((s) => s.id === item.id) ? prev : [...prev, item],
    );
  }, []);

  const closeStream = useCallback((id: string) => {
    setActiveStreams((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      collapsed,
      toggleCollapsed,
      expand,
      activeStreams,
      resultsDefaultDismissed,
      dismissResultsDefault,
      openStream,
      closeStream,
    }),
    [
      collapsed,
      toggleCollapsed,
      expand,
      activeStreams,
      resultsDefaultDismissed,
      dismissResultsDefault,
      openStream,
      closeStream,
    ],
  );

  return (
    <BettingPanelContext.Provider value={value}>
      {children}
    </BettingPanelContext.Provider>
  );
}

export function useBettingPanel() {
  const ctx = useContext(BettingPanelContext);
  if (!ctx) {
    throw new Error("useBettingPanel must be used within BettingPanelProvider");
  }
  return ctx;
}