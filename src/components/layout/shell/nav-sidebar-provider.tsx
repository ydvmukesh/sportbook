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

type NavSidebarContextValue = {
  collapsed: boolean;
  toggleCollapsed: () => void;
};

const NavSidebarContext = createContext<NavSidebarContextValue | null>(null);

export function NavSidebarProvider({ children }: { children: ReactNode }) {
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
    <NavSidebarContext.Provider value={value}>
      {children}
    </NavSidebarContext.Provider>
  );
}

export function useNavSidebar() {
  const ctx = useContext(NavSidebarContext);
  if (!ctx) {
    throw new Error("useNavSidebar must be used within NavSidebarProvider");
  }
  return ctx;
}