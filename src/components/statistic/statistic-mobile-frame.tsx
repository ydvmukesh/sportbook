"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

type StatisticMobileContextValue = {
  mobileOpen: boolean;
  toggleMobile: () => void;
  closeMobile: () => void;
};

const StatisticMobileContext = createContext<StatisticMobileContextValue>({
  mobileOpen: false,
  toggleMobile: () => {},
  closeMobile: () => {},
});

export function useStatisticMobile() {
  return useContext(StatisticMobileContext);
}

export function StatisticMobileProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const [openForPathname, setOpenForPathname] = useState<string | null>(null);
  const mobileOpen = openForPathname === pathname;

  const toggleMobile = useCallback(() => {
    setOpenForPathname((prev) => (prev === pathname ? null : pathname));
  }, [pathname]);

  const closeMobile = useCallback(() => {
    setOpenForPathname(null);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenForPathname(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const value = useMemo(
    () => ({ mobileOpen, toggleMobile, closeMobile }),
    [mobileOpen, toggleMobile, closeMobile],
  );

  return (
    <StatisticMobileContext.Provider value={value}>
      {children}
    </StatisticMobileContext.Provider>
  );
}

export function StatisticMobileBackdrop() {
  const { mobileOpen, closeMobile } = useStatisticMobile();
  if (!mobileOpen) return null;

  return (
    <div
      aria-hidden="true"
      onClick={closeMobile}
      className="fixed inset-0 z-30 bg-transparent lg:hidden"
    />
  );
}

export function StatisticMainRegion({ children }: { children: ReactNode }) {
  const { mobileOpen } = useStatisticMobile();

  return (
    <main
      className={cn(
        "flex min-h-0 min-w-0 flex-1 flex-col transition-[filter] duration-300 ease-linear lg:fixed lg:inset-y-0 lg:left-[var(--layout-page-gutter-desktop)] lg:right-0 lg:block lg:overflow-y-auto",
        mobileOpen && "blur-[2px] lg:blur-none",
      )}
    >
      {children}
    </main>
  );
}
