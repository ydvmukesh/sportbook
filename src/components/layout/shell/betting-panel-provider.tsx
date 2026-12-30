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

import type { RightRailStreamTarget } from "@/types/sportbook";

export type BettingPanelStreamItem = RightRailStreamTarget;

type RightRailContextValue = {
  collapsed: boolean;
  toggleCollapsed: () => void;
  expand: () => void;
  activeStreams: BettingPanelStreamItem[];
  openStream: (item: BettingPanelStreamItem) => void;
  closeStream: (id: string) => void;
};

const RightRailContext = createContext<RightRailContextValue | null>(null);

export function BettingPanelProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeStreams, setActiveStreams] = useState<BettingPanelStreamItem[]>([
    { id: "default-stream", href: "/en/live", status: "complete" },
  ]);
  useLgAutoCollapse(setCollapsed);
  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  const expand = useCallback(() => {
    setCollapsed(false);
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
      openStream,
      closeStream,
    }),
    [collapsed, toggleCollapsed, expand, activeStreams, openStream, closeStream],
  );

  return (
    <RightRailContext.Provider value={value}>
      {children}
    </RightRailContext.Provider>
  );
}

export function useBettingPanel() {
  const ctx = useContext(RightRailContext);
  if (!ctx) {
    throw new Error("useBettingPanel must be used within BettingPanelProvider");
  }
  return ctx;
}