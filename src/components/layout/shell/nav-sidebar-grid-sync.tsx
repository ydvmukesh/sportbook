"use client";

import { usePathname } from "next/navigation";
import { useNavSidebar } from "@/components/layout/shell/nav-sidebar-provider";
import { useResultsState } from "@/components/results/results-provider";
import { useEffect } from "react";

/** Mirrors collapse state on `.betting-layout-app` for P3.2 grid track width @ lg. */
export function NavSidebarGridSync() {
  const { collapsed } = useNavSidebar();
  const { activeTab } = useResultsState();
  const pathname = usePathname() ?? "";
  const isResultsRoute = /^\/[a-z]{2}\/results(?:\/|$)/.test(pathname);
  const effectiveCollapsed = isResultsRoute ? false : collapsed;
  const leftEmpty = isResultsRoute && activeTab === "zone";

  useEffect(() => {
    const grid = document.querySelector('[data-layout="betting-grid"]');
    if (!grid) return;
    grid.setAttribute(
      "data-left-collapsed",
      effectiveCollapsed ? "true" : "false",
    );
    if (leftEmpty) {
      grid.setAttribute("data-left-empty", "true");
    } else {
      grid.removeAttribute("data-left-empty");
    }
    return () => {
      grid.removeAttribute("data-left-collapsed");
      grid.removeAttribute("data-left-empty");
    };
  }, [effectiveCollapsed, leftEmpty]);

  return null;
}