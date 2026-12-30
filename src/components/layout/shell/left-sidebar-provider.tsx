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

type LeftSidebarContextValue = {
  collapsed: boolean;
  toggleCollapsed: () => void;
};

const LeftSidebarContext = createContext<LeftSidebarContextValue | null>(null);

export function LeftSidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  useLgAutoCollapse(setCollapsed);
  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({ collapsed, toggleCollapsed }),
    [collapsed, toggleCollapsed],
  );

  return (
    <LeftSidebarContext.Provider value={value}>
      {children}
    </LeftSidebarContext.Provider>
  );
}

export function useLeftSidebar() {
  const ctx = useContext(LeftSidebarContext);
  if (!ctx) {
    throw new Error("useLeftSidebar must be used within LeftSidebarProvider");
  }
  return ctx;
}